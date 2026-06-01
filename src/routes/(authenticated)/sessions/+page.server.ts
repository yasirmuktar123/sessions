import type { Actions, PageServerLoad } from './$types';
import { prisma } from '$lib/index';
import {
	requireAuth,
	validateSession,
	invalidateSession,
	invalidateOtherSessions
} from '$lib/auth';
import { fail, redirect } from '@sveltejs/kit';

export const load: PageServerLoad = async ({ cookies }) => {
	const sessionToken = cookies.get('sessionToken');

	
	const currentSession = await validateSession(sessionToken);

	if (!currentSession) {
		throw new Error('Unauthorized');
	}

	
	const sessions = await prisma.session.findMany({
		where: { userId: currentSession.user.id },
		select: {
			id: true,
			deviceName: true,
			userAgent: true,
			ipAddress: true,
			createdAt: true,
			lastActive: true,
			expiresAt: true
		},
		orderBy: { lastActive: 'desc' }
	});

	return {
		sessions,
		currentSessionId: currentSession.id,
		user: currentSession.user
	};
};

export const actions: Actions = {
	/**
	 * Revoke/logga ut en specifik session
	 * Action: ?/revokeSession
	 */
	revokeSession: async ({ request, cookies }) => {
		const sessionToken = cookies.get('sessionToken');
		const currentSession = await validateSession(sessionToken);

		if (!currentSession) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		const sessionId = formData.get('sessionId')?.toString();

		if (!sessionId) {
			return fail(400, { error: 'Missing sessionId' });
		}

		// Säkerhet: Försäkr att sessionen tillhör denna användare
		const sessionToRevoke = await prisma.session.findUnique({
			where: { id: sessionId }
		});

		if (!sessionToRevoke || sessionToRevoke.userId !== currentSession.user.id) {
			return fail(403, { error: 'Forbidden' });
		}

		
		await prisma.session.delete({
			where: { id: sessionId }
		});

		return { success: true, message: `Session revoked` };
	},

	
	revokeOtherSessions: async ({ cookies }) => {
		const sessionToken = cookies.get('sessionToken');
		const currentSession = await validateSession(sessionToken);

		if (!currentSession) {
			return fail(401, { error: 'Not authenticated' });
		}

		
		const count = await invalidateOtherSessions(currentSession.user.id, sessionToken);
		return {
			success: true,
			message: `Revoked ${count} other session(s)`
		};
	},

	
	revokeAllSessions: async ({ cookies }) => {
		const sessionToken = cookies.get('sessionToken');
		const currentSession = await validateSession(sessionToken);

		if (!currentSession) {
			return fail(401, { error: 'Not authenticated' });
		}

		
		const count = await prisma.session.deleteMany({
			where: { userId: currentSession.user.id }
		});

		
		cookies.delete('sessionToken', { path: '/' });

		
		throw redirect(303, '/login');
	},

	
	updateDeviceName: async ({ request, cookies }) => {
		const sessionToken = cookies.get('sessionToken');
		const currentSession = await validateSession(sessionToken);

		if (!currentSession) {
			return fail(401, { error: 'Not authenticated' });
		}

		const formData = await request.formData();
		const sessionId = formData.get('sessionId')?.toString();
		const deviceName = formData.get('deviceName')?.toString();

		if (!sessionId || !deviceName) {
			return fail(400, { error: 'Missing sessionId or deviceName' });
		}

		if (deviceName.length > 50) {
			return fail(400, { error: 'Device name too long (max 50 chars)' });
		}

		
		const sessionToUpdate = await prisma.session.findUnique({
			where: { id: sessionId }
		});

		if (!sessionToUpdate || sessionToUpdate.userId !== currentSession.user.id) {
			return fail(403, { error: 'Forbidden' });
		}

		
		await prisma.session.update({
			where: { id: sessionId },
			data: { deviceName }
		});

		return { success: true, message: 'Device name updated' };
	}
};
