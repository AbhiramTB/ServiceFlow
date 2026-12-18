import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { ZodType } from "zod";
import { HttpStatus } from "../../constants/http-status.ts";
import { MESSAGES } from "../../constants/messages.ts";
import { AppError } from "../../utils/app-error.ts";

type ValidationTarget = "body" | "query" | "params";

function createValidator(
  target: ValidationTarget,
  schema: ZodType,
): RequestHandler {
  return (request: Request, response: Response, next: NextFunction) => {
    const result = schema.safeParse(request[target]);

    if (!result.success) {
      next(
        new AppError(
          HttpStatus.BAD_REQUEST,
          MESSAGES.COMMON.VALIDATION_FAILED,
          result.error.flatten().fieldErrors,
        ),
      );
      return;
    }

    if (target === "body") {
      request.body = result.data;
    } else if (target === "query") {
      response.locals.validatedQuery = result.data;
    } else {
      response.locals.validatedParams = result.data;
    }

    next();
  };
}

export function validateBody(schema: ZodType): RequestHandler {
  return createValidator("body", schema);
}

export function validateQuery(schema: ZodType): RequestHandler {
  return createValidator("query", schema);
}

export function validateParams(schema: ZodType): RequestHandler {
  return createValidator("params", schema);
}
