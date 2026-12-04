// App icons for the launcher homes (Application Hub, Signature, All Apps).
//
// Frappe draws icons from an SVG sprite (<use href="#icon-name">); a workspace
// whose icon is missing from the sprite renders as an empty square. These
// icons are inline SVG (24px grid, 1.75 stroke, currentColor), so they never
// depend on a sprite and follow the theme through CSS. A name is resolved by
// exact title, then keywords, then Frappe's own icon when its symbol exists,
// then a neutral app glyph: a tile is never blank.

// Each icon is a single clean outline (`l`, or a plain string). `f` holds
// filled shapes kept for a possible filled style; they are not drawn.
const P = {
	invoice: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
	ledger: '<path d="M3 10 12 4l9 6"/><path d="M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 20h18"/>',
	report: '<path d="M4 4v16h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
	asset: {
		f: '<path d="M12 3.5 20 7.5 12 11.5 4 7.5z"/>',
		l: '<path d="M12 3.5 20 7.5v9L12 20.5 4 16.5v-9z"/><path d="m4 7.5 8 4 8-4M12 11.5v9M8 5.5l8 4"/>',
	},
	payroll: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 9.5v5M17.5 9.5v5"/>',
	tax: '<path d="M7 17 17 7"/><circle cx="7.5" cy="7.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>',
	expense: '<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7z"/><path d="M4 7l11-3v3"/><circle cx="16" cy="13.5" r="1.2"/>',
	bank: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
	payment: {
		f: '<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/>',
		l: '<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 9.5h19M6 14.5h4"/><path d="m14.5 14.5 1.5 1.5 3-3"/>',
	},
	selling: '<path d="M6 8h12l-1 12H7z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>',
	crm: {
		f: '<rect x="3" y="5" width="18" height="14" rx="2.5"/>',
		l: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16.5c.5-1.7 1.7-2.6 3.2-2.6s2.7.9 3.2 2.6M14.5 10h3.5M14.5 13.5h3.5"/>',
	},
	support: {
		f: '<rect x="3" y="12.5" width="4.5" height="6.5" rx="1.8"/><rect x="16.5" y="12.5" width="4.5" height="6.5" rx="1.8"/>',
		l: '<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="12.5" width="4.5" height="6.5" rx="1.8"/><rect x="16.5" y="12.5" width="4.5" height="6.5" rx="1.8"/><path d="M19 19a3 3 0 0 1-3 2.5h-2.5"/>',
	},
	website: {
		f: '<circle cx="12" cy="12" r="8.5"/>',
		l: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M4.8 7.5h14.4M4.8 16.5h14.4M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5s1.2-6.2 3.6-8.5z"/>',
	},
	buying: '<circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/><path d="M3 3.5h2.5l2.4 11.5h10.6L21 7H6.4"/>',
	stock: '<path d="M3 21V9l9-5 9 5v12"/><path d="M7 21v-8h10v8M7 17h10"/>',
	manufacturing: '<path d="M3 21V10l6 4v-4l6 4V5h4v16z"/><path d="M8 17h2M13 17h2"/>',
	quality: {
		f: '<path d="M12 3 5 6v5c0 4.6 3 8.4 7 10 4-1.6 7-5.4 7-10V6z"/>',
		l: '<path d="M12 3 5 6v5c0 4.6 3 8.4 7 10 4-1.6 7-5.4 7-10V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
	},
	subcontract: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
	projects: '<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M9 4v16M15 4v16"/>',
	tasks: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>',
	hr: {
		f: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.9-3.9 3.6-6 7-6s6.1 2.1 7 6z"/>',
		l: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.9-3.9 3.6-6 7-6s6.1 2.1 7 6z"/>',
	},
	leave: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m9.5 15 2 2 3.5-3.5"/>',
	attendance: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
	performance: '<path d="M4 18 9.5 12l3.5 3.5L20 8"/><path d="M15 8h5v5"/>',
	recruit: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/><circle cx="10.5" cy="9" r="2"/><path d="M7.3 14c.6-1.4 1.8-2.2 3.2-2.2s2.6.8 3.2 2.2"/>',
	settings: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
	build: {
		f: '<path d="m4 20 8.2-8.2 2.1 2.1L6.1 22.1A1.5 1.5 0 0 1 4 20z"/>',
		l: '<path d="M14.5 4a4.5 4.5 0 0 0 5.5 5.5l-2.3 2.3a1 1 0 0 1-1.4 0l-4.1-4.1a1 1 0 0 1 0-1.4z"/><path d="m12.2 11.8-8.2 8.2a1.5 1.5 0 0 0 2.1 2.1l8.2-8.2"/>',
	},
	users: {
		f: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.7-3.2 3.1-5 6-5s5.3 1.8 6 5z"/>',
		l: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c.7-3.2 3.1-5 6-5s5.3 1.8 6 5z"/><circle cx="17" cy="9.5" r="2.4"/><path d="M17 14.5c2 .2 3.4 1.8 4 4.5"/>',
	},
	integration: {
		f: '<rect x="6" y="7" width="12" height="6.5" rx="2"/>',
		l: '<path d="M9 7V3M15 7V3"/><rect x="6" y="7" width="12" height="6.5" rx="2"/><path d="M12 13.5v2.5a3 3 0 0 1-3 3H5.5"/>',
	},
	tools: '<path d="M14.7 6.3a4 4 0 0 0 5 5L13 18a2.1 2.1 0 0 1-3-3l6.7-6.7"/><path d="M5 5l4 4M3.5 8.5l5-5"/>',
	home: {
		f: '<path d="M5 10v10h14V10l-7-5.5z"/>',
		l: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
	},
	welcome: '<path d="M12 3.5 14.4 9l5.6.5-4.3 3.7 1.3 5.6L12 15.8 7 18.8l1.3-5.6L4 9.5 9.6 9 12 3.5z"/>',
	flow: {
		f: '<rect x="3" y="3.5" width="6" height="6" rx="1.5"/><rect x="15" y="14.5" width="6" height="6" rx="1.5"/><rect x="15" y="3.5" width="6" height="6" rx="3"/>',
		l: '<rect x="3" y="3.5" width="6" height="6" rx="1.5"/><rect x="15" y="14.5" width="6" height="6" rx="1.5"/><rect x="15" y="3.5" width="6" height="6" rx="3"/><path d="M9 6.5h6M6 9.5v5a2 2 0 0 0 2 2h7"/>',
	},
	automation: {
		f: '<path d="M13 4 6.5 13H11l-1 7 6.5-9H12z"/>',
		l: '<circle cx="12" cy="12" r="9"/><path d="M13 4 6.5 13H11l-1 7 6.5-9H12z"/>',
	},
	hotel: '<path d="M3 20V6M3 13h18v7M21 13v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="10" r="1.8"/>',
	foundry: '<path d="M5 8h12l-1.5 9a2 2 0 0 1-2 1.7H8.5a2 2 0 0 1-2-1.7z"/><path d="M17 10h2a1 1 0 0 1 1 1v1a3 3 0 0 1-3 3"/><path d="M9 4.5v1.5M13 4.5v1.5"/>',
	shopfloor: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
	printing: {
		f: '<rect x="3.5" y="9" width="17" height="8" rx="2"/>',
		l: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7zM9.5 17h5M17 11.5h.01"/>',
	},
	system: {
		f: '<rect x="3" y="4" width="18" height="12" rx="2"/>',
		l: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l2.5-2.5L7 7M11.5 12h4"/>',
	},
	email: {
		f: '<rect x="3" y="5" width="18" height="14" rx="2.5"/>',
		l: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
	},
	education: '<path d="M2.5 9 12 4.5 21.5 9 12 13.5 2.5 9z"/><path d="M6.5 11v5c1.6 1.6 3.4 2.4 5.5 2.4s3.9-.8 5.5-2.4v-5"/>',
	health: '<path d="M12 20.5s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7.3 4.5 4.5 0 0 1 20 10c0 5.9-8 10.5-8 10.5z"/>',
	pos: '<rect x="4" y="3" width="16" height="18" rx="2"/><rect x="7" y="6" width="10" height="4" rx="1"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01M16 17.5h.01"/>',
	loan: '<path d="M3 11h4l3.5-2.5a2 2 0 0 1 2.3 0L17 11h4"/><path d="M3 11v7h18v-7"/><circle cx="12" cy="14.5" r="1.6"/>',
	fleet: '<path d="M3 16V8h11v8M14 11h4l3 3v2h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
	agriculture: '<path d="M12 21v-9"/><path d="M12 12C12 7 8.5 4.5 4 4.5 4 9 7.5 12 12 12zM12 15c0-4 3-6.5 7.5-6.5 0 4-3 6.5-7.5 6.5z"/>',
	app: {
		f: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
		l: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
	},
	search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
	clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
	plus: '<path d="M12 5v14M5 12h14"/>',
	open: '<path d="M9 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3"/><path d="M13 4h7v7M20 4l-9 9"/>',
	newtab: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.5 9h17M12 12.5v4M10 14.5h4"/>',
	hide: '<path d="M3 3l18 18M10.6 6.1A9.6 9.6 0 0 1 12 6c5 0 8.5 4.5 9.5 6a17 17 0 0 1-2.9 3.4M6.6 6.7C4.5 8 3.1 10 2.5 12c1 1.5 4.5 6 9.5 6 1.7 0 3.2-.5 4.5-1.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
	reset: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 3.5v5h5"/>',
	edit: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
	grip: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3"/>',
	close: '<path d="M6 6l12 12M18 6 6 18"/>',
};

