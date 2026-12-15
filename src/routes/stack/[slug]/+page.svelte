<script lang="ts">
	import Navigation from '$lib/components/Navigation.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import ArticlePage from '$lib/components/ArticlePage.svelte';
	import { ArticleGrid, type ArticleResult } from '$lib/layout/articleLayout';
	import { getStackPage } from '$lib/content';

	let { data } = $props();
	let page = $derived(getStackPage(data.slug)!);

	let build = $derived((cols: number, cellRatio: number): ArticleResult => {
		const g = new ArticleGrid(cols, page.accent, 6, cellRatio);
		g.linkLine('[ <- All projects ]', '/projects/', 'link');
		g.spacer();
		g.title(page.title, page.tagline);
		if (page.license) g.metaLine(page.license);
		g.cta(page.links.map(({ text, href }) => ({ text: '[ ' + text + ' -> ]', href })));
		g.spacer();
		g.paragraph(page.intro);
		g.image(page.src, page.label, 76, 18, { fit: 'contain' });
		g.paragraph(page.example);
		if (page.code) g.codeBlock(page.code.source, page.code.language);
		return g.finish();
	});
</script>

<Seo
	title="{page.title} - Milan Rother"
	description={page.tagline}
	path="/stack/{page.slug}/"
/>

<Navigation />
<ArticlePage {build}>
	{#snippet semantic()}
		<a href="/projects/">All projects</a>
		<h1>{page.title}</h1>
		<p>{page.tagline}</p>
		{#if page.license}<p>{page.license}</p>{/if}
		{#each page.links as link}
			<a href={link.href}>{link.text}</a>
		{/each}
		<p>{page.intro}</p>
		<img src={page.src} alt={page.label} />
		<p>{page.example}</p>
		{#if page.code}<pre><code>{page.code.source}</code></pre>{/if}
	{/snippet}
</ArticlePage>
