<script>
	export let data;
</script>

<div class="auth-layout">
	<header class="auth-header">
		<nav class="main-nav">
			<a href="/characters">Characters</a>
			<a href="/profile">Profile</a>
		</nav>

		<div class="user-menu">
			<span>Välkommen, {data.user?.username}!</span>
			<form method="POST" action="/login?/logout">
				<button type="submit">Logga ut</button>
			</form>
		</div>
	</header>

	<main class="main-content">
		<slot />
	</main>
</div>

<style>
	.auth-layout {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	.auth-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1rem;
		border-bottom: 1px solid rgba(148, 163, 184, 0.3);
		background: rgba(15, 23, 42, 0.8);
	}

	.main-nav {
		display: flex;
		gap: 1rem;
	}

	.main-nav a {
		color: #cbd5f5;
		text-decoration: none;
		padding: 0.5rem 1rem;
		border-radius: 0.5rem;
		transition: background 0.2s;
	}

	.main-nav a:hover {
		background: rgba(59, 130, 246, 0.2);
	}

	.user-menu {
		display: flex;
		align-items: center;
		gap: 1rem;
		color: #e5e7eb;
	}

	.user-menu button {
		padding: 0.5rem 1rem;
		border-radius: 0.5rem;
		border: 1px solid rgba(148, 163, 184, 0.35);
		background: rgba(15, 23, 42, 0.55);
		color: #cbd5f5;
		cursor: pointer;
	}

	.user-menu button:hover {
		background: rgba(59, 130, 246, 0.2);
	}

	.main-content {
		flex: 1;
		padding: 2rem;
		max-width: 960px;
		margin: 0 auto;
		width: 100%;
	}
</style>
