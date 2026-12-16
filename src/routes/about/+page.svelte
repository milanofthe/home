<script lang="ts">
	import InlineProse from '$lib/components/InlineProse.svelte';
	import Navigation from '$lib/components/Navigation.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import ArticlePage from '$lib/components/ArticlePage.svelte';
	import { ArticleGrid } from '$lib/layout/articleLayout';
	import { about } from '$lib/data/content.json';
	import { toSegments } from '$lib/content/prose';

	const story = about.paragraphs.map(toSegments);
	const approach = about.approach.map(toSegments);
	const links = [
		{ text: '[ CV (pdf) -> ]', href: '/cv/milan-rother-cv.pdf' },
		{ text: '[ timeline -> ]', href: '/about/timeline/' }
	];
	const sections = [
		{ title: 'Publications', items: about.publications.map(toSegments) },
		{ title: 'Selected talks', items: about.talks.map(toSegments) }
	];

	function build(cols: number, cellRatio: number) {
		const g = new ArticleGrid(cols, 'neutral', 6, cellRatio);
		g.title(about.heading);
		if (g.twoCol) {
			g.imageWithText('left', '/images/headshot_milan.webp', 'Milan Rother', 23, 12, story);
		} else {
			g.image('/images/headshot_milan.webp', 'Milan Rother', 28, 12);
			for (const p of story) g.paragraph(p);
		}
		g.cta(links);
		g.sectionHeading('How I build solvers');
		for (const p of approach) g.paragraph(p);
		for (const section of sections) {
			g.sectionHeading(section.title);
			for (const p of section.items) g.paragraph(p);
		}
		return g.finish();
	}
</script>

<Seo
	title="About - Milan Rother"
	description="I develop simulation software in Rust and Python. Here is how I build my solvers, along with my background, publications and talks."
	path="/about/"
/>

<Navigation />
<ArticlePage {build}>
	{#snippet semantic()}
		<h1>About Milan Rother</h1>
		{#each story as p}
			<p><InlineProse segments={p} /></p>
		{/each}
		{#each links as link}
			<a href={link.href}>{link.text}</a>
		{/each}
		<h2>How I build solvers</h2>
		{#each approach as p}
			<p><InlineProse segments={p} /></p>
		{/each}
		{#each sections as section}
			<h2>{section.title}</h2>
			<ul>
				{#each section.items as item}
					<li><InlineProse segments={item} /></li>
				{/each}
			</ul>
		{/each}
	{/snippet}
</ArticlePage>
