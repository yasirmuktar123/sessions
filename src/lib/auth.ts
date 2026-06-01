import { prisma } from '$lib/index';
import { redirect } from '@sveltejs/kit';
import * as crypto from 'node:crypto';

// 🔐 SECURITY CONSTANTS
const SESSION_EXPIRY_DAYS = 7;
const TOKEN_LENGTH = 32; // 32 bytes = 256 bits (industry standard)
const TOKEN_BYTE_SIZE = TOKEN_LENGTH * 2; // Hex encoding doubles the length

// 🔐 SESSION TOKEN GENERATION
/**
 * Skapar en säker, kryptografisk token för sessioner
 *
 * Säkerhetsnivå: 256 bits entropi
 * - Math.random() ❌ (förutsägbar)
 * - crypto.randomBytes() ✅ (kryptografisk)
 *
 * Format: Hexadecimal (URL-safe)
 * Längd: 64 tecken (32 bytes × 2)
 * Exempel: a7f9e2c1b4d8... (64 tecken totalt)
 */
export function generateSessionToken(): string {
	// 256 bits = 2^256 möjliga kombinationer (≈ 10^77)
	// Brute force skulle ta miljoner år
	return crypto.randomBytes(TOKEN_LENGTH).toString('hex');
}

/**
 * Validerar token format
 * Säkerställer att token har rätt längd och tecken
 */
export function validateTokenFormat(token: string): boolean {
	// Måste vara exakt 64 tecken med hex-tecken (0-9, a-f)
	return /^[a-f0-9]{64}$/i.test(token);
}

/**
 * Extraherar device info från User Agent
 * Exempel: "Chrome on Windows" istället för långt user agent string
 */
function parseUserAgent(userAgent?: string): string | null {
	if (!userAgent) return null;

	// Enkla patterns för vanliga browsers
	if (userAgent.includes('Chrome')) return 'Chrome';
	if (userAgent.includes('Firefox')) return 'Firefox';
	if (userAgent.includes('Safari')) return 'Safari';
	if (userAgent.includes('Edge')) return 'Edge';

	return userAgent.substring(0, 50); // First 50 chars
}

// 🔐 SESSION CREATION
/**
 * Skapar en ny session för användaren
 *
 * Spårar:
 * - User Agent (Vilken webbläsare/enhet)
 * - IP-adress (Från vilken plats)
 * - Expiration (7 dagar från nu)
 *
 * Säkerhet: Tokens är unika per session, ingen session-reuse möjlig
 */
export async function createSession(
	userId: string,
	userAgent?: string,
	ipAddress?: string,
	expiryDays: number = SESSION_EXPIRY_DAYS
) {
	const token = generateSessionToken();

	// Validera token format (debugging)
	if (!validateTokenFormat(token)) {
		throw new Error('Token generation failed - invalid format!');
	}

	const expiresAt = new Date();
	expiresAt.setDate(expiresAt.getDate() + expiryDays);

	const session = await prisma.session.create({
		data: {
			token,
			userId,
			userAgent: parseUserAgent(userAgent),
			ipAddress,
			expiresAt
		}
	});

	return session;
}

// 🔐 SESSION VALIDATION
/**
 * Validerar och uppdaterar en session
 *
 * Sliding Expiration: Sessionen förlängs varje gång den används
 * - Användare kan vara inloggad så länge de är aktiva
 * - Inaktiva sessioner förfaller automatiskt
 *
 * Returnar null om: Token invalid, expired, eller inte funnen
 */
