<script lang="ts">
	import Navigation from '$lib/components/Navigation.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import ArticlePage from '$lib/components/ArticlePage.svelte';
	import { ArticleGrid, type TextSegment } from '$lib/layout/articleLayout';
	import { about } from '$lib/data/content.json';
	import { toSegments } from '$lib/content/prose';

	const story = about.paragraphs.map(toSegments);
	const links = [
		{ text: '[ CV (pdf) -> ]', href: '/cv/milan-rother-cv.pdf' },
		{ text: '[ timeline -> ]', href: '/about/timeline/' }
	];
	const sections = [
		{ title: 'Publications & writing', items: about.publications.map(toSegments) },
		{ title: 'Selected talks', items: about.talks.map(toSegments) }
	];

	function build(cols: number, cellRatio: number) {
		const g = new ArticleGrid(cols, 'neutral', 6, cellRatio);
		g.title(about.heading);
		if (g.twoCol) {
			g.imageWithText('left', '/images/headshot_milan.webp', 'milan.png', 23, 12, story);
		} else {
			g.image('/images/headshot_milan.webp', 'milan.png', 28, 12);
			for (const p of story) g.paragraph(p);
		}
		g.cta(links);
		for (const section of sections) {
			g.sectionHeading(section.title);
			for (const p of section.items) g.paragraph(p);
		}
		return g.finish();
	}
</script>

<Seo
	title="About - Milan Rother"
	description="How I got from RF circuit design and an analog computer emulator to RapidMoM, SANE and PathSim. My CV, publications and talks."
	path="/about/"
/>

<Navigation />
{#snippet prose(segments: TextSegment[])}
	{#each segments as segment}
		{#if segment.href}<a href={segment.href}>{segment.text}</a>{:else}{segment.text}{/if}
	{/each}
{/snippet}
<ArticlePage {build}>
	{#snippet semantic()}
		<h1>About Milan Rother</h1>
		{#each story as p}
			<p>{@render prose(p)}</p>
		{/each}
		{#each links as link}
			<a href={link.href}>{link.text}</a>
		{/each}
		{#each sections as section}
			<h2>{section.title}</h2>
			<ul>
				{#each section.items as item}
					<li>{@render prose(item)}</li>
				{/each}
			</ul>
		{/each}
	{/snippet}
</ArticlePage>