// Exact workspace / module names (lower case) -> icon.
const EXACT = {
	invoicing: "invoice",
	accounting: "ledger",
	accounts: "ledger",
	"financial reports": "report",
	assets: "asset",
	payroll: "payroll",
	"tax & benefits": "tax",
	expenses: "expense",
	expense: "expense",
	banking: "bank",
	payments: "payment",
	selling: "selling",
	crm: "crm",
	support: "support",
	helpdesk: "support",
	website: "website",
	buying: "buying",
	stock: "stock",
	manufacturing: "manufacturing",
	subcontracting: "subcontract",
	quality: "quality",
	"hr setup": "hr",
	hr: "hr",
	"employee lifecycle": "hr",
	tenure: "hr",
	leaves: "leave",
	"shift & attendance": "attendance",
	performance: "performance",
	recruitment: "recruit",
	projects: "projects",
	"erpnext settings": "settings",
	build: "build",
	users: "users",
	integrations: "integration",
	tools: "tools",
	home: "home",
	"welcome workspace": "welcome",
	flow: "flow",
	automation: "automation",
	hotel: "hotel",
	printing: "printing",
	system: "system",
	email: "email",
	"shop floor": "shopfloor",
};

// Keyword fallbacks for custom apps and renamed workspaces, first match wins.
const KEYWORDS = [
	[/setting|config|preference/, "settings"],
	[/invoice|billing|bill\b/, "invoice"],
	[/account|ledger|finance|journal/, "ledger"],
	[/report|analytic|dashboard|insight/, "report"],
	[/payment|collection|receipt/, "payment"],
	[/bank|cash|treasury/, "bank"],
	[/payroll|salary|wage/, "payroll"],
	[/tax|gst|vat/, "tax"],
	[/expense|claim/, "expense"],
	[/loan|lend|credit/, "loan"],
	[/asset|equipment/, "asset"],
	[/point of sale|\bpos\b|retail/, "pos"],
	[/sell|sales|order|quotation|shop\b|store/, "selling"],
	[/crm|lead|customer|contact|client/, "crm"],
	[/support|help|ticket|issue|service/, "support"],
	[/web|portal|site|blog/, "website"],
	[/buy|purchas|procure|supplier|vendor/, "buying"],
	[/stock|inventory|warehouse|item/, "stock"],
	[/foundry|cast|smelt|furnace|metal/, "foundry"],
	[/shop ?floor|machine|plant|operation|job card|workstation/, "shopfloor"],
	[/manufactur|production|factory|bom/, "manufacturing"],
	[/quality|inspect|audit|complian/, "quality"],
	[/subcontract|outsourc/, "subcontract"],
	[/hotel|hospitality|room|booking|reservation|stay/, "hotel"],
	[/project|task|timesheet|milestone/, "projects"],
	[/leave|holiday|vacation/, "leave"],
	[/attendance|shift|check.?in|roster/, "attendance"],
	[/recruit|hiring|job|applicant|interview/, "recruit"],
	[/apprais|perform|kpi|goal/, "performance"],
	[/employee|hr\b|human|people|staff|team/, "hr"],
	[/user|role|permission/, "users"],
	[/integrat|api|connect|webhook/, "integration"],
	[/flow|workflow|process|pipeline/, "flow"],
	[/automat|rule|trigger|schedul/, "automation"],
	[/print|letter|format/, "printing"],
	[/mail|message|notification|communication/, "email"],
	[/system|admin|server|log/, "system"],
	[/build|develop|customi[sz]|doctype|studio/, "build"],
	[/tool|utility|util/, "tools"],
	[/school|educat|student|course|learn/, "education"],
	[/health|clinic|patient|medical|care/, "health"],
	[/fleet|vehicle|transport|logistic|deliver|shipping/, "fleet"],
	[/farm|agri|crop/, "agriculture"],
	[/home|start|welcome/, "home"],
];

