"""A 4-digit image captcha on the password login.

A challenge is four random digits drawn into a noisy PNG. The answer is kept
server side (Redis, five minutes) under a random id and can be checked once:
right or wrong, it is gone afterwards, so a challenge cannot be replayed or
guessed at repeatedly.

The check runs in the `before_login` hook, before Frappe looks at the
password, so a wrong captcha says nothing about the credentials. An
`on_login` hook refuses a password login whose captcha was not verified in
the same request, so the rule still holds if a Frappe version stops calling
`before_login`. Two-factor confirmation (the second /api/method/login call,
with otp and tmp_id), social login and login links do not use a password
here and are left alone.

Turn it off for a site (for example when scripts log in with a password)
with `bench --site <site> set-config erpnext_ui_login_captcha 0`.
"""

import base64
import hmac
import io
import random
import secrets

import frappe
from frappe import _

CACHE_PREFIX = "erpnext_ui:captcha:"
TTL = 300
LENGTH = 4
CONFIG_KEY = "erpnext_ui_login_captcha"


def enabled() -> bool:
	value = frappe.conf.get(CONFIG_KEY)
	return True if value is None else bool(frappe.utils.cint(value))


def _image(text: str) -> str:
	from PIL import Image, ImageDraw, ImageFilter, ImageFont

	rng = random.Random(secrets.randbits(64))
	width, height = 168, 56
	img = Image.new("RGB", (width, height), (246, 248, 250))
	draw = ImageDraw.Draw(img)
	for _i in range(6):
		draw.line(
			[(rng.randint(0, width), rng.randint(0, height)), (rng.randint(0, width), rng.randint(0, height))],
			fill=(rng.randint(150, 200), rng.randint(150, 200), rng.randint(160, 210)),
			width=rng.randint(1, 2),
		)
	try:
		font = ImageFont.load_default(size=34)
	except TypeError:
		font = ImageFont.load_default()
	step = width // (len(text) + 1)
	for i, ch in enumerate(text):
		glyph = Image.new("RGBA", (48, 52), (0, 0, 0, 0))
		ImageDraw.Draw(glyph).text(
			(8, 4), ch, font=font, fill=(rng.randint(20, 70), rng.randint(40, 90), rng.randint(90, 140), 255)
		)
		glyph = glyph.rotate(rng.uniform(-24, 24), resample=Image.BICUBIC, expand=False)
		img.paste(glyph, (step * i + rng.randint(6, 16), rng.randint(0, 8)), glyph)
	for _i in range(140):
		draw.point(
			(rng.randint(0, width - 1), rng.randint(0, height - 1)),
			fill=(rng.randint(90, 180), rng.randint(90, 180), rng.randint(90, 180)),
		)
	draw.arc([rng.randint(-20, 20), rng.randint(5, 25), width + rng.randint(-20, 20), height + rng.randint(10, 40)], 190, 350, fill=(90, 110, 150), width=2)
	img = img.filter(ImageFilter.SMOOTH)
	buf = io.BytesIO()
	img.save(buf, format="PNG", optimize=True)
	return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()


def new() -> dict:
	answer = "".join(secrets.choice("0123456789") for _i in range(LENGTH))
	key = secrets.token_urlsafe(18)
	frappe.cache.set_value(CACHE_PREFIX + key, answer, expires_in_sec=TTL)
	return {"id": key, "image": _image(answer), "length": LENGTH, "expires_in": TTL}


def verify(key, answer) -> bool:
	"""Check an answer once; the challenge is removed whatever the result."""
	if not isinstance(key, str) or not key or len(key) > 64 or not isinstance(answer, str):
		return False
	cache_key = CACHE_PREFIX + key
	expected = frappe.cache.get_value(cache_key)
	frappe.cache.delete_value(cache_key)
	if not expected:
		return False
	return hmac.compare_digest(str(expected), answer.strip())


def _password_login() -> bool:
	"""A password login, recognised the way frappe.auth.HTTPRequest does: the
	login form posts to /api/method/login on newer v16 releases and to /login
	with cmd=login on older ones (16.25 and earlier)."""
	request = getattr(frappe.local, "request", None)
	if not request:
		return False
	form = frappe.local.form_dict
	if request.path != "/api/method/login" and form.get("cmd") != "login":
		return False
	if form.get("otp") and form.get("tmp_id"):
		return False
	return bool(form.get("usr") or form.get("pwd"))


def before_login(login_manager=None):
	if not enabled() or not _password_login():
		return
	form = frappe.local.form_dict
	ok = verify(form.pop("captcha_id", None), form.pop("captcha", None) or "")
	if not ok:
		frappe.local.response["eui_captcha"] = "invalid"
		frappe.throw(_("The security code is incorrect or has expired. Please enter the new code."), frappe.AuthenticationError)
	frappe.local.flags.eui_captcha_verified = True


def on_login(login_manager=None):
	if not enabled() or not _password_login():
		return
	if not frappe.local.flags.get("eui_captcha_verified"):
		frappe.throw(_("Please enter the security code."), frappe.AuthenticationError)
