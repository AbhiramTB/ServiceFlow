import { z } from "zod";
import { SERVICE_REQUEST_STATUSES } from "../../application/entities/service-request.entity.ts";

export const createServiceRequestSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must contain at least 3 characters")
    .max(120, "Title must contain at most 120 characters"),
  description: z
    .string()
    .trim()
    .min(5, "Description must contain at least 5 characters")
    .max(2000, "Description must contain at most 2000 characters"),
  status: z.enum(SERVICE_REQUEST_STATUSES).optional(),
  assignedTo: z
    .string()
    .trim()
    .regex(/^[a-f\d]{24}$/i, "Select a valid employee"),
});

export const listServiceRequestsQuerySchema = z.object({
  status: z
    .union([z.literal(""), z.enum(SERVICE_REQUEST_STATUSES)])
    .optional()
    .transform((value) => (value ? value : undefined)),
  search: z
    .string()
    .trim()
    .max(100, "Search query is too long")
    .optional()
    .transform((value) => (value ? value : undefined)),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(6),
});

export const serviceRequestIdParamsSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[a-f\d]{24}$/i, "Invalid service request ID"),
});

export const updateServiceRequestStatusSchema = z.object({
  status: z.enum(SERVICE_REQUEST_STATUSES),
});
