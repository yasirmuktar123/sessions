<script lang="ts">
	export let data;
</script>

<div class="app">
	<slot />
</div>

<style>
	:global(body) {
		margin: 0;
		font-family:
			system-ui,
			-apple-system,
			BlinkMacSystemFont,
			'Segoe UI',
			sans-serif;
		background: linear-gradient(135deg, #0f172a, #020617);
		color: #e5e7eb;
	}

	.app {
		min-height: 100vh;
	}
</style>
