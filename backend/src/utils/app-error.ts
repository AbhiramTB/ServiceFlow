import type { HttpStatus } from "../constants/http-status.ts";

export class AppError extends Error {
  public readonly statusCode: HttpStatus;
  public readonly details?: unknown;

  constructor(
    statusCode: HttpStatus,
    message: string,
    details?: unknown,
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details;
  }
}
