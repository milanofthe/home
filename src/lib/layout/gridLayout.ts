import type { AccentKey } from '$lib/accents';

export type CellType =
	| 'filler' | 'content' | 'cta' | 'footer' | 'empty' | 'form-field'
	| 'code-kw' | 'code-str' | 'code-com' | 'code-num'
	// The three that can carry a project's colour, plain or accented. Spelled
	// as template literals over the accent list rather than by hand, which is
	// what kept a new project's colour out of a union nobody thought to edit.
	| 'heading' | `heading-${AccentKey}`
	| 'link' | `link-${AccentKey}`
	| 'frame' | `frame-${AccentKey}`;

export interface Cell {
	char: string;
	type: CellType;
}
