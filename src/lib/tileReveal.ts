// Shared tile reveal: covers a block with a page-background canvas and
// clears it in random character-cell patches once the block scrolls into
// view. Used by the landing tiles and the article page images.

interface RevealParams {
	charWidth: number;
	lineHeight: number;
}

// Frames a tile takes to clear, whatever its size. Matched to the character
// grid's typing speed so a tile and the text around it finish together instead
// of the images trailing the copy by a second.
const REVEAL_FRAMES = 24;

export function tileReveal(node: HTMLElement, params: RevealParams) {
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		return { destroy() {} };
	}
	const { charWidth, lineHeight } = params;

	const w = node.offsetWidth;
	const h = node.offsetHeight;
	const cols = Math.round(w / charWidth);
	const rows = Math.round(h / lineHeight);
	const total = cols * rows;
	if (total <= 0) return { destroy() {} };

	// Canvas overlay filled with page background, hides the content
	const canvas = document.createElement('canvas');
	const dpr = window.devicePixelRatio || 1;
	canvas.width = w * dpr;
	canvas.height = h * dpr;
	canvas.style.cssText = `position:absolute;top:0;left:0;width:${w}px;height:${h}px;z-index:1;pointer-events:none`;
	const ctx = canvas.getContext('2d')!;
	ctx.scale(dpr, dpr);
	ctx.fillStyle = '#0f0f0f';
	ctx.fillRect(0, 0, w, h);
	node.appendChild(canvas);

	// Shuffled cell indices for random patch reveal
	const order = Array.from({ length: total }, (_, i) => i);
	for (let i = total - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[order[i], order[j]] = [order[j], order[i]];
	}

	const revealObserver = new IntersectionObserver((entries) => {
		for (const entry of entries) {
			if (entry.isIntersecting) {
				revealObserver.unobserve(entry.target);

				let i = 0;
				const perFrame = Math.max(1, Math.ceil(total / REVEAL_FRAMES));
				(function step() {
					for (let n = 0; n < perFrame && i < total; n++, i++) {
						const c = order[i] % cols;
						const r = (order[i] / cols) | 0;
						ctx.clearRect(c * charWidth, r * lineHeight, charWidth + 1, lineHeight + 1);
					}
					if (i < total) requestAnimationFrame(step);
					else canvas.remove();
				})();
			}
		}
	}, { threshold: 0.1 });
	revealObserver.observe(node);

	return {
		destroy() {
			revealObserver.disconnect();
			canvas.remove();
		}
	};
}
