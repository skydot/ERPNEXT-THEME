// Application Hub home: the app launcher, its per-user layout and the
// right-click (long-press on touch) menu with Edit Layout / Reset Layout.
//
// The layout is the user's own arrangement on top of the default groups: the
// order of the groups, which group each app sits in and in what order, and
// which apps are hidden. It is stored with Frappe's per-user settings
// (frappe.model.user_settings, the store list views use), so it follows the
// user across devices. A layout only ever names apps; the apps shown are
// still the ones Frappe lets this user open, so a stale or tampered layout
// can hide or reorder, never add.

import { createButtons, docRows, empty, esc, navigableWorkspaces, openSearch, section, workspaceRoute } from "./common.js";
import { appIcon, svg } from "./icons.js";
import { CATEGORIES } from "./categories.js";

export { CATEGORIES };
const GROUP_KEYS = [...CATEGORIES.map(([k]) => k), "more"];
const RECENT_KEY = "erpnext_ui:hub-recent";
const SETTINGS_KEY = "SKYDOTERP Hub";
const MAX_NAME = 140;
const MAX_APPS = 400;

/* ---------------------------------------------------------------- layout */

/** [[key, label, pages]] in the default arrangement, "more" holding the rest. */
export function workspaceGroups(all = navigableWorkspaces()) {
	const used = new Set();
	const groups = CATEGORIES.map(([key, label, names]) => {
		const pages = all.filter((p) => names.includes(p.name));
		pages.forEach((p) => used.add(p.name));
		return [key, __(label), pages];
	});
	groups.push(["more", __("More"), all.filter((p) => !used.has(p.name))]);
	return groups;
}

const isName = (v) => typeof v === "string" && v.length > 0 && v.length <= MAX_NAME;

/** A stored layout with everything unknown or malformed dropped; null when empty. */
export function cleanLayout(raw) {
	if (!raw || typeof raw !== "object") return null;
	const order = Array.isArray(raw.order) ? [...new Set(raw.order.filter((k) => GROUP_KEYS.includes(k)))] : [];
	const groups = {};
	const seen = new Set();
	if (raw.groups && typeof raw.groups === "object") {
		for (const key of GROUP_KEYS) {
			const names = Array.isArray(raw.groups[key]) ? raw.groups[key] : [];
			const kept = [];
			for (const n of names) {
				if (kept.length >= MAX_APPS) break;
				if (!isName(n) || seen.has(n)) continue;
				seen.add(n);
				kept.push(n);
			}
			if (kept.length) groups[key] = kept;
		}
	}
	const hidden = Array.isArray(raw.hidden) ? [...new Set(raw.hidden.filter(isName))].slice(0, MAX_APPS) : [];
	if (!order.length && !Object.keys(groups).length && !hidden.length) return null;
	return { order, groups, hidden };
}

/**
 * The default groups rearranged by a layout. Returns { groups, hidden } where
 * groups keep every key (empty ones too, as drop targets while editing) and
 * hidden lists the pages the layout hides. Apps the layout does not name stay
 * where the default puts them, after the named ones.
 */
export function applyLayout(defaults, layout) {
	const clean = cleanLayout(layout);
	if (!clean) return { groups: defaults.map(([k, l, p]) => [k, l, [...p]]), hidden: [] };
	const pages = new Map();
	for (const [, , list] of defaults) for (const p of list) pages.set(p.name, p);
	const hiddenSet = new Set(clean.hidden.filter((n) => pages.has(n)));
	const placed = new Set(hiddenSet);
	const byKey = new Map();
	for (const [key, label, list] of defaults) {
		const named = (clean.groups[key] || []).filter((n) => pages.has(n) && !placed.has(n));
		named.forEach((n) => placed.add(n));
		byKey.set(key, [key, label, named.map((n) => pages.get(n)), list]);
	}
	for (const entry of byKey.values()) {
		const rest = entry[3].filter((p) => !placed.has(p.name));
		rest.forEach((p) => placed.add(p.name));
		entry[2].push(...rest);
	}
	const order = [...clean.order, ...defaults.map(([k]) => k).filter((k) => !clean.order.includes(k))];
	const groups = order.filter((k) => byKey.has(k)).map((k) => byKey.get(k).slice(0, 3));
	return { groups, hidden: [...hiddenSet].map((n) => pages.get(n)) };
}

function storeKey() {
	return `erpnext_ui:hub-layout:${frappe.session.user}`;
}

function cachedLayout() {
	try {
		return cleanLayout(JSON.parse(localStorage.getItem(storeKey()) || "null"));
	} catch (e) {
		return null;
	}
}

