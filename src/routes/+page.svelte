<script lang="ts">
	import InlineProse from '$lib/components/InlineProse.svelte';
	import Navigation from '$lib/components/Navigation.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import ArticlePage from '$lib/components/ArticlePage.svelte';
	import { ArticleGrid } from '$lib/layout/articleLayout';
	import { getStackPage } from '$lib/content';
	import { toSegments } from '$lib/content/prose';
	import { BOOKING_URL, CONTACT_EMAIL } from '$lib/config';
	import { hero } from '$lib/data/content.json';

	const links = [
		{ text: '[ selected work -> ]', href: '/work/' },
		{ text: '[ how I build solvers -> ]', href: '/approach/' }
	];
	const selected = [
		{ slug: 'rapidmom', tiles: [
			{ title: '180 GHz amplifier mesh', src: '/images/rapidmom-block-mesh.png' },
			{ title: 'Amplifier current density', src: '/images/rapidmom-block-current.png' }
		] },
		{ slug: 'sane', tiles: [
			{ title: 'Twin-T filter', src: '/images/sane-twin-t.png', href: 'https://sane.milanrother.com/?theme=dark' },
			{ title: 'Common-emitter stage', src: '/images/sane-common-emitter.png', href: 'https://sane.milanrother.com/?theme=dark#graph' }
		] },
		{ slug: 'pathsim', tiles: [
			{ title: 'PathSim website', src: '/screenshots/pathsim-org.png', href: 'https://pathsim.org/?theme=dark' },
			{ title: 'PathSim documentation', src: '/screenshots/docs-pathsim-org.png', href: 'https://docs.pathsim.org/?theme=dark' }
		] }
	].map(({ slug, tiles }) => {
		const { title, accent, tagline } = getStackPage(slug)!;
		const href = '/stack/' + slug + '/';
		const description = toSegments({ text: tagline, links: [{ phrase: title, project: slug }] });
		return { title, accent, description, href, tiles: tiles.map(tile => ({ href, accent, ...tile })) };
	});

	function build(cols: number, cellRatio: number) {
		const g = new ArticleGrid(cols, 'neutral', 5, cellRatio);
		g.image('/images/headshot_milan.webp', 'Milan Rother', 35, 15, { href: '/about/' });
		g.title(hero.heading);
		g.paragraph(hero.tagline);
		g.paragraph(hero.intro);
		g.cta(links);
		g.spacer(2);
		g.anchor('projects');
		g.sectionHeading('SELECTED PROJECTS', '=');
		for (const { title, href, accent, description, tiles } of selected) {
			g.setAccent(accent);
			g.anchor(title.toLowerCase());
			g.paragraph(description);
			g.projectTiles(tiles);
			g.cta([{ text: '[ more on ' + title + ' -> ]', href }]);
			g.spacer();
		}
		g.setAccent('neutral');
		g.cta([{ text: '[ all projects -> ]', href: '/projects/' }]);
		g.spacer(2);
		g.contactSection({ bookingUrl: BOOKING_URL, email: CONTACT_EMAIL, intro: hero.contact });
		return g.finish();
	}
</script>

<Seo title="Milan Rother | Simulation and numerics" description={hero.tagline} path="/" />

<Navigation />
<ArticlePage {build}>
	{#snippet semantic()}
		<h1>Milan Rother</h1>
		<p>{hero.tagline}</p>
		<p>{hero.intro}</p>
		{#each links as link}
			<a href={link.href}>{link.text}</a>
		{/each}
		<h2>Selected projects</h2>
		{#each selected as item}
			<p><InlineProse segments={item.description} /></p>
		{/each}
		<a href="/projects/">All projects</a>
		<h2>Working with me</h2>
		<p>{hero.contact}</p>
		<a href={BOOKING_URL}>Book a call</a>
		<a href={"mailto:" + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>
	{/snippet}
</ArticlePage>
