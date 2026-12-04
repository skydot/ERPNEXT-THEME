import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.__ = (s) => s;
const { applyLayout, cleanLayout, workspaceGroups } = await import("../../public/js/home/hub.js");

const page = (name) => ({ name, title: name, public: 1 });
const ALL = ["Invoicing", "Accounting", "Selling", "CRM", "Stock", "Hotel", "Flow"].map(page);
const defaults = () => workspaceGroups(ALL);
const names = (groups, key) => groups.find(([k]) => k === key)[2].map((p) => p.name);

test("default groups put unknown apps under More", () => {
	const groups = defaults();
	assert.deepEqual(names(groups, "finance"), ["Invoicing", "Accounting"]);
	assert.deepEqual(names(groups, "more"), ["Hotel", "Flow"]);
});

test("no layout keeps the default arrangement", () => {
	const { groups, hidden } = applyLayout(defaults(), null);
	assert.deepEqual(groups.map(([k]) => k), ["finance", "sales", "supply", "people", "admin", "more"]);
	assert.deepEqual(hidden, []);
});

test("a layout reorders groups, moves and reorders apps and hides apps", () => {
	const { groups, hidden } = applyLayout(defaults(), {
		order: ["more", "finance"],
		groups: { finance: ["Accounting", "Hotel"], more: ["Flow"] },
		hidden: ["CRM"],
	});
	assert.deepEqual(groups.slice(0, 2).map(([k]) => k), ["more", "finance"]);
	assert.deepEqual(names(groups, "finance"), ["Accounting", "Hotel", "Invoicing"]);
	assert.deepEqual(names(groups, "more"), ["Flow"]);
	assert.deepEqual(names(groups, "sales"), ["Selling"]);
	assert.deepEqual(hidden.map((p) => p.name), ["CRM"]);
});

test("a layout cannot add apps the user cannot open, and new apps still appear", () => {
	const { groups, hidden } = applyLayout(defaults(), { groups: { finance: ["Payroll", "Invoicing"] }, hidden: ["Secret"] });
	assert.deepEqual(names(groups, "finance"), ["Invoicing", "Accounting"]);
	assert.deepEqual(hidden, []);
	assert.ok(groups.flatMap(([, , p]) => p).some((p) => p.name === "Stock"));
});

test("cleanLayout drops unknown groups, duplicates and junk", () => {
	assert.equal(cleanLayout(null), null);
	assert.equal(cleanLayout({ order: ["evil"], groups: { evil: ["X"] } }), null);
	assert.deepEqual(cleanLayout({ order: ["sales", "sales", 3], groups: { sales: ["A", "A", 7, "C"], finance: ["C"] }, hidden: ["B", "B", {}] }), {
		order: ["sales"],
		groups: { finance: ["C"], sales: ["A"] },
		hidden: ["B"],
	});
});