function cacheLayout(layout) {
	try {
		if (layout) localStorage.setItem(storeKey(), JSON.stringify(layout));
		else localStorage.removeItem(storeKey());
	} catch (e) {
		/* storage blocked: the server copy is used */
	}
}

async function fetchLayout() {
	const api = frappe.model && frappe.model.user_settings;
	if (!api || typeof api.get !== "function") return cachedLayout();
	try {
		const settings = await api.get(SETTINGS_KEY);
		return cleanLayout(settings && settings.layout);
	} catch (e) {
		return cachedLayout();
	}
}

async function storeLayout(layout) {
	cacheLayout(layout);
	const api = frappe.model && frappe.model.user_settings;
	if (!api || typeof api.update !== "function") return;
	await api.update(SETTINGS_KEY, { layout: layout || null });
}

/* ---------------------------------------------------------------- recent */

function recentApps(all, hidden) {
	let names = [];
	try {
		names = JSON.parse(localStorage.getItem(`${RECENT_KEY}:${frappe.session.user}`) || "[]");
	} catch (e) {
		names = [];
	}
	return names
		.filter((n) => !hidden.has(n))
		.map((n) => all.find((p) => p.name === n))
		.filter(Boolean)
		.slice(0, 8);
}

function rememberApp(name) {
	try {
		const key = `${RECENT_KEY}:${frappe.session.user}`;
		const names = JSON.parse(localStorage.getItem(key) || "[]").filter((n) => n !== name);
		names.unshift(name);
		localStorage.setItem(key, JSON.stringify(names.slice(0, 12)));
	} catch (e) {
		/* storage blocked: no recent list */
	}
}

/* ---------------------------------------------------------------- render */

/** "Financial Reports" -> "Financial reports"; all-caps words (CRM, SKYDOTERP) stay. */
export function sentenceCase(text) {
	return String(text || "")
		.split(" ")
		.map((w, i) => (i === 0 || (w.length > 1 && w === w.toUpperCase()) ? w : w.toLowerCase()))
		.join(" ");
}

function tile(page, cat, { editing = false, hidden = false } = {}) {
	const title = sentenceCase(__(page.title || page.label || page.name));
	const badge = editing
		? `<button type="button" class="eui-tile-badge${hidden ? " is-add" : ""}" ${hidden ? "data-eui-unhide" : "data-eui-hide"}="${esc(
				page.name
		  )}" aria-label="${esc(hidden ? __("Show {0} on home", [title]) : __("Hide {0} from home", [title]))}">${svg(
				hidden ? "plus" : "close",
				"eui-ico is-xs"
		  )}</button>`
		: "";
	return `<a class="eui-tile" data-cat="${esc(cat)}" data-eui-app="${esc(page.name)}" href="${esc(workspaceRoute(page))}"${editing ? ' draggable="false"' : ""}>
		<span class="eui-tile-icon">${appIcon(page)}</span>
		<span class="eui-tile-label${/^\S{11,}$/.test(title) ? " is-long" : ""}">${esc(title)}</span>${badge}</a>`;
}

