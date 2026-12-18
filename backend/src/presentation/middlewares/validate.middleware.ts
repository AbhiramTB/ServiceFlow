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

export function validateQuery(schema: ZodType): RequestHandler {
  return (request: Request, response: Response, next: NextFunction) => {
    const result = schema.safeParse(request.query);

    if (!result.success) {
      next(new AppError(400, "Validation failed", result.error.flatten().fieldErrors));
      return;
    }

    response.locals.validatedQuery = result.data;
    next();
  };
}

export function validateParams(schema: ZodType): RequestHandler {
  return (request: Request, response: Response, next: NextFunction) => {
    const result = schema.safeParse(request.params);

    if (!result.success) {
      next(new AppError(400, "Validation failed", result.error.flatten().fieldErrors));
      return;
    }

    response.locals.validatedParams = result.data;
    next();
  };
}