export async function validateSession(token: string) {
	// Validera token format först (snabb rejection)
	if (!validateTokenFormat(token)) {
		return null;
	}

	// Hitta sessionen
	const session = await prisma.session.findUnique({
		where: { token },
		include: { user: true }
	});

	if (!session) {
		return null;
	}

	// Kontrollera om sessionen har gått ut
	const now = new Date();
	if (now > session.expiresAt) {
		// Rensa expired sessioner från databasen
		await prisma.session.delete({ where: { id: session.id } }).catch(() => null);
		return null;
	}

	// 🎯 SLIDING EXPIRATION: Förläng sessionen varje gång den används
	// Om sessionen kommer att förfalla inom 24 timmar, förläng den
	const hoursUntilExpiry = (session.expiresAt.getTime() - now.getTime()) / (1000 * 60 * 60);

	if (hoursUntilExpiry < 24) {
		const newExpiresAt = new Date();
		newExpiresAt.setDate(newExpiresAt.getDate() + SESSION_EXPIRY_DAYS);

		await prisma.session.update({
			where: { id: session.id },
			data: { expiresAt: newExpiresAt }
		});
	}

	// Uppdatera lastActive för att spåra användning
	await prisma.session.update({
		where: { id: session.id },
		data: { lastActive: now }
	});

	return session;
}

// 🔐 SESSION INVALIDATION
/**
 * Loggar ut användaren genom att radera EN SESSION
 *
 * Använd när: Användare klickar "Logga ut"
 * Resultat: Sessionen är invalid från nu av
 */
export async function invalidateSession(token: string) {
	await prisma.session
		.delete({
			where: { token }
		})
		.catch(() => null); // Ignorera om redan raderad
}

/**
 * Loggar ut ALLA sessioner för en användare
 *
 * Använd när:
 * - Lösenord ändrat
 * - Misstänkt aktivitet
 * - Admin stänger av konto
 *
 * Resultat: Användaren måste logga in igen från ALLA enheter
 */
export async function invalidateAllUserSessions(userId: string) {
	const deletedCount = await prisma.session.deleteMany({
		where: { userId }
	});

	return deletedCount.count;
}

/**
 * Loggar ut alla sessioner UTOM den nuvarande
 *
 * Använd när: "Logga ut från andra enheter"
 * Resultat: Användaren förblir inloggad på denna enhet, alla andra utloggade
 */
export async function invalidateOtherSessions(userId: string, currentSessionToken: string) {
	const deletedCount = await prisma.session.deleteMany({
		where: {
			userId,
			token: { not: currentSessionToken }
		}
	});

	return deletedCount.count;
}

// 🔐 MIDDLEWARE - AUTH CHECK
/**
 * Middleware som kräver autentisering
 *
 * Flow:
 * 1. Extraherar sessionToken från cookie
 * 2. Validerar token format
 * 3. Säkerställer session inte är expired
 * 4. Uppdaterar lastActive och förlänger om behövligt
 * 5. Returnerar user-objektet
 *
 * Om något misslyckas → Redirect till /login
 *
 * Säkerhet: Alla steg är obligatoriska, ingen token kan "snällare" valideras
 */
export async function requireAuth(cookies: any, includeProfileImage = false) {
	const sessionToken = cookies.get('sessionToken');

	if (!sessionToken) {
		throw redirect(303, '/login');
	}

	// Validera sessionen (checka format, expiry, uppdatera lastActive)
	const session = await validateSession(sessionToken);

	if (!session) {
		cookies.delete('sessionToken', { path: '/' });
		throw redirect(303, '/login');
	}

	return session.user;
}

/**
 * Hämtar all session information för en användare
 *
 * Returnerar: Lista över aktiva sessioner med metadata
 * Användbar för: "Device management" UI-panel
 */
export async function getUserSessions(userId: string) {
	return prisma.session.findMany({
		where: { userId },
		select: {
			id: true,
			userAgent: true,
			ipAddress: true,
			createdAt: true,
			lastActive: true,
			expiresAt: true
		},
		orderBy: { lastActive: 'desc' }
	});
}

// 🔐 SESSION CLEANUP (för cron-jobb senare)
/**
 * Rensar expired sessioner från databasen
 *
 * Använd: I ett cron-jobb (t.ex. varje natt)
 * OBS: validateSession() rensar redan enskilda sessioner
 * Detta är en bulk-cleanup
 */
export async function cleanupExpiredSessions() {
	const result = await prisma.session.deleteMany({
		where: {
			expiresAt: {
				lt: new Date()
			}
		}
	});

	return result.count;
}