function draw(root) {
	const state = root.__hub;
	const { data } = state;
	const all = navigableWorkspaces();
	const { groups, hidden } = applyLayout(workspaceGroups(all), state.layout);
	state.hiddenPages = hidden;
	const editing = state.editing;
	const shown = editing ? groups : groups.filter(([, , pages]) => pages.length);
	const catOf = (name) => (groups.find(([, , pages]) => pages.some((p) => p.name === name)) || ["more"])[0];
	const recent = editing ? [] : recentApps(all, new Set(hidden.map((p) => p.name)));
	root.classList.toggle("is-editing", editing);
	root.innerHTML = `
		${
			editing
				? `<div class="eui-hub-editbar" role="region" aria-label="${esc(__("Edit layout"))}">
					<div><b>${esc(__("Edit layout"))}</b><span>${esc(
						__("Drag apps to reorder or move them between groups, drag a group by its title, and use × to hide an app.")
					)}</span></div>
					<div class="eui-hub-editbar-actions">
						<button type="button" class="btn btn-default btn-sm" data-eui-layout="reset">${esc(__("Reset Layout"))}</button>
						<button type="button" class="btn btn-default btn-sm" data-eui-layout="cancel">${esc(__("Cancel"))}</button>
						<button type="button" class="btn btn-primary btn-sm" data-eui-layout="save">${esc(__("Done"))}</button>
					</div></div>`
				: `<div class="eui-hub-hero">
			<h2>${esc(__("What would you like to open?"))}</h2>
			<button type="button" class="eui-hub-search" data-eui-search title="${esc(__("Search documents, reports and settings (Ctrl+K)"))}">
				${svg("search", "eui-ico is-sm")}<span>${esc(__("Search apps, documents, reports and settings"))}</span><kbd>Ctrl K</kbd></button>
			${data.create && data.create.length ? `<div class="eui-hub-quick"><span>${esc(__("Quick actions"))}</span><div class="eui-hub-quick-row">${createButtons(data.create, { primary: null, max: 5 })}</div></div>` : ""}
		</div>
`
		}
		${recent.length ? `<section class="eui-hub-recent"><h3 class="eui-home-label">${svg("clock", "eui-ico is-xs")}${esc(__("Recent apps"))}</h3><div class="eui-tiles is-row">${recent.map((p) => tile(p, catOf(p.name))).join("")}</div></section>` : ""}
		<div class="eui-hub-groups" data-eui-groups>${shown
			.map(
				([key, label, pages]) =>
					`<section class="eui-hub-group" id="eui-hub-${esc(key)}" data-cat="${esc(key)}" data-eui-group="${esc(key)}"><h3>${
						editing ? svg("grip", "eui-ico is-sm eui-hub-grip") : "<i></i>"
					}${esc(label)}</h3><div class="eui-tiles" data-eui-tiles="${esc(key)}">${pages.map((p) => tile(p, key, { editing })).join("")}</div>${
						editing && !pages.length ? `<p class="eui-hub-drop">${esc(__("Drop apps here"))}</p>` : ""
					}</section>`
			)
			.join("")}</div>
		${
			editing
				? `<section class="eui-hub-hidden"><h3>${esc(__("Hidden apps"))}</h3>${
						hidden.length
							? `<div class="eui-tiles">${hidden.map((p) => tile(p, catOf(p.name), { editing, hidden: true })).join("")}</div>`
							: `<p class="eui-hub-drop">${esc(__("Apps you hide appear here, so you can bring them back."))}</p>`
				  }</section>`
				: `${data.recent && data.recent.length ? section(__("Recently updated by you"), docRows(data.recent)) : ""}`
		}`;
	if (!all.length) root.querySelector(".eui-hub-groups").innerHTML = empty(__("No apps are available to you yet."));
	if (editing) enableSorting(root);
	else bindSlash(root);
}

/** "/" opens the search while this home is on screen and no field has focus. */
function bindSlash(root) {
	if (window.__euiHubSlash) document.removeEventListener("keydown", window.__euiHubSlash);
	window.__euiHubSlash = (e) => {
		if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || !root.isConnected || !root.offsetParent) return;
		if (root.getAttribute("data-design") !== "hub" || (root.__hub && root.__hub.editing)) return;
		const t = e.target;
		if (t && (t.isContentEditable || /^(input|textarea|select)$/i.test(t.tagName))) return;
		e.preventDefault();
		openSearch();
	};
	document.addEventListener("keydown", window.__euiHubSlash);
}

/* ---------------------------------------------------------------- editing */

function enableSorting(root) {
	const Sortable = window.Sortable;
	if (typeof Sortable !== "function") return;
	const common = { animation: 160, delay: 180, delayOnTouchOnly: true, ghostClass: "is-ghost", chosenClass: "is-chosen" };
	root.querySelectorAll(".eui-hub-groups [data-eui-tiles]").forEach((el) => {
		Sortable.create(el, {
			...common,
			group: "eui-hub-apps",
			filter: ".eui-tile-badge",
			preventOnFilter: false,
			onEnd: () => syncDraft(root),
		});
	});
	const groups = root.querySelector("[data-eui-groups]");
	if (groups) Sortable.create(groups, { ...common, handle: "h3", draggable: ".eui-hub-group", onEnd: () => syncDraft(root) });
}

/** The layout as the edit screen now shows it. */
function layoutFromDom(root) {
	const order = [];
	const groups = {};
	root.querySelectorAll(".eui-hub-groups [data-eui-group]").forEach((g) => {
		const key = g.getAttribute("data-eui-group");
		order.push(key);
		groups[key] = [...g.querySelectorAll("[data-eui-app]")].map((a) => a.getAttribute("data-eui-app"));
	});
	const hidden = (root.__hub.hiddenPages || []).map((p) => p.name);
	return { order, groups, hidden };
}

