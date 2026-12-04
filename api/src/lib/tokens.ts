import { createHash, randomBytes } from "node:crypto";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env.js";

const JWT_ALGORITHM = "HS256";

export function signAccessToken(userId: string): string {
	return jwt.sign({}, env.JWT_SECRET, {
		subject: userId,
		algorithm: JWT_ALGORITHM,
		expiresIn: env.JWT_EXPIRES_IN_SECONDS,
	});
}

export function verifyAccessToken(token: string): string | null {
	let payload: string | jwt.JwtPayload;

	try {
		payload = jwt.verify(token, env.JWT_SECRET, { algorithms: [JWT_ALGORITHM] });
	} catch {
		return null; // Invalid signature or expired token
	}
	if (typeof payload === "string") return null; // jwt.verify can also return a plain string

	return payload.sub ?? null; // The user id lives in the standard "sub" claim
}
