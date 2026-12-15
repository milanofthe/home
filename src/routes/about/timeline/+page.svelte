<script lang="ts">
	import Navigation from '$lib/components/Navigation.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import ArticlePage from '$lib/components/ArticlePage.svelte';
	import { ArticleGrid } from '$lib/layout/articleLayout';
	import { about } from '$lib/data/content.json';
	import { entryText, toTimeline, type TimelineEntryJson } from '$lib/content/timeline';

	const entries = about.timeline as TimelineEntryJson[];
	const timeline = toTimeline(entries);

	function build(cols: number, cellRatio: number) {
		const g = new ArticleGrid(cols, 'neutral', 6, cellRatio);
		g.title('TIMELINE');
		g.timeline(timeline);
		g.cta([{ text: '[ back to about -> ]', href: '/about/' }]);
		return g.finish();
	}
</script>

<Seo
	title="Timeline - Milan Rother"
	description="My education, research and software projects in pictures, from my first circuit models to today's solvers."
	path="/about/timeline/"
/>

<Navigation />
<ArticlePage {build}>
	{#snippet semantic()}
		<h1>Timeline</h1>
		<ul>
			{#each entries as entry}
				<li>
					<strong>{entry.period}: {entry.heading}.</strong>
					{entryText(entry)}
				</li>
			{/each}
		</ul>
		<a href="/about/">Back to About</a>
	{/snippet}
</ArticlePage>
