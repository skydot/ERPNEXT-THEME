// Colour helpers mirroring erpnext_ui/theme/colour.py (hex parsing, WCAG
// contrast, mixing), and the colour adjustments a user may lay over a theme:
// an accent and the app launcher palette. Pure functions, no DOM.

const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const WHITE = "#ffffff";
const BLACK = "#000000";

export const APP_ICON_STYLES = ["Tiles", "Colorful", "Category", "Accent", "Soft", "Outline"];
export const APP_CATEGORIES = ["finance", "sales", "supply", "people", "admin", "more"];
export const DEFAULT_APP_COLORS = {
	finance: "#16a34a",
	sales: "#2563eb",
	supply: "#d97706",
	people: "#db2777",
	admin: "#475569",
	more: "#7c3aed",
};

export const isHex = (v) => typeof v === "string" && HEX_RE.test(v);

function rgb(hex) {
	return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function toHex(channels) {
	return "#" + channels.map((c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, "0")).join("");
}

export function luminance(hex) {
	const [r, g, b] = rgb(hex).map((c) => {
		c /= 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
	const la = luminance(a);
	const lb = luminance(b);
	return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Mix `weight` of b into a (0 = a, 1 = b). */
export function mix(a, b, weight) {
	const ra = rgb(a);
	const rb = rgb(b);
	return toHex(ra.map((x, i) => x + (rb[i] - x) * weight));
}

export function bestTextOn(bg, light = WHITE, dark = "#111827") {
	return contrast(light, bg) >= contrast(dark, bg) ? light : dark;
}

export function ensureContrast(colour, against, minimum, towards) {
	if (contrast(colour, against) >= minimum) return colour.toLowerCase();
	for (let step = 1; step <= 20; step++) {
		const candidate = mix(colour, towards, step * 0.05);
		if (contrast(candidate, against) >= minimum) return candidate;
	}
	return towards;
}

/** "finance=#16a34a,sales=#2563eb" -> {finance: "#16a34a", ...}; null when malformed. */
export function parseAppColors(value) {
	if (typeof value !== "string" || !value || value.length > 140) return null;
	const out = {};
	for (const part of value.split(",")) {
		const [category, hex] = part.split("=");
		if (!APP_CATEGORIES.includes(category) || !isHex(hex) || category in out) return null;
		out[category] = hex.toLowerCase();
	}
	return out;
}

export function formatAppColors(map) {
	return APP_CATEGORIES.filter((c) => map && isHex(map[c]) && map[c].toLowerCase() !== DEFAULT_APP_COLORS[c])
		.map((c) => `${c}=${map[c].toLowerCase()}`)
		.join(",");
}

/**
 * The accent laid over a theme, as server-side resolver.apply_accent does:
 * the primary moved until it reads on the surface (3:1) and its label reads
 * on it (4.5:1), plus a matching focus ring.
 */
export function accentTokens(accent, tokens, mode) {
	if (!isHex(accent) || !tokens || !isHex(tokens.surface)) return {};
	const surface = tokens.surface;
	const towards = mode === "dark" ? WHITE : BLACK;
	let primary = ensureContrast(accent.toLowerCase(), surface, 3.0, towards);
	const label = bestTextOn(primary, WHITE, BLACK);
	if (contrast(label, primary) < 4.5) primary = ensureContrast(primary, label, 4.5, label === WHITE ? BLACK : WHITE);
	return {
		primary,
		"primary-contrast": label,
		focus: ensureContrast(mix(primary, surface, 0.2), surface, 3.0, towards),
	};
}

/**
 * Launcher colours for one theme: per category a solid fill that carries a
 * white glyph (3:1, the non-text minimum) and an ink that reads on the
 * surface (3:1) for the Soft and Outline styles.
 */
export function appColorTokens(custom, tokens, mode) {
	const surface = tokens && isHex(tokens.surface) ? tokens.surface : mode === "dark" ? "#171a1f" : WHITE;
	const chosen = { ...DEFAULT_APP_COLORS, ...(parseAppColors(custom) || {}) };
	const out = {};
	for (const category of APP_CATEGORIES) {
		const base = chosen[category];
		out[`app-${category}`] = ensureContrast(base, WHITE, 3.0, BLACK);
		out[`app-${category}-ink`] = ensureContrast(base, surface, 3.0, mode === "dark" ? WHITE : BLACK);
	}
	return out;
}
