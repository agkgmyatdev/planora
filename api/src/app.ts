import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import type { Request, Response, NextFunction } from "express";

export const app = express();

if (env.NODE_ENV === "production") app.set("trust proxy", 1);

app.use(helmet()); // Set secure HTTP headers
app.use(cors({ origin: env.CLIENT_URL, credentials: true })); // Enable CORS for client URL

const rateLimiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
	standardHeaders: "draft-8", // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
	ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
});
app.use(rateLimiter);

app.get("/api/health", (req, res) => {
	res.status(200).json({ message: "Planora API is running..." });
});

app.use((req, res) => {
	res.status(404).json({ message: "Route not found" });
});

app.use((error: unknown, req: Request, res: Response, next: NextFunction) => {
	console.error(error);
	res.status(500).json({ message: "Internal server error" });
});
