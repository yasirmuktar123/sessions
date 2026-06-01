import type { Actions } from './$types';
import { prisma } from '$lib/index';
import { fail, redirect } from '@sveltejs/kit';
import * as crypto from 'node:crypto';
import { Buffer } from 'node:buffer';
import { createSession, invalidateSession } from '$lib/auth';

function hashPassword(password: string): { salt: string; hash: string } {
	const salt = crypto.randomBytes(16).toString('hex');
	const hash = crypto.pbkdf2Sync(password, salt, 20000, 64, 'sha512').toString('hex');
	return { salt, hash };
}

function validatePassword(inputPassword: string, storedSalt: string, storedHash: string): boolean {
	const hash = crypto.pbkdf2Sync(inputPassword, storedSalt, 20000, 64, 'sha512').toString('hex');
	return storedHash === hash;
}

export const actions: Actions = {
	register: async ({ request, cookies }) => {
		const data = await request.formData();
		const username = (data.get('username') as string)?.trim();
		const password = (data.get('password') as string)?.trim();
		const emailRaw = (data.get('email') as string)?.trim();
		const email = emailRaw && emailRaw.length > 0 ? emailRaw : null;
		const profileImage = data.get('profileImage') as File;

		if (profileImage && profileImage.size > 5 * 1024 * 1024) {
			return fail(400, { error: 'Profilbilden får inte vara större än 5 MB.' });
		}
		if (profileImage && !profileImage.type.startsWith('image/')) {
			return fail(400, { error: 'Profilbilden måste vara en bildfil.' });
		}

		if (profileImage && (profileImage.name.includes('..') || profileImage.name.includes('/'))) {
			return fail(400, { error: 'Ogiltigt filnamn för profilbild.' });
		}

		if (!username || username.length < 3) {
			return fail(400, { error: 'Användarnamn måste vara minst 3 tecken.' });
		}

		if (!password || password.length < 4) {
			return fail(400, { error: 'Lösenord måste vara minst 4 tecken.' });
		}

		const existing = await prisma.user.findUnique({
			where: { username }
		});

		if (existing) {
			return fail(400, { error: 'Användarnamnet är redan taget.' });
		}

		
		let profileImageBase64: string | null = null;
		if (profileImage) {
			const arrayBuffer = await profileImage.arrayBuffer();
			const buffer = Buffer.from(arrayBuffer);
			profileImageBase64 = `data:${profileImage.type};base64,${buffer.toString('base64')}`;
		}

		const { salt, hash } = hashPassword(password);
		const newUser = await prisma.user.create({
			data: { username, salt: salt, hash: hash, email, profileImage: profileImageBase64 }
		});

		// 
		const userAgent = request.headers.get('user-agent') ?? undefined;

		// 🆕 Skapa en session istället för userId-cookie
		const session = await createSession(
			newUser.id,
			userAgent,
			undefined,
			7 
		);

		cookies.set('sessionToken', session.token, {
			path: '/',
			httpOnly: true,
			maxAge: 60 * 60 * 24 * 7,
			secure: true, 
			sameSite: 'lax'
		});

		throw redirect(303, '/');
	},

	login: async ({ request, cookies }) => {
		const data = await request.formData();
		const username = (data.get('username') as string)?.trim();
		const password = (data.get('password') as string)?.trim();

		if (!username || !password) {
			return fail(400, { error: 'Användarnamn och lösenord krävs.' });
		}

		const user = await prisma.user.findUnique({
			where: { username }
		});

		if (!user) {
			return fail(400, { error: 'Fel användarnamn eller lösenord.' });
		}

		const isValidPassword = validatePassword(password, user.salt, user.hash);
		if (!isValidPassword) {
			return fail(400, { error: 'Fel användarnamn eller lösenord.' });
		}

		// 
		const userAgent = request.headers.get('user-agent') ?? undefined;

		
		const session = await createSession(
			user.id,
			userAgent,
			undefined,
			7 
		);

		cookies.set('sessionToken', session.token, {
			path: '/',
			httpOnly: true,
			maxAge: 60 * 60 * 24 * 7,
			secure: true, // HTTPS only
			sameSite: 'lax'
		});

		throw redirect(303, '/profile');
	},

	logout: async ({ cookies, request }) => {
		// 
		const sessionToken = cookies.get('sessionToken');
		if (sessionToken) {
			await invalidateSession(sessionToken);
		}

		cookies.delete('sessionToken', { path: '/' });
		throw redirect(303, '/login');
	}
};
