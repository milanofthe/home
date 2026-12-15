#!/usr/bin/env node

/**
 * Reads the pixel dimensions of every image under static/images and
 * static/screenshots and writes them to src/lib/data/image-dims.json.
 * The article grid uses these to size image frames at the real aspect
 * ratio. Run after adding or regenerating images (CI runs it after the
 * screenshot capture, before the build).
 */

import sharp from 'sharp';
import { writeFileSync, readdirSync } from 'fs';
import { dirname, join, extname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const dims = {};

/**
 * Walks a directory tree, recording every image it finds under its public URL.
 *
 * Recursive because images live in subfolders too (static/images/timeline). A flat
 * read silently skipped those, and a missing entry is not a visible error: the
 * layout just falls back to a declared height and the frame no longer matches the
 * picture's aspect ratio.
 */
async function collect(abs, urlPrefix) {
	for (const entry of readdirSync(abs, { withFileTypes: true })) {
		const path = join(abs, entry.name);
		const url = `${urlPrefix}/${entry.name}`;

		if (entry.isDirectory()) {
			await collect(path, url);
			continue;
		}

		const ext = extname(entry.name).toLowerCase();
		if (!['.png', '.webp', '.svg'].includes(ext)) continue;
		const { width, height } = await sharp(path).metadata();
		dims[url] = [width, height];
	}
}

for (const dir of ['images', 'screenshots']) {
	await collect(join(root, 'static', dir), `/${dir}`);
}

const out = join(root, 'src', 'lib', 'data', 'image-dims.json');
writeFileSync(out, JSON.stringify(dims, null, '\t') + '\n');
console.log(`wrote ${Object.keys(dims).length} image dimensions to ${out}`);
