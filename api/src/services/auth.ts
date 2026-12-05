import { Prisma } from "../generated/prisma/client.js";
import { createHttpError } from "../lib/httpError.js";
import { hashPassword, verifyPassword } from "../lib/password.js";
import { prisma } from "../lib/prisma.js";
import {
	generateRefreshToken,
	hashToken,
	refreshTokenExpiry,
	signAccessToken,
} from "../lib/tokens.js";
import type { RegisterInput, LoginInput } from "../config/auth.js";

const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";
// Throwaway hash so unknown emails take as long to check as real ones
const DUMMY_PASSWORD_HASH = await hashPassword("not-a-real-password");

// Prisma uses code P2002 when a unique column (like email) already exists
function isUniqueConstraintError(error: unknown): boolean {
	if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return false;
	return error.code === "P2002";
}

// The user fields that are safe to send back to the client
type PublicUser = {
	id: string;
	name: string;
	email: string;
};

async function createUser(input: RegisterInput, password: string): Promise<PublicUser> {
	try {
		return await prisma.user.create({
			data: { name: input.name, email: input.email, password },
			select: { id: true, email: true, name: true },
		});
	} catch (error) {
		if (isUniqueConstraintError(error)) {
			throw createHttpError(409, "Email already in use");
		}
		throw error;
	}
}

// Creates both tokens and stores only the hash of the refresh token
export async function issueTokens(userId: string) {
	const refreshToken = generateRefreshToken();

	await prisma.refreshToken.create({
		data: { token: hashToken(refreshToken), userId, expiresAt: refreshTokenExpiry() },
	});
	const accessToken = signAccessToken(userId);

	return { accessToken, refreshToken };
}

export async function registerUser(input: RegisterInput) {
	const password = await hashPassword(input.password);
	const user = await createUser(input, password);
	const tokens = await issueTokens(user.id);

	return {
		user,
		accessToken: tokens.accessToken,
		refreshToken: tokens.refreshToken,
	};
}

function findUserByEmail(email: string) {
	return prisma.user.findUnique({
		where: { email },
		select: { id: true, name: true, email: true, password: true },
	});
}

export async function loginUser(input: LoginInput) {
	const user = await findUserByEmail(input.email);

	// Always run bcrypt, even when the email is unknown
	const hashToCheck = user ? user.password : DUMMY_PASSWORD_HASH;
	const passwordMatches = await verifyPassword(input.password, hashToCheck);

	if (!user || !passwordMatches) {
		throw createHttpError(401, INVALID_CREDENTIALS_MESSAGE);
	}
	const tokens = await issueTokens(user.id);

	return {
		user: { id: user.id, name: user.name, email: user.email },
		accessToken: tokens.accessToken,
		refreshToken: tokens.refreshToken,
	};
}
