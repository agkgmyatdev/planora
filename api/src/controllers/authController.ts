import type { Response, Request } from "express";
import { REFRESH_COOKIE_NAME, setRefreshCookie } from "../lib/cookies.js";
import { registerUser } from "../services/register.js";
import { loginUser } from "../services/login.js";
import { refreshSession } from "../services/refresh.js";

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

export async function refresh(req: Request, res: Response): Promise<void> {
	const cookieValue = req.cookies[REFRESH_COOKIE_NAME];
	const refreshToken = typeof cookieValue === "string" ? cookieValue : "";

	const result = await refreshSession(refreshToken);

	setRefreshCookie(res, result.refreshToken);

	res.status(200).json({ accessToken: result.accessToken });
}
