"""What the login page needs to look like the product: the brand, the colours
of the site's default light theme and the login layout of the site's default
experience. Public by design (the login page is), and only styling."""

import frappe

from erpnext_ui.core import branding, captcha, experience, themes
from erpnext_ui.core.settings import get_settings

TOKENS = (
	"primary",
	"primary-contrast",
	"secondary",
	"background",
	"surface",
	"surface-muted",
	"text",
	"text-secondary",
	"text-muted",
	"border",
	"focus",
	"danger",
	"radius",
)
LAYOUTS = ("Split", "Centered", "Minimal")


@frappe.whitelist(allow_guest=True, methods=["GET"])
def get_login_page() -> dict:
	settings = get_settings()
	brand = branding.config()
	out = {
		"enabled": int(bool(settings.enabled)),
		"brand": {"name": brand["name"], "mark": brand["mark"]},
		"captcha": int(captcha.enabled()),
	}
	if not settings.enabled:
		return out
	catalog = themes.get_catalog(settings.accent_color)
	packs = experience.get_catalog()
	pack = packs.get(settings.default_experience) or {}
	theme = themes.pick(catalog, "Light", pack.get("light_theme"), settings.default_light_theme)
	tokens = (theme or {}).get("tokens") or {}
	out["tokens"] = {k: tokens[k] for k in TOKENS if k in tokens}
	out["layout"] = pack.get("login") if pack.get("login") in LAYOUTS else "Split"
	return out
