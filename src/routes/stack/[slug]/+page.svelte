<script lang="ts">
	import Navigation from '$lib/components/Navigation.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import ArticlePage from '$lib/components/ArticlePage.svelte';
	import { ArticleGrid, MAX_IMAGE_ROWS, type ArticleResult } from '$lib/layout/articleLayout';
	import { getStackPage } from '$lib/content';
	import { toSegments } from '$lib/content/prose';
	import InlineProse from '$lib/components/InlineProse.svelte';

	const besideTextRows = 16;

	let { data } = $props();
	let page = $derived(getStackPage(data.slug)!);

	const sections = $derived(page.sections.map(section => ({
		...section,
		image: section.image && { ...section.image, src: section.image.src ?? page.src },
		paragraphs: section.paragraphs.map(toSegments)
	})));

	let build = $derived((cols: number, cellRatio: number): ArticleResult => {
		const g = new ArticleGrid(cols, page.accent, 6, cellRatio);
		g.linkLine('[ <- All projects ]', '/projects/', 'link');
		g.spacer();
		g.title(page.title, page.tagline);
		if (page.license) g.metaLine(page.license);
		g.cta(page.links.map(({ text, href }) => ({ text: '[ ' + text + ' -> ]', href })));
		g.spacer();
		g.paragraph(page.intro);
		for (const { heading, image, comparison, paragraphs, code, table } of sections) {
			g.sectionHeading(heading);
			if (table) g.table(table.headers, table.rows);
			if (comparison) {
				g.projectTiles(comparison.map(item => ({ ...item, href: item.src, accent: page.accent })));
			}
			if (image?.layout === 'left' || image?.layout === 'right') {
				g.imageWithText(image.layout, image.src, image.label, besideTextRows, paragraphs, { href: image.src, fit: 'contain' });
			} else {
				if (image) {
					const width = image.layout === 'wide' ? g.contentWidth : g.textWidth;
					g.image(image.src, image.label, width, MAX_IMAGE_ROWS, { href: image.src, fit: 'contain' });
				}
				for (const p of paragraphs) g.paragraph(p);
			}
			if (code) g.codeBlock(code.source, code.language);
		}
		return g.finish();
	});
</script>

<Seo
	title="{page.title} - Milan Rother"
	description={page.tagline}
	image={page.socialImage}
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
		{#each sections as section}
			<h2>{section.heading}</h2>
			{#if section.table}
				<table aria-label={section.heading}>
					<thead><tr>{#each section.table.headers as header}<th scope="col">{header}</th>{/each}</tr></thead>
					<tbody>
						{#each section.table.rows as row}
							<tr>
								<th scope="row">{row[0]}</th>
								{#each row.slice(1) as value}<td>{value}</td>{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			{/if}
			{#each section.comparison ?? [] as item}
				<a href={item.src}><img src={item.src} alt={item.title} /></a>
			{/each}
			{#if section.image}<a href={section.image.src}><img src={section.image.src} alt={section.image.label} /></a>{/if}
			{#each section.paragraphs as paragraph}
				<p><InlineProse segments={paragraph} /></p>
			{/each}
			{#if section.code}<pre><code>{section.code.source}</code></pre>{/if}
		{/each}
	{/snippet}
</ArticlePage>
