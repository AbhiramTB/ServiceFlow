import { z } from "zod";
import { SERVICE_REQUEST_STATUSES } from "../../application/entities/service-request.entity.ts";
import { MESSAGES } from "../../constants/messages.ts";

export const createServiceRequestSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, MESSAGES.VALIDATION.TITLE_MIN)
    .max(120, MESSAGES.VALIDATION.TITLE_MAX),
  description: z
    .string()
    .trim()
    .min(5, MESSAGES.VALIDATION.DESCRIPTION_MIN)
    .max(2000, MESSAGES.VALIDATION.DESCRIPTION_MAX),
  status: z.enum(SERVICE_REQUEST_STATUSES).optional(),
  assignedTo: z
    .string()
    .trim()
    .regex(/^[a-f\d]{24}$/i, MESSAGES.VALIDATION.INVALID_EMPLOYEE),
});

export const listServiceRequestsQuerySchema = z.object({
  status: z
    .union([z.literal(""), z.enum(SERVICE_REQUEST_STATUSES)])
    .optional()
    .transform((value) => (value ? value : undefined)),
  search: z
    .string()
    .trim()
    .max(100, MESSAGES.VALIDATION.SEARCH_MAX)
    .optional()
    .transform((value) => (value ? value : undefined)),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(6),
});

export const serviceRequestIdParamsSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[a-f\d]{24}$/i, MESSAGES.VALIDATION.INVALID_SERVICE_REQUEST_ID),
});

export const updateServiceRequestStatusSchema = z.object({
  status: z.enum(SERVICE_REQUEST_STATUSES),
});
