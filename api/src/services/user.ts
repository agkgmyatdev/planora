import { Prisma } from "../generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { hashPassword, verifyPassword } from "../lib/password.js";
import { createHttpError } from "../lib/httpError.js";
import { issueTokens } from "./session.js";
import type { RegisterInput, LoginInput } from "../config/auth.js";

// The user fields that are safe to send back to the client
type PublicUser = {
	id: string;
	name: string;
	email: string;
};

// Prisma uses code P2002 when a unique column (like email) already exists
function isUniqueConstraintError(error: unknown): boolean {
	if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return false;
	return error.code === "P2002";
}

export async function createUser(input: RegisterInput, password: string): Promise<PublicUser> {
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

export function findUserByEmail(email: string) {
	return prisma.user.findUnique({
		where: { email },
		select: { id: true, name: true, email: true, password: true },
	});
}

export const INVALID_CREDENTIALS_MESSAGE = "Invalid email or password";
// Throwaway hash so unknown emails take as long to check as real ones
export const DUMMY_PASSWORD_HASH = await hashPassword("not-a-real-password");
