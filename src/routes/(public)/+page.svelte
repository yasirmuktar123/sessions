 <section class="landing-page">
	<div class="hero">
		<h1 class="hero-title">Character Tracker</h1>
		<p class="hero-text">Håll koll på dina spelkaraktärer och deras statistik</p>

		<div class="cta-buttons">
			<a href="/login" class="btn btn-primary">Kom igång</a>
			<a href="/characters" class="btn btn-secondary">Se Characters</a>
		</div>
	</div>
</section>

<style>
	.landing-page {
		min-height: 70vh;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.hero {
		text-align: center;
		max-width: 600px;
	}

	.hero-title {
		font-size: 3rem;
		margin-bottom: 1rem;
		background: linear-gradient(135deg, #60a5fa, #a78bfa);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.hero-text {
		font-size: 1.2rem;
		color: #9ca3af;
		margin-bottom: 2rem;
	}

	.cta-buttons {
		display: flex;
		gap: 1rem;
		justify-content: center;
	}

	.btn {
		padding: 0.75rem 1.5rem;
		border-radius: 0.5rem;
		text-decoration: none;
		font-weight: 500;
		transition: transform 0.2s;
	}

	.btn:hover {
		transform: translateY(-2px);
	}

	.btn-primary {
		background: #3b82f6;
		color: white;
	}

	.btn-secondary {
		background: rgba(59, 130, 246, 0.1);
		color: #60a5fa;
		border: 1px solid rgba(59, 130, 246, 0.3);
	}
</style>