export const ICON_NAMES = Object.freeze(Object.keys(P));

/** The icon key for a workspace or module, never null. */
export function iconKeyFor(name, title) {
	for (const raw of [name, title]) {
		const key = String(raw || "").trim().toLowerCase();
		if (key && EXACT[key]) return EXACT[key];
	}
	const text = `${name || ""} ${title || ""}`.toLowerCase();
	for (const [re, key] of KEYWORDS) if (re.test(text)) return key;
	return null;
}

export function svg(key, cls = "eui-ico") {
	const icon = P[key] || P.app;
	const body = typeof icon === "string" ? icon : icon.l;
	return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

/** Whether Frappe's sprite really has `#icon-<name>` (a missing one draws nothing). */
function nativeIconExists(name, doc = typeof document !== "undefined" ? document : null) {
	if (!name || !doc || typeof frappe === "undefined" || !frappe.utils || !frappe.utils.icon) return false;
	if (frappe.utils.is_emoji && frappe.utils.is_emoji(name)) return true;
	try {
		return Boolean(doc.getElementById(`icon-${name}`));
	} catch (e) {
		return false;
	}
}

// The colour drawings (icons3d.js) come with the home bundle only, which
// registers them here; elsewhere app icons are outlines.
let artFor = null;

export function registerArt(fn) {
	artFor = typeof fn === "function" ? fn : null;
}

function colour(key) {
	try {
		return artFor ? artFor(key) || "" : "";
	} catch (e) {
		return "";
	}
}

/**
 * The best icon for an app tile: our own drawing when the name is known, the
 * workspace's own Frappe icon when its symbol exists, else the app glyph.
 */
export function appIcon(page) {
	const key = iconKeyFor(page && page.name, page && (page.title || page.label));
	// The colour drawing and the outline both go in; CSS shows the one the
	// user's icon style asks for, so switching styles needs no redraw.
	const drawn = key && colour(key);
	if (drawn) return drawn + svg(key, "eui-ico eui-ico-line");
	if (key) return svg(key);
	const native = page && page.icon;
	if (native && nativeIconExists(native)) {
		try {
			return frappe.utils.icon(native, "md");
		} catch (e) {
			/* fall through to the app glyph */
		}
	}
	const glyph = colour("app");
	return glyph ? glyph + svg("app", "eui-ico eui-ico-line") : svg("app");
}
