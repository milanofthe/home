<script lang="ts">
	import Navigation from '$lib/components/Navigation.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import ArticlePage from '$lib/components/ArticlePage.svelte';
	import { ArticleGrid } from '$lib/layout/articleLayout';
	import { getStackPage } from '$lib/content';
	import { accentFor } from '$lib/content/prose';
	import { GITHUB_URL } from '$lib/config';

	function project(slug: string, src: string) {
		const { title, tagline, accent } = getStackPage(slug)!;
		return { title, tagline, accent, src, href: '/stack/' + slug + '/' };
	}

	function external(title: string, src: string, tagline: string, href = GITHUB_URL + '/' + title) {
		return { title, src, tagline, href, accent: accentFor(title.toLowerCase()) };
	}

	const sections = [
		{
			label: 'fields and circuits',
			items: [
				project('rapidmom', '/images/rapidmom-block-current.png'),
				project('sane', '/images/sane-twin-t.png'),
				project('rapidfem', '/images/rapidfem-iris.png'),
				project('rapidmesh', '/images/rapidmesh-resonator.png'),
				project('rapidpassives', '/screenshots/rapidpassives-transformer.png'),
				external('vectfit', '/images/timeline/vf-freq.png', 'Vector fitting of multiport networks with passivity enforcement and Verilog-A export.')
			]
		},
		{
			label: 'systems',
			items: [
				project('pathsim', '/screenshots/pathsim-org.png'),
				project('pathview', '/images/pathview-pid.png'),
				project('fastsim', '/images/fastsim-casadi-cold.png'),
				project('solvers', '/images/solvers-gallery.png')
			]
		},
		{
			label: 'numerical libraries',
			items: [
				project('rslab', '/images/rslab-memory-plan.png'),
				project('rsdag', '/images/rsdag-tape.png'),
				external('rspool', '/images/rspool.svg', 'A shared pool of worker threads for numerical libraries.'),
				external('rsprobe', '/images/rsprobe.svg', 'Timing, memory and iteration counts across the layers of a solver.')
			]
		},
		{
			label: 'reference data',
			items: [
				external('em-reference-suite', '/images/em-reference-suite.svg', 'RF layouts with measurements and reference solutions. The plot shows a stepped line from Hatab et al.'),
				external('circuit-reference-suite', '/images/circuit-reference-suite.png', 'Netlists, device models and benchmarks for circuit simulators.')
			]
		},
		{
			label: 'small solvers',
			items: [
				project('nanospice', '/images/nanospice-slide-osc.png'),
				project('nanofem', '/images/nanofem-field.png')
			]
		},
		{
			label: 'tools and infrastructure',
			items: [
				project('falllow', '/screenshots/falllow-landing.png'),
				project('sanity', '/screenshots/sanity-app.png'),
				external('negentropy', '/images/negentropy.svg', 'Code quality checks for people and coding agents.'),
				project('whatsmytraffic', '/screenshots/whatsmytraffic-landing.png')
			]
		},
		{
			label: 'other projects',
			items: [
				external('PySimHub', '/screenshots/pysimhub-io.png', 'A community platform for simulation tools in the Python ecosystem.', 'https://pysimhub.io'),
				external('SciData', '/screenshots/scidata-app.png', 'A node-based environment for scientific data analysis.', 'https://scidata.io'),
				external('ThesisOS', '/screenshots/thesisos-landing.png', 'A local-first literature manager for researchers.', 'https://thesisos.io')
			]
		}
	];

	function build(cols: number, cellRatio: number) {
		const g = new ArticleGrid(cols, 'neutral', 6, cellRatio);
		g.title('ALL PROJECTS');
		for (const { label, items } of sections) {
			g.sectionHeading(label);
			g.projectTiles(items);
		}
		return g.finish();
	}
</script>

<Seo title="Projects - Milan Rother" description="Simulation software, numerical libraries, reference data and developer tools." path="/projects/" />
<Navigation />
<ArticlePage {build}>
	{#snippet semantic()}
		<h1>All projects</h1>
		{#each sections as section}
			<h2>{section.label}</h2>
			{#each section.items as item}
				<p><a href={item.href}>{item.title}</a> {item.tagline}</p>
			{/each}
		{/each}
	{/snippet}
</ArticlePage>
