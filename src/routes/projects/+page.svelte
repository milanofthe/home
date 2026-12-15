<script lang="ts">
	import Navigation from '$lib/components/Navigation.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import ArticlePage from '$lib/components/ArticlePage.svelte';
	import { ArticleGrid } from '$lib/layout/articleLayout';
	import { projectSections } from '$lib/content';

	const sections = projectSections.map(({ label, items }) => ({
		label,
		items: items.map(item => ({ ...item, href: '/stack/' + item.slug + '/' }))
	}));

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

<Seo title="Projects - Milan Rother" description="I write simulation software, numerical libraries and tools for software development." path="/projects/" />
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
