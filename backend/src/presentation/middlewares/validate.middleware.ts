import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodType } from "zod";
import { AppError } from "../../utils/app-error.ts";

export function validateBody(schema: ZodType): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction) => {
    const result = schema.safeParse(request.body);

    if (!result.success) {
      next(new AppError(400, "Validation failed", result.error.flatten().fieldErrors));
      return;
    }

    request.body = result.data;
    next();
  };
}
