#!/usr/bin/env node

// Vite fingerprints these PNGs when the site is built. Both cards use the
// homepage grid, the site's typeface and the copy in content.json.
import puppeteer from 'puppeteer-core';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

// 1200x630 is the card size every platform crops from. At 20px JetBrains Mono the
// grid comes out at 100 columns by 21 rows, which is what the layout below assumes.
const WIDTH = 1200;
const HEIGHT = 630;
const COLS = 100;
const ROWS = 21;
const FONT_PX = 20;
const LINE_PX = 30;

const CHARCOAL = '#0f0f0f';
const CREAM = '#f0efe9';
const ACCENT = '#969591';
const TEAL = '#00d9c0'; // the prompt in the touch icon, so card and icon read as one mark
const FILLER = 'rgba(240, 239, 233, 0.07)';

const content = JSON.parse(readFileSync(join(root, 'src/lib/data/content.json'), 'utf8'));

// filler-source.ts is a single exported string literal; read it rather than import
// it, because this script is plain Node and that file is TypeScript.
const fillerSrc = readFileSync(join(root, 'src/lib/data/filler-source.ts'), 'utf8');
const FILLER_SOURCE = JSON.parse(fillerSrc.slice(fillerSrc.indexOf('"'), fillerSrc.lastIndexOf('"') + 1));

const fontB64 = readFileSync(join(root, 'static/fonts/jetbrains-mono-latin.woff2')).toString('base64');
// The picture sits in the same ASCII frame the page draws around every image, so the
// frame is part of the character grid and the photo is positioned into its interior
// by grid coordinates -- exactly how the code-rain page places its own tiles.
const CHAR_W = WIDTH / COLS;

const cards = [
	{ name: 'home', title: content.hero.heading, tagline: content.hero.tagline,
		image: 'headshot_milan.webp', cols: 28, label: 'milan.webp', fit: 'cover' },
	{ name: 'rapidmom', ...content.rapidmom,
		image: 'rapidmom/stacked-layout.png', cols: 40, label: '93-port PA', fit: 'contain' }
];

// The filler grid, the card's background texture. The message sits over it in a
// separate layer at readable sizes: a card is looked at as a thumbnail, where the
// grid's own 20px type would be unreadable, so the type scale is the one thing here
// that does not follow the page.
function buildRows(FRAME) {
	const rows = [];
	for (let r = 0; r < ROWS; r++) {
		const cells = [];
		for (let c = 0; c < COLS; c++) {
			cells.push({ ch: FILLER_SOURCE[(r * COLS + c) % FILLER_SOURCE.length], cls: 'f' });
		}
		rows.push(cells);
	}

	// A one-cell quiet zone around the frame. Without it whatever the filler happens
	// to spell runs straight into the border, and the filler at this spot is the
	// unicode-range list: its "U+0304" puts a + against the corner and the frame reads
	// as if it had two.
	for (let r = FRAME.row - 1; r <= FRAME.row + FRAME.innerRows + 2; r++) {
		if (r < 0 || r >= ROWS) continue;
		for (let c = FRAME.col - 1; c <= FRAME.col + FRAME.cols; c++) {
			if (c < 0 || c >= COLS) continue;
			rows[r][c] = { ch: ' ', cls: 'f' };
		}
	}

	// The frame, in the page's own vocabulary: +- label ---+ over | sides over +---+.
	const put = (r, c, text) => {
		for (let i = 0; i < text.length; i++) rows[r][c + i] = { ch: text[i], cls: 'fr' };
	};
	const label = ` ${FRAME.label} `;
	const dashes = FRAME.cols - 3 - label.length;
	put(FRAME.row, FRAME.col, '+-' + label + '-'.repeat(Math.max(0, dashes)) + '+');
	for (let r = FRAME.row + 1; r <= FRAME.row + FRAME.innerRows; r++) {
		put(r, FRAME.col, '|');
		put(r, FRAME.col + FRAME.cols - 1, '|');
	}
	put(FRAME.row + FRAME.innerRows + 1, FRAME.col, '+' + '-'.repeat(FRAME.cols - 2) + '+');
	return rows;
}

function cardHtml({ title, tagline, image, cols, label, fit }) {
	const FRAME = { col: 4, cols, row: 3, innerRows: 12, label };
	const src = readFileSync(join(root, 'static/images', image)).toString('base64');
	const type = image.split('.').pop();
	return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face {
	font-family: 'JetBrains Mono';
	font-style: normal;
	font-weight: 400 600;
	src: url(data:font/woff2;base64,${fontB64}) format('woff2');
}
html, body { margin: 0; padding: 0; background: ${CHARCOAL}; }
body {
	width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden;
	font-family: 'JetBrains Mono', monospace;
	font-size: ${FONT_PX}px; line-height: ${LINE_PX}px;
	white-space: pre;
}
.r { height: ${LINE_PX}px; }
.f { color: ${FILLER}; }
.fr { color: ${ACCENT}; }
/* The name is capped by the column, not by taste: 12 characters at 0.1em tracking
   fill 0.7 em each, so anything past 84px runs out of the message column. */
.name { font-size: 84px; line-height: 1.05; font-weight: 600; letter-spacing: 0.1em; color: ${CREAM}; }
.lead { font-size: 35px; line-height: 1.4; color: ${CREAM}; white-space: normal; margin-top: 30px; }
.site { font-size: 33px; color: ${ACCENT}; letter-spacing: 0.06em; margin-top: 30px; }
.site .p { color: ${TEAL}; }
	.artwork {
		position: absolute;
		left: ${(FRAME.col + 1) * CHAR_W}px; top: ${(FRAME.row + 1) * LINE_PX}px;
		width: ${(cols - 2) * CHAR_W}px; height: ${FRAME.innerRows * LINE_PX}px;
		object-fit: ${fit}; object-position: 50% 30%;
	}
	.msg {
		position: absolute; left: ${(FRAME.col + cols + 3) * CHAR_W}px; right: 60px;
		top: 0; bottom: 0;
		display: flex; flex-direction: column; justify-content: center;
	}
</style></head><body>${buildRows(FRAME)
	.map((cells) => {
		// Collapse runs of the same class so the DOM stays small.
		let out = '';
		let run = '';
		let cls = null;
		const flush = () => {
			if (run) out += `<span class="${cls}">${run.replace(/[&<>]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[m])}</span>`;
			run = '';
		};
		for (const cell of cells) {
			if (cell.cls !== cls) { flush(); cls = cell.cls; }
			run += cell.ch;
		}
		flush();
		return `<div class="r">${out}</div>`;
	})
	.join('')}<img class="artwork" src="data:image/${type};base64,${src}" alt="" />
<div class="msg">
	<div class="name">${title}</div>
	<div class="lead">${tagline}</div>
	<div class="site"><span class="p">&gt;</span> milanrother.com</div>
</div></body></html>`;
}

const browser = await puppeteer.launch({ channel: 'chrome', headless: 'new' });
const page = await browser.newPage();
await page.setViewport({ width: WIDTH, height: HEIGHT, deviceScaleFactor: 1 });
for (const card of cards) {
	await page.setContent(cardHtml(card), { waitUntil: 'load' });
	await page.evaluate(() => document.fonts.ready);
	const out = join(root, 'src/lib/social', card.name + '.png');
	await page.screenshot({ path: out });
	console.log('Wrote', out);
}
await browser.close();
