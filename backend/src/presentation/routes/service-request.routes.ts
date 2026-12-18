import { Router } from "express";
import { container } from "../../container/container.ts";
import { ServiceRequestController } from "../controllers/service-request.controller.ts";
import { authenticate, authorizeRoles } from "../middlewares/auth.middleware.ts";
import {
  validateBody,
  validateParams,
  validateQuery,
} from "../middlewares/validate.middleware.ts";
import {
  createServiceRequestSchema,
  listServiceRequestsQuerySchema,
  serviceRequestIdParamsSchema,
  updateServiceRequestStatusSchema,
} from "../validators/service-request.validator.ts";

export const serviceRequestRouter = Router();
const serviceRequestController = container.resolve(ServiceRequestController);

serviceRequestRouter.use(authenticate);

serviceRequestRouter.get(
  "/",
  authorizeRoles("admin", "employee"),
  validateQuery(listServiceRequestsQuerySchema),
  serviceRequestController.list,
);
serviceRequestRouter.get(
  "/stats",
  authorizeRoles("admin", "employee"),
  serviceRequestController.stats,
);
serviceRequestRouter.patch(
  "/:id/status",
  authorizeRoles("admin", "employee"),
  validateParams(serviceRequestIdParamsSchema),
  validateBody(updateServiceRequestStatusSchema),
  serviceRequestController.updateStatus,
);
serviceRequestRouter.get(
  "/employees",
  authorizeRoles("admin"),
  serviceRequestController.listEmployees,
);
serviceRequestRouter.post(
  "/",
  authorizeRoles("admin"),
  validateBody(createServiceRequestSchema),
  serviceRequestController.create,
);
