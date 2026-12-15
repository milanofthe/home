<script lang="ts">
	import Navigation from '$lib/components/Navigation.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import ArticlePage from '$lib/components/ArticlePage.svelte';
	import { ArticleGrid } from '$lib/layout/articleLayout';
	import { getStackPage } from '$lib/content';
	import { BOOKING_URL, CONTACT_EMAIL } from '$lib/config';
	import { hero } from '$lib/data/content.json';

	const selected = [
		{ slug: 'rapidmom', tiles: [
			{ title: 'PA mesh', src: '/images/rapidmom-block-mesh.png' },
			{ title: 'Current density', src: '/images/rapidmom-block-current.png' }
		] },
		{ slug: 'sane', tiles: [
			{ title: 'Twin-T filter', src: '/images/sane-twin-t.png', href: 'https://sane.milanrother.com/?theme=dark' },
			{ title: 'Common-emitter stage', src: '/images/sane-common-emitter.png', href: 'https://sane.milanrother.com/?theme=dark#graph' }
		] },
		{ slug: 'pathsim', tiles: [
			{ title: 'PathSim', src: '/screenshots/pathsim-org.png', href: 'https://pathsim.org/?theme=dark' },
			{ title: 'Docs', src: '/screenshots/docs-pathsim-org.png', href: 'https://docs.pathsim.org/?theme=dark' }
		] }
	].map(({ slug, tiles }) => {
		const { title, accent, tagline } = getStackPage(slug)!;
		const href = '/stack/' + slug + '/';
		return { title, accent, tagline, href, tiles: tiles.map(tile => ({ href, accent, ...tile })) };
	});

	function build(cols: number, cellRatio: number) {
		const g = new ArticleGrid(cols, 'neutral', 5, cellRatio);
		g.image('/images/headshot_milan.webp', 'milan.png', 35, 15, { href: '/about/' });
		g.title(hero.heading);
		g.paragraph(hero.tagline);
		g.spacer(2);
		g.anchor('projects');
		g.sectionHeading('SELECTED PROJECTS', '=');
		for (const { title, href, accent, tagline, tiles } of selected) {
			g.setAccent(accent);
			g.anchor(title.toLowerCase());
			g.paragraph([{ text: title, href }, { text: ' / ' + tagline }]);
			g.projectTiles(tiles);
			g.cta([{ text: '[ more on ' + title + ' -> ]', href }]);
			g.spacer();
		}
		g.setAccent('neutral');
		g.cta([{ text: '[ all projects -> ]', href: '/projects/' }]);
		g.spacer(2);
		g.contactSection({ bookingUrl: BOOKING_URL, email: CONTACT_EMAIL });
		return g.finish();
	}
</script>

<Seo title="Milan Rother | Simulation and numerics" description={hero.tagline} path="/" />

<Navigation />
<ArticlePage {build}>
	{#snippet semantic()}
		<h1>Milan Rother</h1>
		<p>{hero.tagline}</p>
		<h2>Selected projects</h2>
		{#each selected as item}
			<p><a href={item.href}>{item.title}</a> {item.tagline}</p>
		{/each}
		<a href="/projects/">All projects</a>
		<h2>Get in touch</h2>
		<a href={BOOKING_URL}>Book a call</a>
		<a href={"mailto:" + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>
	{/snippet}
</ArticlePage>
