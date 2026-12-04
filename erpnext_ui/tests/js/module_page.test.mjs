import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.__ = (s) => s;
const { findShell, linkSections, shellInfo, workspaceLinks } = await import("../../public/js/adapters/v16/module_page.js");

const SIDEBARS = {
	Projects: {
		name: "Projects",
		module: "Projects",
		items: [
			{ type: "Link", link_type: "Workspace", link_to: "Projects" },
			{ type: "Link", link_type: "Dashboard", link_to: "Project" },
			{ type: "Link", link_type: "DocType", link_to: "Project" },
			{ type: "Link", link_type: "DocType", link_to: "Task" },
			{ type: "Section Break", link_type: "DocType", link_to: null },
			{ type: "Link", link_type: "DocType", link_to: "Timesheet" },
			{ type: "Link", link_type: "Report", link_to: "Project Summary" },
		],
	},
	Users: { name: "Users", module: "Core", workspaces: ["Users"], items: [{ type: "Link", link_type: "DocType", link_to: "User" }] },
};

test("a workspace and a dashboard find the module that owns them", () => {
	assert.equal(findShell(SIDEBARS, { workspace: "Projects" }).module, "Projects");
	assert.equal(findShell(SIDEBARS, { dashboard: "Project" }).module, "Projects");
	assert.equal(findShell(SIDEBARS, { workspace: "Users" }).module, "Core");
	assert.equal(findShell(SIDEBARS, { dashboard: "Nope" }), null);
});

test("the banner gets the dashboard, the module's DocTypes and at most two New buttons the user may use", () => {
	const info = shellInfo(SIDEBARS.Projects, (d) => d !== "Project");
	assert.equal(info.dashboard, "Project");
	assert.equal(info.home, "Projects");
	assert.deepEqual(info.doctypes, ["Project", "Task", "Timesheet"]);
	assert.deepEqual(info.create, ["Task", "Timesheet"]);
	assert.deepEqual(shellInfo(null), { dashboard: null, home: null, create: [], doctypes: [], sections: [] });
});

test("link cards follow the sidebar: top-level links under the module, then one card per section", () => {
	const shell = {
		name: "Projects",
		label: "Projects",
		items: [
			{ type: "Link", link_type: "Workspace", link_to: "Projects" },
			{ type: "Link", link_type: "Dashboard", link_to: "Project" },
			{ type: "Link", link_type: "DocType", link_to: "Project" },
			{ type: "Section Break", label: "Reports" },
			{ type: "Link", link_type: "Report", link_to: "Project Summary", child: 1 },
			{ type: "Section Break", label: "Setup" },
			{ type: "Link", link_type: "DocType", link_to: "Activity Type", child: 1 },
			{ type: "Section Break", label: "Empty" },
		],
	};
	assert.deepEqual(
		linkSections(shell).map((s) => [s.label, s.items.map((i) => i.link_to)]),
		[["Projects", ["Project"]], ["Reports", ["Project Summary"]], ["Setup", ["Activity Type"]]]
	);
});

test("the workspace's own placed cards are known, so sidebar cards skip their links", () => {
	const ws = {
		_page: { name: "Projects", content: JSON.stringify([{ type: "card", data: { card_name: "Project Reports" } }]) },
		pages: {
			Projects: {
				cards: {
					items: [
						{ label: "Project Reports", links: [{ link_type: "Report", link_to: "Project Summary" }] },
						{ label: "Not on the page", links: [{ link_type: "DocType", link_to: "Task" }] },
					],
				},
			},
		},
	};
	const own = workspaceLinks(ws, "Projects");
	assert.equal(own.hasCards, true);
	assert.deepEqual([...own.links], ["Report:Project Summary"]);
	assert.equal(workspaceLinks(ws, "Stock"), null, "not loaded yet");
	assert.equal(workspaceLinks({ ...ws, _page: { name: "Projects", content: "[]" } }, "Projects").hasCards, false);
});

test("moduleCreate offers the module's two invoice-type documents the user may create", async () => {
	const { moduleCreate } = await import("../../public/js/adapters/v16/module_page.js");
	assert.deepEqual(moduleCreate("Selling", { create: ["Customer"] }), ["Sales Invoice", "Sales Order"]);
	assert.deepEqual(
		moduleCreate("Buying", { create: ["Supplier", "Item"] }, (d) => d !== "Purchase Invoice"),
		["Purchase Order", "Supplier"]
	);
	assert.deepEqual(moduleCreate("Unknown", { create: ["A", "B", "C"] }), ["A", "B"]);
	assert.deepEqual(moduleCreate("Unknown", { create: [] }), []);
});
