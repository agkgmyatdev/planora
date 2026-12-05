import type { Response, Request } from "express";
import { setRefreshCookie } from "../lib/cookies.js";
import { registerUser, loginUser } from "../services/auth.js";

export async function register(req: Request, res: Response): Promise<void> {
	// The body was already checked and cleaned by validateBody
	const register = await registerUser(req.body);

	setRefreshCookie(res, register.refreshToken);

	res.status(201).json({
		user: register.user,
		accessToken: register.accessToken,
	});
}

export async function login(req: Request, res: Response): Promise<void> {
	const login = await loginUser(req.body);

	setRefreshCookie(res, login.refreshToken);

	res.status(200).json({
		user: login.user,
		accessToken: login.accessToken,
	});
}
