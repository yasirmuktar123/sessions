<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageData } from './$types';

	export let data: PageData;
	export let form;

	let editingSessionId: string | null = null;
	let editingDeviceName: string = '';

	function startEditing(sessionId: string, currentName: string | null) {
		editingSessionId = sessionId;
		editingDeviceName = currentName || '';
	}

	function cancelEditing() {
		editingSessionId = null;
		editingDeviceName = '';
	}

	function formatDate(date: string | Date): string {
		return new Date(date).toLocaleString('sv-SE', {
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit'
		});
	}

	function formatTimeAgo(date: string | Date): string {
		const d = new Date(date);
		const now = new Date();
		const seconds = Math.floor((now.getTime() - d.getTime()) / 1000);

		if (seconds < 60) return 'Just now';
		if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
		if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
		return `${Math.floor(seconds / 86400)}d ago`;
	}

	function getDeviceEmoji(userAgent: string | null | undefined): string {
		if (!userAgent) return '💻';
		if (userAgent.includes('Chrome')) return '🌐';
		if (userAgent.includes('Firefox')) return '🦊';
		if (userAgent.includes('Safari')) return '🧭';
		if (userAgent.includes('Edge')) return '⚫';
		if (userAgent.toLowerCase().includes('iphone')) return '📱';
		if (userAgent.toLowerCase().includes('android')) return '🤖';
		return '💻';
	}
</script>