function syncDraft(root) {
	root.__hub.layout = layoutFromDom(root);
	// Retint moved tiles and refresh the empty-group hints without a full redraw.
	root.querySelectorAll(".eui-hub-groups [data-eui-group]").forEach((g) => {
		const key = g.getAttribute("data-eui-group");
		g.querySelectorAll(".eui-tile").forEach((t) => t.setAttribute("data-cat", key));
		const hint = g.querySelector(".eui-hub-drop");
		const count = g.querySelectorAll("[data-eui-app]").length;
		if (count && hint) hint.remove();
		else if (!count && !hint) g.insertAdjacentHTML("beforeend", `<p class="eui-hub-drop">${esc(__("Drop apps here"))}</p>`);
	});
}

function startEditing(root) {
	const state = root.__hub;
	if (state.editing) return;
	state.before = state.layout;
	state.editing = true;
	draw(root);
	const bar = root.querySelector(".eui-hub-editbar");
	if (bar) bar.scrollIntoView({ block: "nearest" });
}

async function finishEditing(root, action) {
	const state = root.__hub;
	if (action === "cancel") {
		state.layout = state.before;
		state.editing = false;
		draw(root);
		return;
	}
	const layout = cleanLayout(layoutFromDom(root));
	state.editing = false;
	state.layout = layout;
	draw(root);
	try {
		await storeLayout(layout);
		frappe.show_alert({ message: __("Home layout saved"), indicator: "green" });
	} catch (e) {
		frappe.show_alert({ message: __("The layout could not be saved. Try again."), indicator: "red" });
	}
}

function resetLayout(root) {
	frappe.confirm(__("Reset the home layout? Every app goes back to its default group and hidden apps are shown again."), async () => {
		const state = root.__hub;
		state.layout = null;
		state.editing = false;
		draw(root);
		try {
			await storeLayout(null);
			frappe.show_alert({ message: __("Home layout reset"), indicator: "green" });
		} catch (e) {
			frappe.show_alert({ message: __("The layout could not be reset. Try again."), indicator: "red" });
		}
	});
}

function setHidden(root, name, hide) {
	const state = root.__hub;
	const layout = state.editing ? layoutFromDom(root) : cleanLayout(state.layout) || { order: [], groups: {}, hidden: [] };
	const hidden = new Set(layout.hidden || []);
	if (hide) hidden.add(name);
	else hidden.delete(name);
	state.layout = { ...layout, hidden: [...hidden] };
	draw(root);
	if (!state.editing) {
		storeLayout(cleanLayout(state.layout)).catch(() => null);
		frappe.show_alert({ message: hide ? __("Hidden from home. Use Edit Layout to bring it back.") : __("Shown on home"), indicator: "green" });
	}
}

/* ---------------------------------------------------------------- context menu */

function closeMenu() {
	const menu = document.querySelector(".eui-ctx");
	if (menu) menu.remove();
	document.removeEventListener("pointerdown", onOutside, true);
	document.removeEventListener("keydown", onMenuKey, true);
	window.removeEventListener("resize", closeMenu);
	window.removeEventListener("blur", closeMenu);
	const scroller = document.querySelector(".main-section");
	if (scroller) scroller.removeEventListener("scroll", closeMenu);
}

function onOutside(e) {
	if (!e.target.closest(".eui-ctx")) closeMenu();
}

function onMenuKey(e) {
	const menu = document.querySelector(".eui-ctx");
	if (!menu) return;
	const items = [...menu.querySelectorAll("button")];
	const i = items.indexOf(document.activeElement);
	if (e.key === "Escape") {
		e.preventDefault();
		closeMenu();
	} else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
		e.preventDefault();
		const next = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
		items[next].focus();
	} else if (e.key === "Tab") {
		closeMenu();
	}
}

