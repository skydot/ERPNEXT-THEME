// The full-colour drawings behind the "3D Colour" icon style: Fluent UI
// System Icons (colour variant, MIT, see fluent_icons.js). Loaded with the
// home bundle only, which registers them with icons.js (registerArt).

import { FLUENT } from "./fluent_icons.js";

export function hasArt(key) {
	return Boolean(key && FLUENT[key]);
}

/** The colour drawing for an icon key, or "" when there is none. */
export function art(key) {
	const icon = key && FLUENT[key];
	if (!icon) return "";
	return `<svg class="eui-ico-3d" viewBox="${icon.vb}" fill="none" aria-hidden="true" focusable="false">${icon.body}</svg>`;
}