<div class="sessions-container">
	<div class="sessions-header">
		<h1>Active Sessions</h1>
		<p class="subtitle">Manage your devices and login sessions</p>
	</div>

	{#if form?.message}
		<div class="alert" class:error={!form.success} class:success={form.success}>
			{form.message}
		</div>
	{/if}

	<div class="sessions-list">
		{#each data.sessions as session (session.id)}
			<div class="session-card" class:current={session.id === data.currentSessionId}>
				<div class="session-header">
					<div class="device-info">
						<span class="device-emoji">{getDeviceEmoji(session.userAgent)}</span>
						<div class="device-details">
							{#if editingSessionId === session.id}
								<form method="POST" action="?/updateDeviceName" use:enhance>
									<input type="hidden" name="sessionId" value={session.id} />
									<input
										type="text"
										name="deviceName"
										bind:value={editingDeviceName}
										placeholder="Enter device name (e.g., My Laptop)"
										maxlength="50"
										class="device-name-input"
									/>
									<button type="submit" class="btn-small btn-primary">Save</button>
									<button type="button" class="btn-small btn-cancel" on:click={cancelEditing}>
										Cancel
									</button>
								</form>
							{:else}
								<h3>
									{session.deviceName || session.userAgent || 'Unknown Device'}
								</h3>
								<button
									type="button"
									class="btn-rename"
									on:click={() => startEditing(session.id, session.deviceName)}
								>
									✏️ Rename
								</button>
							{/if}
						</div>
					</div>

					{#if session.id === data.currentSessionId}
						<span class="badge current-badge">Current Session</span>
					{/if}
				</div>

				<div class="session-meta">
					<div class="meta-item">
						<span class="label">IP Address:</span>
						<span class="value">{session.ipAddress || 'Unknown'}</span>
					</div>
					<div class="meta-item">
						<span class="label">Created:</span>
						<span class="value">{formatDate(session.createdAt)}</span>
					</div>
					<div class="meta-item">
						<span class="label">Last Active:</span>
						<span class="value">{formatTimeAgo(session.lastActive)}</span>
					</div>
					<div class="meta-item">
						<span class="label">Expires:</span>
						<span class="value">{formatDate(session.expiresAt)}</span>
					</div>
				</div>

				{#if session.id !== data.currentSessionId}
					<form method="POST" action="?/revokeSession" use:enhance class="session-actions">
						<input type="hidden" name="sessionId" value={session.id} />
						<button type="submit" class="btn btn-danger">Logout This Device</button>
					</form>
				{/if}
			</div>
		{/each}
	</div>

	<div class="actions-section">
		<div class="action-card">
			<h3>Other Devices</h3>
			<p>Logout from all other devices except this one</p>
			<form method="POST" action="?/revokeOtherSessions" use:enhance>
				<button type="submit" class="btn btn-warning">Logout Other Devices</button>
			</form>
		</div>

		<div class="action-card danger">
			<h3>Logout Everywhere</h3>
			<p>Logout from all devices including this one</p>
			<form
				method="POST"
				action="?/revokeAllSessions"
				use:enhance
				on:submit={(e) => {
					if (!confirm('Are you sure? You will be logged out from all devices.')) {
						e.preventDefault();
					}
				}}
			>
				<button type="submit" class="btn btn-danger">Logout All Devices</button>
			</form>
		</div>
	</div>
</div>

<style>
	.sessions-container {
		max-width: 900px;
		margin: 0 auto;
		padding: 2rem;
	}

	.sessions-header {
		margin-bottom: 2rem;
	}

	.sessions-header h1 {
		font-size: 2rem;
		margin: 0 0 0.5rem 0;
		color: #1f2937;
	}

	.subtitle {
		color: #6b7280;
		margin: 0;
	}

	.alert {
		padding: 1rem;
		border-radius: 0.5rem;
		margin-bottom: 1.5rem;
		font-weight: 500;
	}

	.alert.success {
		background-color: #d1fae5;
		color: #065f46;
		border: 1px solid #6ee7b7;
	}

	.alert.error {
		background-color: #fee2e2;
		color: #991b1b;
		border: 1px solid #fca5a5;
	}

	.sessions-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		margin-bottom: 2rem;
	}

	.session-card {
		border: 1px solid #e5e7eb;
		border-radius: 0.75rem;
		padding: 1.5rem;
		background: #ffffff;
		transition: all 0.2s;
	}

	.session-card:hover {
		border-color: #d1d5db;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
	}

	.session-card.current {
		border-color: #3b82f6;
		background-color: #eff6ff;
		border-width: 2px;
	}

	.session-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 1rem;
		gap: 1rem;
	}

	.device-info {
		display: flex;
		gap: 1rem;
		flex: 1;
		align-items: flex-start;
	}

	.device-emoji {
		font-size: 2rem;
		flex-shrink: 0;
	}

	.device-details {
		flex: 1;
	}

	.device-details h3 {
		margin: 0 0 0.25rem 0;
		color: #1f2937;
		font-size: 1.125rem;
	}

	.device-name-input {
		padding: 0.5rem;
		border: 1px solid #d1d5db;
		border-radius: 0.375rem;
		font-size: 1rem;
		width: 100%;
		max-width: 300px;
	}

	.btn-rename {
		background: none;
		border: none;
		color: #3b82f6;
		cursor: pointer;
		font-size: 0.875rem;
		padding: 0;
		text-decoration: underline;
	}

	.btn-rename:hover {
		color: #2563eb;
	}

	.current-badge {
		background-color: #3b82f6;
		color: white;
		padding: 0.375rem 0.75rem;
		border-radius: 9999px;
		font-size: 0.75rem;
		font-weight: 600;
		text-transform: uppercase;
	}

	.session-meta {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: 1rem;
		margin-bottom: 1rem;
		padding: 1rem 0;
		border-top: 1px solid #e5e7eb;
		border-bottom: 1px solid #e5e7eb;
	}

	.meta-item {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.label {
		font-size: 0.875rem;
		color: #6b7280;
		font-weight: 500;
	}

	.value {
		color: #1f2937;
		font-family: 'Monaco', 'Menlo', monospace;
		font-size: 0.875rem;
	}

	.session-actions {
		display: flex;
		gap: 0.5rem;
	}

	.actions-section {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: 1rem;
	}

	.action-card {
		border: 1px solid #e5e7eb;
		border-radius: 0.75rem;
		padding: 1.5rem;
		background: #ffffff;
	}

	.action-card.danger {
		background-color: #fef2f2;
		border-color: #fee2e2;
	}

	.action-card h3 {
		margin: 0 0 0.5rem 0;
		color: #1f2937;
	}

	.action-card p {
		margin: 0 0 1rem 0;
		color: #6b7280;
		font-size: 0.875rem;
	}

	.btn {
		padding: 0.5rem 1rem;
		border: none;
		border-radius: 0.375rem;
		font-size: 0.875rem;
		font-weight: 500;
		cursor: pointer;
		transition: all 0.2s;
	}

	.btn-small {
		padding: 0.375rem 0.75rem;
		font-size: 0.75rem;
	}

	.btn-primary {
		background-color: #3b82f6;
		color: white;
	}

	.btn-primary:hover {
		background-color: #2563eb;
	}

	.btn-cancel {
		background-color: #e5e7eb;
		color: #1f2937;
	}

	.btn-cancel:hover {
		background-color: #d1d5db;
	}

	.btn-danger {
		background-color: #ef4444;
		color: white;
	}

	.btn-danger:hover {
		background-color: #dc2626;
	}

	.btn-warning {
		background-color: #f59e0b;
		color: white;
	}

	.btn-warning:hover {
		background-color: #d97706;
	}

	@media (max-width: 640px) {
		.sessions-container {
			padding: 1rem;
		}

		.sessions-header h1 {
			font-size: 1.5rem;
		}

		.session-header {
			flex-direction: column;
		}

		.session-meta {
			grid-template-columns: 1fr;
		}

		.device-name-input {
			max-width: 100%;
		}
	}
</style>
