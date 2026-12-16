<script lang="ts">
	import TechnicalArticle from '$lib/components/TechnicalArticle.svelte';
	import { getStackPage } from '$lib/content';

	let { data } = $props();
</script>

<TechnicalArticle page={getStackPage(data.slug)!} />
