<script lang="ts">
	import InlineProse from '$lib/components/InlineProse.svelte';
	import Navigation from '$lib/components/Navigation.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import ArticlePage from '$lib/components/ArticlePage.svelte';
	import { ArticleGrid } from '$lib/layout/articleLayout';
	import { about } from '$lib/data/content.json';
	import { toTimeline, type TimelineEntryJson } from '$lib/content/timeline';

	const timeline = toTimeline(about.timeline as TimelineEntryJson[]);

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
	description="I started writing simulation software during my studies in electrical engineering at TU Braunschweig."
	path="/about/timeline/"
/>

<Navigation />
<ArticlePage {build}>
	{#snippet semantic()}
		<h1>Timeline</h1>
		<ul>
			{#each timeline as entry}
				<li>
					<strong>{entry.period}: {entry.heading}.</strong>
					{#each entry.body ?? [] as paragraph}
						<p>
							{#if typeof paragraph === 'string'}
								{paragraph}
							{:else}
								<InlineProse segments={paragraph} />
							{/if}
						</p>
					{/each}
					{#each entry.images ?? [] as image}
						{#if image.href}<a href={image.href}>{image.label}</a>{/if}
					{/each}
					{#each entry.links ?? [] as link}
						<a href={link.href}>{link.text}</a>
					{/each}
				</li>
			{/each}
		</ul>
		<a href="/about/">Back to About</a>
	{/snippet}
</ArticlePage>
