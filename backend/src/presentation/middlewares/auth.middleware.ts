import type { NextFunction, Request, RequestHandler, Response } from "express";
import type {
  AuthenticatedUser,
  UserRole,
} from "../../application/entities/user.entity.ts";
import type { IUserRepository } from "../../application/repositories/Iuser.repository.ts";
import { container } from "../../container/container.ts";
import type { ITokenService } from "../../services/token/Itoken.interface.ts";
import { AppError } from "../../utils/app-error.ts";

declare module "express-serve-static-core" {
  interface Request {
    user?: AuthenticatedUser;
  }
}

export const authenticate: RequestHandler = async (
  request: Request,
  _response: Response,
  next: NextFunction,
): Promise<void> => {
  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    next(new AppError(401, "Authentication required"));
    return;
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    next(new AppError(401, "Authentication required"));
    return;
  }

  try {
    const tokenService = container.resolve<ITokenService>("ITokenService");
    const userRepository = container.resolve<IUserRepository>("IUserRepository");

    const payload = tokenService.verifyAccessToken(token);
    const user = await userRepository.findById(payload.userId);

    if (!user) {
      next(new AppError(401, "Invalid or expired access token"));
      return;
    }

    if (!user.isActive) {
      next(new AppError(403, "This account is inactive"));
      return;
    }

    request.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    next();
  } catch (error) {
    next(error);
  }
};

export function authorizeRoles(...allowedRoles: UserRole[]): RequestHandler {
  return (request: Request, _response: Response, next: NextFunction) => {
    if (!request.user) {
      next(new AppError(401, "Authentication required"));
      return;
    }

    if (!allowedRoles.includes(request.user.role)) {
      next(new AppError(403, "Forbidden: insufficient permissions"));
      return;
    }

    next();
  };
}
