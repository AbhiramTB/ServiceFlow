import { Router } from "express";
import { container } from "../../container/container.ts";
import { AuthController } from "../controllers/auth.controller.ts";
import { authenticate } from "../middlewares/auth.middleware.ts";
import { validateBody } from "../middlewares/validate.middleware.ts";
import {
  loginSchema,
  refreshSchema,
  signupSchema,
} from "../validators/auth.validator.ts";

export const authRouter = Router();
const authController = container.resolve(AuthController);

authRouter.post("/login", validateBody(loginSchema), authController.login);
authRouter.post("/admin/login", validateBody(loginSchema), authController.adminLogin);
authRouter.post("/signup", validateBody(signupSchema), authController.signup);
authRouter.post("/refresh", validateBody(refreshSchema), authController.refresh);
authRouter.get("/me", authenticate, authController.me);
