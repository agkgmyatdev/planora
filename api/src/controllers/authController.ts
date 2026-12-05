import type { Response, Request } from "express";
import { setRefreshCookie } from "../lib/cookies.js";
import { registerUser } from "../services/auth.js";

export async function register(req: Request, res: Response): Promise<void> {
	// The body was already checked and cleaned by validateBody
	const result = await registerUser(req.body);

	setRefreshCookie(res, result.refreshToken);

	res.status(201).json({
		user: result.user,
		accessToken: result.accessToken,
	});
}
