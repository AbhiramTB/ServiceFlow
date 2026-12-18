import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { HttpStatus } from "../../constants/http-status.ts";
import { MESSAGES } from "../../constants/messages.ts";
import { AppError } from "../../utils/app-error.ts";

export const errorMiddleware: ErrorRequestHandler = (
  error,
  _request,
  response,
  _next,
) => {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      success: false,
      message: error.message,
      ...(error.details ? { errors: error.details } : {}),
    });
    return;
  }

  if (error instanceof ZodError) {
    response.status(HttpStatus.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.COMMON.VALIDATION_FAILED,
      errors: error.flatten().fieldErrors,
    });
    return;
  }

  console.error(error);
  response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
    success: false,
    message: MESSAGES.COMMON.INTERNAL_SERVER_ERROR,
  });
};
