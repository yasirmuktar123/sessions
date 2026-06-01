import type { LayoutServerLoad } from './$types';
import { validateSession } from '$lib/auth';
import { redirect } from '@sveltejs/kit';

export const load: LayoutServerLoad = async ({ cookies }) => {
	const sessionToken = cookies.get('sessionToken');

	if (!sessionToken) {
		throw redirect(303, '/login');
	}

	const session = await validateSession(sessionToken);

	if (!session) {
		cookies.delete('sessionToken', { path: '/' });
		throw redirect(303, '/login');
	}

	return { user: session.user };
};
