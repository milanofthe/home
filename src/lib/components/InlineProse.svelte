<script lang="ts">
	import type { TextSegment } from '$lib/layout/articleLayout';
	let { segments }: { segments: TextSegment[] } = $props();
</script>

{#each segments as segment}
	{#if segment.href}<a href={segment.href}>{segment.text}</a>{:else}{segment.text}{/if}
{/each}
