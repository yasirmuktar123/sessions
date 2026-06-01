import type { LayoutServerLoad } from './$types';
import { validateSession } from '$lib/auth';

export const load: LayoutServerLoad = async ({ cookies }) => {
	const sessionToken = cookies.get('sessionToken');

	if (!sessionToken) {
		return { user: null };
	}

	const session = await validateSession(sessionToken);

	if (!session) {
		cookies.delete('sessionToken', { path: '/' });
		return { user: null };
	}

	return { user: session.user };
};
