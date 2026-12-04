import { test } from "node:test";
import assert from "node:assert/strict";

import {
	accentTokens,
	appColorTokens,
	contrast,
	DEFAULT_APP_COLORS,
	formatAppColors,
	parseAppColors,
} from "../../public/js/theme/colour.js";
import { ThemeEngine } from "../../public/js/theme/engine.js";
import { STYLE_ELEMENT_ID } from "../../public/js/theme/tokens.js";
import { sanitisePreview } from "../../public/js/theme/resolve.js";
import { iconKeyFor, svg } from "../../public/js/home/icons.js";
import { fakeAdapter, makeConfig, makeEnv } from "./helpers.mjs";

test("contrast matches WCAG for black on white", () => {
	assert.equal(Math.round(contrast("#000000", "#ffffff")), 21);
});

test("an accent stays readable on light and dark surfaces", () => {
	for (const [surface, mode] of [
		["#ffffff", "light"],
		["#171a1f", "dark"],
	]) {
		for (const accent of ["#ffff00", "#0f766e", "#111111", "#7dd3fc"]) {
			const t = accentTokens(accent, { surface }, mode);
			assert.ok(contrast(t.primary, surface) >= 3, `${accent} on ${surface}`);
			assert.ok(contrast(t["primary-contrast"], t.primary) >= 4.5, `label on ${accent}`);
		}
	}
});

test("no accent means no overriding tokens", () => {
	assert.deepEqual(accentTokens("", { surface: "#ffffff" }, "light"), {});
	assert.deepEqual(accentTokens("red", { surface: "#ffffff" }, "light"), {});
});

test("app colours parse strictly and format only what differs from the default", () => {
	assert.deepEqual(parseAppColors("finance=#AABBCC,sales=#112233"), { finance: "#aabbcc", sales: "#112233" });
	assert.equal(parseAppColors("finance=#aabbcc,finance=#112233"), null);
	assert.equal(parseAppColors("evil=#aabbcc"), null);
	assert.equal(parseAppColors("finance=red"), null);
	assert.equal(formatAppColors({ ...DEFAULT_APP_COLORS, sales: "#112233" }), "sales=#112233");
});

test("launcher colours keep a white glyph and a surface ink readable", () => {
	const t = appColorTokens("finance=#ffff66", { surface: "#171a1f" }, "dark");
	assert.ok(contrast("#ffffff", t["app-finance"]) >= 3);
	assert.ok(contrast(t["app-finance-ink"], "#171a1f") >= 3);
	assert.ok(t["app-more"] && t["app-admin-ink"]);
});

test("the engine writes accent and app colours and the icon style attribute", () => {
	const env = makeEnv();
	const engine = new ThemeEngine(env.deps);
	engine.init(makeConfig({ accent: "#dc2626", app_icon_style: "Soft", app_colors: "sales=#112233" }), fakeAdapter);
	const css = env.doc.getElementById(STYLE_ELEMENT_ID).textContent;
	assert.match(css, /--ui-primary: #dc2626;/);
	assert.match(css, /--ui-app-sales: #112233;/);
	assert.match(css, /--ui-app-finance-ink: /);
	assert.equal(env.root.getAttribute("data-ui-app-icons"), "soft");
});

test("a preview can set and clear colour adjustments; bad values become defaults", () => {
	assert.deepEqual(sanitisePreview({ accent: "#ABCDEF", app_icon_style: "Nope", app_colors: "x" }), {
		accent: "#abcdef",
		app_icon_style: "Tiles",
		app_colors: "",
	});
	assert.deepEqual(sanitisePreview({ accent: "" }), { accent: "" });
});

test("app icons resolve by name, then keywords, and are never blank", () => {
	assert.equal(iconKeyFor("Invoicing"), "invoice");
	assert.equal(iconKeyFor("Edcons Foundry"), "foundry");
	assert.equal(iconKeyFor("Shop Floor"), "shopfloor");
	assert.equal(iconKeyFor("Hotel"), "hotel");
	assert.equal(iconKeyFor("Flow"), "flow");
	assert.equal(iconKeyFor("SKYDOTERP Settings"), "settings");
	assert.equal(iconKeyFor("Zzqx"), null);
	assert.match(svg("not-an-icon"), /<rect/);
});
