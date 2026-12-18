import { z } from "zod";
import { MESSAGES } from "../../constants/messages.ts";

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email(MESSAGES.VALIDATION.INVALID_EMAIL);

const passwordSchema = z
  .string()
  .min(8, MESSAGES.VALIDATION.PASSWORD_MIN)
  .max(128, MESSAGES.VALIDATION.PASSWORD_MAX);

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, MESSAGES.VALIDATION.NAME_MIN)
    .max(60, MESSAGES.VALIDATION.NAME_MAX),
  email: emailSchema,
  password: passwordSchema,
});

export const refreshSchema = z.object({
  refreshToken: z.string().trim().min(1, MESSAGES.VALIDATION.REFRESH_TOKEN_REQUIRED),
});