function openMenu(root, x, y, app) {
	closeMenu();
	const state = root.__hub;
	const items = [];
	if (app && !state.editing) {
		items.push(["open", "open", __("Open")], ["tab", "newtab", __("Open in New Tab")], ["hide", "hide", __("Hide from Home")], "-");
	}
	if (!state.editing) items.push(["edit", "edit", __("Edit Layout")]);
	items.push(["reset", "reset", __("Reset Layout")]);
	const menu = document.createElement("div");
	menu.className = "eui-ctx";
	menu.setAttribute("role", "menu");
	menu.innerHTML = items
		.map((it) =>
			it === "-"
				? '<hr role="separator">'
				: `<button type="button" role="menuitem" data-eui-ctx="${it[0]}">${svg(it[1], "eui-ico is-sm")}<span>${esc(it[2])}</span></button>`
		)
		.join("");
	document.body.appendChild(menu);
	const rect = menu.getBoundingClientRect();
	const left = Math.max(8, Math.min(x, window.innerWidth - rect.width - 8));
	const top = Math.max(8, Math.min(y, window.innerHeight - rect.height - 8));
	menu.style.left = `${left}px`;
	menu.style.top = `${top}px`;
	menu.addEventListener("click", (e) => {
		const btn = e.target.closest("[data-eui-ctx]");
		if (!btn) return;
		const action = btn.getAttribute("data-eui-ctx");
		closeMenu();
		if (action === "edit") startEditing(root);
		else if (action === "reset") resetLayout(root);
		else if (action === "hide") setHidden(root, app.getAttribute("data-eui-app"), true);
		else if (action === "tab") window.open(app.href, "_blank", "noopener");
		else if (action === "open") {
			rememberApp(app.getAttribute("data-eui-app"));
			app.click();
		}
	});
	document.addEventListener("pointerdown", onOutside, true);
	document.addEventListener("keydown", onMenuKey, true);
	window.addEventListener("resize", closeMenu);
	window.addEventListener("blur", closeMenu);
	const scroller = document.querySelector(".main-section");
	if (scroller) scroller.addEventListener("scroll", closeMenu, { passive: true });
	const first = menu.querySelector("button");
	if (first) first.focus({ preventScroll: true });
}

function bindOnce(root) {
	if (root.__hubBound) return;
	root.__hubBound = true;
	const active = () => root.__hub && root.getAttribute("data-design") === "hub";

	root.addEventListener("click", (e) => {
		if (!active()) return;
		const state = root.__hub;
		if (state.suppressClick) {
			state.suppressClick = false;
			e.preventDefault();
			return;
		}
		const layoutBtn = e.target.closest("[data-eui-layout]");
		if (layoutBtn) {
			const action = layoutBtn.getAttribute("data-eui-layout");
			if (action === "reset") resetLayout(root);
			else finishEditing(root, action);
			return;
		}
		const hide = e.target.closest("[data-eui-hide]");
		const unhide = e.target.closest("[data-eui-unhide]");
		if (hide || unhide) {
			e.preventDefault();
			e.stopPropagation();
			setHidden(root, (hide || unhide).getAttribute(hide ? "data-eui-hide" : "data-eui-unhide"), Boolean(hide));
			return;
		}
		const app = e.target.closest("[data-eui-app]");
		if (app && state.editing) {
			e.preventDefault();
			return;
		}
		if (app) rememberApp(app.getAttribute("data-eui-app"));
	});

	// Right click, the keyboard's menu key and Android's long press.
	root.addEventListener("contextmenu", (e) => {
		if (!active() || e.target.closest("input, textarea, .eui-hub-editbar")) return;
		const state = root.__hub;
		if (state.longPressed) {
			e.preventDefault();
			return;
		}
		e.preventDefault();
		const app = e.target.closest("[data-eui-app]");
		let { clientX: x, clientY: y } = e;
		if (!x && !y) {
			const r = (app || e.target).getBoundingClientRect();
			x = r.left + 12;
			y = r.top + 12;
		}
		openMenu(root, x, y, app);
	});

	// A long press on touch (iOS Safari sends no contextmenu event).
	let timer = null;
	let start = null;
	const cancel = () => {
		clearTimeout(timer);
		timer = null;
	};
	root.addEventListener("pointerdown", (e) => {
		if (!active()) return;
		const state = root.__hub;
		state.longPressed = false;
		if (e.pointerType !== "touch" || state.editing || e.target.closest("input, button, .eui-hub-editbar")) return;
		start = [e.clientX, e.clientY];
		const app = e.target.closest("[data-eui-app]");
		timer = setTimeout(() => {
			timer = null;
			state.longPressed = true;
			state.suppressClick = true;
			openMenu(root, start[0], start[1], app);
		}, 550);
	});
	root.addEventListener("pointermove", (e) => {
		if (timer && start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 10) cancel();
	});
	root.addEventListener("pointerup", cancel);
	root.addEventListener("pointercancel", cancel);
}

/* ---------------------------------------------------------------- entry */

export function hub(root, pack, data) {
	const previous = root.__hub || {};
	root.__hub = { data, layout: previous.layout !== undefined ? previous.layout : cachedLayout(), editing: false };
	bindOnce(root);
	draw(root);
	fetchLayout().then((layout) => {
		const state = root.__hub;
		if (state.editing || JSON.stringify(layout) === JSON.stringify(state.layout)) return;
		state.layout = layout;
		cacheLayout(layout);
		draw(root);
	});
}
