import type { Response, Request, NextFunction } from "express";
import { z } from "zod";

// Validates req.body against a Zod schema
export function validateBody(schema: z.ZodType) {
	return (req: Request, res: Response, next: NextFunction): void => {
		const result = schema.safeParse(req.body);

		if (!result.success) {
			const { formErrors, fieldErrors } = z.flattenError(result.error);

			res.status(400).json({
				message: "Validation failed",
				formErrors,
				errors: fieldErrors,
			});
			return;
		}
		req.body = result.data; // Replace body with the parsed (trimmed, lowercased) data
		next();
	};
}

// Checks req.params (like :id) against a Zod schema
export function validateParams(schema: z.ZodType) {
	return (req: Request, res: Response, next: NextFunction): void => {
		const result = schema.safeParse(req.params);

		if (!result.success) {
			res.status(400).json({ message: "Invalid URL parameter" });
			return;
		}
		next();
	};
}
