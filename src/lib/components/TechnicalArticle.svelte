<script lang="ts">
	import Navigation from '$lib/components/Navigation.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import ArticlePage from '$lib/components/ArticlePage.svelte';
	import { ArticleGrid, type ArticleResult } from '$lib/layout/articleLayout';
	import type { ArticlePageContent, StackPage } from '$lib/content';
	import { toSegments } from '$lib/content/prose';
	import InlineProse from '$lib/components/InlineProse.svelte';

	const figureRows = 22;
	const besideTextRows = 16;

	let { page }: { page: StackPage | ArticlePageContent } = $props();
	let project = $derived('slug' in page ? page : undefined);
	let path = $derived('path' in page ? page.path : '/stack/' + page.slug + '/');
	let accent = $derived(project?.accent ?? 'neutral');
	let links = $derived(page.links.map(({ text, href }) => ({ text: '[ ' + text + ' -> ]', href })));

	const sections = $derived(page.sections.map(section => {
		const src = section.image?.src ?? project?.src;
		return {
			...section,
			image: section.image && src ? { ...section.image, src } : undefined,
			paragraphs: section.paragraphs.map(toSegments)
		};
	}));

	let build = $derived((cols: number, cellRatio: number): ArticleResult => {
		const g = new ArticleGrid(cols, accent, 6, cellRatio);
		if (project) {
			g.linkLine('[ <- All projects ]', '/projects/', 'link');
			g.spacer();
		}
		g.title(page.title, project?.tagline);
		if (project?.license) g.metaLine(project.license);
		if (project) {
			g.cta(links);
			g.spacer();
		}
		g.paragraph(page.intro);
		for (const { heading, image, comparison, paragraphs, code } of sections) {
			g.sectionHeading(heading);
			if (comparison) {
				g.projectTiles(comparison.map(item => ({ ...item, href: item.src, accent })), figureRows);
			}
			if (image?.side) {
				g.imageWithText(image.side, image.src, image.label, 46, besideTextRows, paragraphs, { href: image.src, fit: 'contain' });
			} else {
				if (image) g.image(image.src, image.label, g.contentWidth, figureRows, { href: image.src, fit: 'contain' });
				for (const p of paragraphs) g.paragraph(p);
			}
			if (code) g.codeBlock(code.source, code.language);
		}
		if (!project) g.cta(links);
		return g.finish();
	});
</script>

<Seo
	title="{page.title} - Milan Rother"
	description={project?.tagline ?? page.intro}
	{path}
	ogType={project ? 'website' : 'article'}
/>

{#snippet pageLinks()}
	{#each page.links as link}
		<a href={link.href}>{link.text}</a>
	{/each}
{/snippet}

<Navigation />
<ArticlePage {build}>
	{#snippet semantic()}
		{#if project}<a href="/projects/">All projects</a>{/if}
		<h1>{page.title}</h1>
		{#if project}
			<p>{project.tagline}</p>
			{#if project.license}<p>{project.license}</p>{/if}
			{@render pageLinks()}
		{/if}
		<p>{page.intro}</p>
		{#each sections as section}
			<h2>{section.heading}</h2>
			{#each section.comparison ?? [] as item}
				<a href={item.src}><img src={item.src} alt={item.title} /></a>
			{/each}
			{#if section.image}<a href={section.image.src}><img src={section.image.src} alt={section.image.label} /></a>{/if}
			{#each section.paragraphs as paragraph}
				<p><InlineProse segments={paragraph} /></p>
			{/each}
			{#if section.code}<pre><code>{section.code.source}</code></pre>{/if}
		{/each}
		{#if !project}{@render pageLinks()}{/if}
	{/snippet}
</ArticlePage>
