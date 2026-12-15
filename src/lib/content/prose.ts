import { getStackPage } from './index';
import { accentKey, type AccentKey } from '$lib/accents';
import type { TextSegment } from '$lib/layout/articleLayout';

export interface ProseLink {
	phrase: string;
	project?: string;
	href?: string;
}

export type ProseParagraph = string | { text: string; links?: ProseLink[] };

export function accentFor(project?: string): AccentKey {
	if (project === 'rspool' || project === 'rsprobe' || project === 'vectfit') return 'rslab';
	return (project && getStackPage(project)?.accent) || accentKey(project);
}

export function hrefFor(link: ProseLink): string | undefined {
	if (link.href) return link.href;
	if (link.project && getStackPage(link.project)) return `/stack/${link.project}/`;
	return undefined;
}

export function paragraphText(p: ProseParagraph): string {
	return typeof p === 'string' ? p : p.text;
}

export function paragraphLinks(p: ProseParagraph): ProseLink[] {
	return typeof p === 'string' ? [] : (p.links ?? []);
}

// Split the text at each link phrase so the article grid gets
// linked segments. Phrases are matched in text order; a phrase that does not
// occur is skipped.
export function toSegments(p: ProseParagraph): TextSegment[] {
	const text = paragraphText(p);
	const links = paragraphLinks(p);
	if (links.length === 0) return [{ text }];

	// First occurrence of every phrase, sorted by position, non-overlapping.
	const hits = links
		.map((link) => ({ link, at: text.indexOf(link.phrase) }))
		.filter((h) => h.at >= 0)
		.sort((a, b) => a.at - b.at);

	const segments: TextSegment[] = [];
	let cursor = 0;
	for (const { link, at } of hits) {
		if (at < cursor) continue; // overlaps an earlier phrase
		const href = hrefFor(link);
		if (!href) continue;
		if (at > cursor) segments.push({ text: text.slice(cursor, at) });
		segments.push({ text: link.phrase, href, accent: accentFor(link.project) });
		cursor = at + link.phrase.length;
	}
	if (cursor < text.length) segments.push({ text: text.slice(cursor) });
	return segments;
}
