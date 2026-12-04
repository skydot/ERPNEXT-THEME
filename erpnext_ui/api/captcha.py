"""The login page's captcha challenge (see erpnext_ui.core.captcha)."""

import frappe
from frappe.rate_limiter import rate_limit

from erpnext_ui.core import captcha


@frappe.whitelist(allow_guest=True, methods=["GET"])
@rate_limit(limit=30, seconds=60)
def new_captcha() -> dict:
	"""A new challenge: {id, image (PNG data URL), length, expires_in}; {} when the captcha is off."""
	if not captcha.enabled():
		return {}
	return captcha.new()
