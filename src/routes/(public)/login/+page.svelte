<script lang="ts">
	export let form: { error?: string } | undefined;
</script>

<section class="max-w-md mx-auto p-6 space-y-6">
	<h1 class="text-2xl font-bold mb-4 text-white">Login / Register</h1>

	<section class="card">
		<h2 class="text-lg font-semibold">Logga in</h2>

		<form method="POST" action="?/login" class="space-y-3">
			<div class="flex flex-col gap-1">
				<label for="username">Användarnamn</label>
				<input
					id="username"
					type="text"
					name="username"
					required
					placeholder="Ditt användarnamn"
					class="input"
				/>
			</div>

			<div class="flex flex-col gap-1">
				<label for="password">Lösenord</label>
				<input
					id="password"
					type="password"
					name="password"
					required
					placeholder="Ditt lösenord"
					class="input"
				/>
			</div>

			<button type="submit" class="btn-primary"> Logga in </button>
		</form>
	</section>

	<section class="card">
		<h2 class="text-lg font-semibold">Registrera dig</h2>

		<form method="POST" action="?/register" class="space-y-3" enctype="multipart/form-data">
			<div class="flex flex-col gap-1">
				<label for="register-username">Användarnamn</label>
				<input
					id="register-username"
					type="text"
					name="username"
					required
					minlength="3"
					placeholder="Välj ett användarnamn"
					class="input"
				/>
			</div>

			<div class="flex flex-col gap-1">
				<label for="email">Email (valfritt)</label>
				<input id="email" type="email" name="email" placeholder="din@gmail.com" class="input" />
			</div>

			<div class="flex flex-col gap-1">
				<label for="register-password">Lösenord</label>
				<input
					id="register-password"
					type="password"
					name="password"
					required
					minlength="4"
					placeholder="Välj ett lösenord"
					class="input"
				/>
			</div>

			<div class="flex flex-col gap-1">
				<label for="profile-image">Profilbild (valfritt)</label>
				<input id="profile-image" type="file" name="profileImage" accept="image/*" class="input" />
			</div>

			<button type="submit" class="btn-success"> Skapa konto </button>
		</form>
	</section>

	{#if form?.error}
		<div class="error-message">
			{form.error}
		</div>
	{/if}
</section>

<style>
	.card {
		background: rgba(30, 41, 59, 0.6);
		border: 1px solid rgba(148, 163, 184, 0.2);
		border-radius: 0.75rem;
		padding: 1.5rem;
		backdrop-filter: blur(10px);
	}

	.card h2 {
		color: #e5e7eb;
		margin-bottom: 1rem;
	}

	label {
		color: #cbd5e1;
		font-size: 0.9rem;
		margin-bottom: 0.25rem;
	}

	.input {
		background: rgba(15, 23, 42, 0.5);
		border: 1px solid rgba(148, 163, 184, 0.3);
		border-radius: 0.5rem;
		padding: 0.625rem 0.875rem;
		color: #e5e7eb;
		font-size: 0.95rem;
		transition:
			border-color 0.2s,
			background 0.2s;
	}

	.input::placeholder {
		color: #64748b;
	}

	.input:focus {
		outline: none;
		border-color: #60a5fa;
		background: rgba(15, 23, 42, 0.7);
	}

	.btn-primary,
	.btn-success {
		width: 100%;
		padding: 0.625rem 1rem;
		border-radius: 0.5rem;
		border: none;
		color: white;
		font-weight: 500;
		cursor: pointer;
		transition:
			transform 0.2s,
			opacity 0.2s;
	}

	.btn-primary {
		background: #3b82f6;
	}

	.btn-success {
		background: #10b981;
	}

	.btn-primary:hover,
	.btn-success:hover {
		transform: translateY(-1px);
		opacity: 0.9;
	}

	.error-message {
		background: rgba(239, 68, 68, 0.15);
		border: 1px solid rgba(239, 68, 68, 0.3);
		color: #fca5a5;
		padding: 0.75rem;
		border-radius: 0.5rem;
		font-size: 0.9rem;
	}

	.space-y-3 > * + * {
		margin-top: 0.75rem;
	}

	.flex {
		display: flex;
	}

	.flex-col {
		flex-direction: column;
	}

	.gap-1 {
		gap: 0.25rem;
	}
</style>
