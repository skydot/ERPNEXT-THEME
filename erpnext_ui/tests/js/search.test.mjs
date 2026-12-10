import { test } from "node:test";
import assert from "node:assert/strict";

globalThis.__ = (s) => s;

const routes = [];
globalThis.frappe = {
	route_options: null,
	set_route: (...args) => routes.push(args.length === 1 ? args[0] : args),
	utils: { get_route_for_icon: (icon) => `/desk/${icon.label.toLowerCase()}` },
	search: {
		utils: {
			get_recent_pages: () => [{ route: ["List", "ToDo"], index: 1, label: "ToDo" }],
			get_frequent_links: () => [{ route: ["List", "Note"], index: 1, label: "Note" }],
		},
	},
	call: () => Promise.resolve({ message: [{ route: ["Form", "Hook", "1"], index: 50, label: "Hook" }] }),
};
globalThis.window = { open: (url) => routes.push(["open", url]) };

const { searchOptions, searchHookResults, mergeSearchResults, openSearchOption } = await import(
	"../../public/js/home/common.js"
);

/** The methods Frappe v16's AwesomeBar has (16.25 to 16.34): no get_options or open_option. */
function v16Engine() {
	return {
		set_specifics(txt, end) {
			this.options.push({ route: ["List", "Specific"], index: 5, label: `${txt}|${end}` });
		},
		add_defaults(txt) {
			this.options.push({ label: `Search for ${txt}`, default: "Search", index: 100 });
		},
		build_options(txt) {
			return [
				{ route: ["List", "Customer"], index: 10, label: "Customer" },
				{ route: ["List", "Customer"], index: 3, label: "Customer again" },
			];
		},
		deduplicate(options) {
			const seen = new Set();
			return options.filter((o) => {
				const key = o.route ? o.route.join("/") : Math.random();
				if (seen.has(key)) return false;
				seen.add(key);
				return true;
			});
		},
	};
}

test("v16: options are built the way v16's search dialog builds them", () => {
	const options = searchOptions(v16Engine(), "cust x");
	assert.deepEqual(
		options.map((o) => o.label),
		["cust|x", "Search for cust x", "Customer"]
	);
});

test("v16: a short query lists recent pages and frequent links", () => {
	const options = searchOptions(v16Engine(), "c");
	assert.deepEqual(options.map((o) => o.label), ["ToDo", "Note"]);
});

test("v17: the native get_options is used when present", () => {
	const engine = { get_options: (txt) => [{ label: `native ${txt}` }] };
	assert.deepEqual(searchOptions(engine, "abc"), [{ label: "native abc" }]);
});

test("v16: hook results come from the awesomebar_search method and merge by index", async () => {
	const engine = v16Engine();
	const extra = await searchHookResults(engine, "hook");
	const merged = mergeSearchResults(engine, [{ route: ["List", "A"], index: 10, label: "A" }], extra);
	assert.deepEqual(merged.map((o) => o.label), ["Hook", "A"]);
});

test("v16: opening a result routes, runs onclick or opens external links", () => {
	const engine = v16Engine();
	routes.length = 0;
	openSearchOption(engine, { route: ["List", "Customer"], route_options: { status: "Open" } });
	assert.deepEqual(routes.pop(), ["List", "Customer"]);
	assert.deepEqual(frappe.route_options, { status: "Open" });

	let clicked = null;
	openSearchOption(engine, { onclick: (m) => (clicked = m), match: "x" });
	assert.equal(clicked, "x");

	openSearchOption(engine, { route: ["https://example.com/a"] });
	assert.deepEqual(routes.pop(), ["open", "https://example.com/a"]);

	openSearchOption(engine, { type: "Desktop Icon", icon_data: { label: "Selling" } });
	assert.equal(routes.pop(), "/desk/selling");
	assert.deepEqual(frappe.route_options, { sidebar: "Selling" });
});

test("v17: the native open_option is used when present", () => {
	let opened = null;
	openSearchOption({ open_option: (item) => (opened = item) }, { label: "x" });
	assert.deepEqual(opened, { label: "x" });
});
