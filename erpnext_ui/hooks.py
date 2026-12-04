app_name = "erpnext_ui"
app_title = "SKYDOTERP UI"
app_publisher = "Skydot Infotech"
app_description = "Professional design system, theme engine and UI experience layer for SKYDOTERP Desk"
app_email = "skydotinfotech@gmail.com"
app_license = "mit"

# Desk assets. The CSS only takes effect once the theme engine has marked
# <html> with data-ui-adapter, so a failed or disabled engine leaves the
# native Desk untouched.
app_include_css = ["erpnext_ui.bundle.css"]
app_include_js = ["erpnext_ui.bundle.js"]

# Website pages: only the login page is touched (brand, theme colours and the
# security code); the script and styles do nothing elsewhere.
web_include_css = ["erpnext_ui_web.bundle.css"]
web_include_js = ["erpnext_ui_web.bundle.js"]

# The effective configuration is embedded in the page, so the first paint
# needs no extra request.
extend_bootinfo = "erpnext_ui.boot.extend_bootinfo"

# A 4-digit captcha on the password login, checked before the password.
before_login = ["erpnext_ui.core.captcha.before_login"]
on_login = ["erpnext_ui.core.captcha.on_login"]

after_install = "erpnext_ui.install.after_install"
after_migrate = "erpnext_ui.install.after_migrate"
after_uninstall = "erpnext_ui.install.after_uninstall"

# The About dialog lists apps by their hook titles and logos; show the brand.
override_whitelisted_methods = {
	"frappe.utils.change_log.get_versions": "erpnext_ui.api.branding.get_versions",
}
