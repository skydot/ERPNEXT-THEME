from types import SimpleNamespace

import frappe
from frappe.tests import IntegrationTestCase

from erpnext_ui.core import captcha


def answer_of(challenge):
	return frappe.cache.get_value(captcha.CACHE_PREFIX + challenge["id"])


class TestLoginCaptcha(IntegrationTestCase):
	def setUp(self):
		self._request = getattr(frappe.local, "request", None)
		self._conf = frappe.conf.get(captcha.CONFIG_KEY)
		frappe.local.request = SimpleNamespace(path="/api/method/login")
		frappe.local.flags.pop("eui_captcha_verified", None)

	def tearDown(self):
		frappe.local.request = self._request
		frappe.local.flags.pop("eui_captcha_verified", None)
		frappe.local.form_dict = frappe._dict()
		if self._conf is None:
			frappe.conf.pop(captcha.CONFIG_KEY, None)
		else:
			frappe.conf[captcha.CONFIG_KEY] = self._conf

	def test_challenge_is_four_digits_and_an_image(self):
		c = captcha.new()
		self.assertRegex(answer_of(c), r"^\d{4}$")
		self.assertTrue(c["image"].startswith("data:image/png;base64,"))
		self.assertNotIn(answer_of(c), c["image"][:40])

	def test_each_challenge_is_checked_once(self):
		c = captcha.new()
		right = answer_of(c)
		wrong = "0000" if right != "0000" else "1111"
		self.assertFalse(captcha.verify(c["id"], wrong))
		self.assertFalse(captcha.verify(c["id"], right), "a failed challenge cannot be retried")
		c = captcha.new()
		right = answer_of(c)
		self.assertTrue(captcha.verify(c["id"], right))
		self.assertFalse(captcha.verify(c["id"], right), "a used challenge cannot be replayed")
		self.assertFalse(captcha.verify("unknown", "1234"))
		self.assertFalse(captcha.verify(None, None))

	def test_password_login_needs_the_code_before_the_password_is_checked(self):
		frappe.local.form_dict = frappe._dict(usr="someone@example.com", pwd="x")
		self.assertRaises(frappe.AuthenticationError, captcha.before_login)
		c = captcha.new()
		frappe.local.form_dict = frappe._dict(usr="someone@example.com", pwd="x", captcha_id=c["id"], captcha=answer_of(c))
		captcha.before_login()
		self.assertNotIn("captcha", frappe.local.form_dict)
		captcha.on_login()

	def test_older_v16_login_form_posting_to_login_with_cmd_is_checked(self):
		# Frappe 16.25 and earlier: the login form posts to /login with cmd=login.
		frappe.local.request = SimpleNamespace(path="/login")
		frappe.local.form_dict = frappe._dict(cmd="login", usr="someone@example.com", pwd="x")
		self.assertRaises(frappe.AuthenticationError, captcha.before_login)
		self.assertRaises(frappe.AuthenticationError, captcha.on_login)
		c = captcha.new()
		frappe.local.form_dict = frappe._dict(
			cmd="login", usr="someone@example.com", pwd="x", captcha_id=c["id"], captcha=answer_of(c)
		)
		captcha.before_login()
		captcha.on_login()

	def test_on_login_refuses_an_unverified_password_login(self):
		frappe.local.form_dict = frappe._dict(usr="someone@example.com", pwd="x")
		self.assertRaises(frappe.AuthenticationError, captcha.on_login)

	def test_two_factor_step_and_other_logins_are_left_alone(self):
		frappe.local.form_dict = frappe._dict(otp="123456", tmp_id="abc")
		captcha.before_login()
		captcha.on_login()
		frappe.local.request = SimpleNamespace(path="/api/method/frappe.www.login.login_via_key")
		frappe.local.form_dict = frappe._dict(usr="someone@example.com")
		captcha.on_login()

	def test_site_config_turns_it_off(self):
		frappe.conf[captcha.CONFIG_KEY] = 0
		frappe.local.form_dict = frappe._dict(usr="someone@example.com", pwd="x")
		captcha.before_login()
		captcha.on_login()
