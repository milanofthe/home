// Refresh the checked-in figures from sibling checkouts. The site build
// uses these copies and does not need access to the other repositories.
import { readFileSync, writeFileSync } from 'node:fs';

const repos = new URL('../../', import.meta.url);
const images = new URL('../static/images/', import.meta.url);
const sources = {
	rsmsh: 'rapidmesh-dev/docs/figures/interface.svg',
	'rsmsh-step': 'rapidmesh-dev/docs/figures/step.svg',
	'rsmsh-stages': 'rapidmesh-dev/docs/figures/stages.svg',
	rslab: 'rslab/docs/figures/fill.svg',
	rsdag: 'rsdag/docs/diagrams/diode.svg',
	'rsdag-direct': 'rsdag/docs/bench/direct.svg',
	'rsdag-compare': 'rsdag/docs/bench/compare.svg',
	'rsdag-interpreters': 'rsdag/docs/bench/interpreters.svg',
	'rsdag-setup': 'rsdag/docs/bench/setup.svg',
	rspool: 'rspool/figures/sections.svg',
	rsprobe: 'rsprobe/figures/scopes.svg',
	vectfit: 'vectfit/figures/response.svg',
	'rsdag-pipeline': 'rsdag/docs/diagrams/pipeline.svg',
	'rsdag-tape': 'rsdag/docs/diagrams/split.svg',
	'rsdag-bodies': 'rsdag/docs/diagrams/bodies_tape.svg',
	'rsdag-adaptive': 'rsdag/docs/diagrams/adaptive.svg',
	'rsdag-solver-path': 'rsdag/docs/diagrams/solver_path.svg'
};

const style = readFileSync(new URL('rslab/benches/bench_style.py', repos), 'utf8');
const palette = new Set(style.match(/#[0-9a-f]{6}/gi));
const figures = Object.entries(sources).map(([name, path]) => {
	const svg = readFileSync(new URL(path, repos), 'utf8').replaceAll('\r\n', '\n');
	for (const [, color] of svg.matchAll(/(?:fill|stroke)=["'](#[0-9a-f]{6})["']/gi)) {
		if (!palette.has(color.toLowerCase())) throw new Error(`${path} uses ${color} outside the RSLAB palette`);
	}
	return [new URL(name + '.svg', images), svg];
});

for (const [file, svg] of figures) writeFileSync(file, svg);
console.log(`Synced ${figures.length} library figures`);
