"""Module page data: recent activity for one module.

Only DocTypes that belong to the requested module are read, and each one is
read with frappe.get_list, so the user's role and user permissions decide
what appears. Nothing here bypasses permissions.
"""

import json

import frappe
from frappe import _

MAX_DOCTYPES = 20
PER_DOCTYPE = 5
DEFAULT_LIMIT = 12


def _module_doctypes(module: str, requested: list[str]) -> list[str]:
	filters = {"module": module, "istable": 0, "issingle": 0}
	if frappe.get_meta("DocType").has_field("is_virtual"):
		filters["is_virtual"] = 0
	if requested:
		filters["name"] = ["in", requested]
		order = None
	else:
		order = "is_submittable desc, name asc"
	names = frappe.get_all("DocType", filters=filters, pluck="name", order_by=order, limit=MAX_DOCTYPES)
	if requested:
		names.sort(key=requested.index)
	return names


def _fields(meta) -> list[str]:
	fields = ["name", "modified", "modified_by", "docstatus"]
	title = meta.get_title_field()
	if title and title != "name" and meta.has_field(title):
		fields.append(title)
	if meta.has_field("status"):
		fields.append("status")
	return list(dict.fromkeys(fields))


@frappe.whitelist(methods=["GET"])
def get_recent_activity(module: str, doctypes: str | None = None, limit: int = DEFAULT_LIMIT) -> list[dict]:
	"""The documents of `module` changed most recently, newest first.

	`doctypes` (JSON list) narrows and orders the DocTypes to read, for
	example the ones in the module's sidebar; names outside the module are
	ignored.
	"""
	if frappe.session.user == "Guest":
		raise frappe.PermissionError(_("Please log in"))
	if not module or not frappe.db.exists("Module Def", module):
		frappe.throw(_("Unknown module"), frappe.ValidationError)
	try:
		requested = json.loads(doctypes) if doctypes else []
	except ValueError:
		requested = []
	requested = [d for d in requested if isinstance(d, str) and len(d) <= 140][:MAX_DOCTYPES]
	limit = max(1, min(int(limit or DEFAULT_LIMIT), 30))

	rows = []
	for doctype in _module_doctypes(module, requested):
		if not frappe.has_permission(doctype, "read"):
			continue
		meta = frappe.get_meta(doctype)
		fields = _fields(meta)
		title_field = meta.get_title_field()
		try:
			docs = frappe.get_list(doctype, fields=fields, order_by="modified desc", limit_page_length=PER_DOCTYPE)
		except Exception:
			continue
		for d in docs:
			rows.append(
				{
					"doctype": doctype,
					"name": d.name,
					"title": d.get(title_field) if title_field in fields else None,
					"status": d.get("status"),
					"docstatus": d.docstatus,
					"modified": d.modified,
					"modified_by": d.modified_by,
				}
			)
	rows.sort(key=lambda r: r["modified"], reverse=True)
	rows = rows[:limit]
	names = {}
	for r in rows:
		user = r["modified_by"]
		if user not in names:
			names[user] = frappe.utils.get_fullname(user)
		r["modified_by_name"] = names[user]
	return rows
