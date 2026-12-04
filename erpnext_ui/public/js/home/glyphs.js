// White glyphs for the "Blue Tiles" icon style (Material Symbols Rounded,
// Apache 2.0, see material_icons.js). Loaded with the home bundle only.

import { MATERIAL } from "./material_icons.js";

/** The tile glyph for an icon key, or "" when there is none. */
export function glyph(key) {
	const icon = key && MATERIAL[key];
	if (!icon) return "";
	return `<svg class="eui-ico-tile" viewBox="${icon.vb}" aria-hidden="true" focusable="false"><path fill="currentColor" d="${icon.d}"/></svg>`;
}
