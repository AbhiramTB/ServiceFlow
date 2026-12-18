import jwt, { type JwtPayload, type SignOptions } from "jsonwebtoken";
import { injectable } from "tsyringe";
import { USER_ROLES, type UserRole } from "../../application/entities/user.entity.ts";
import { env } from "../../config/env.ts";
import { HttpStatus } from "../../constants/http-status.ts";
import { MESSAGES } from "../../constants/messages.ts";
import { AppError } from "../../utils/app-error.ts";
import type {
  AuthTokens,
  ITokenService,
  TokenPayload,
} from "./Itoken.interface.ts";

type TokenType = "access" | "refresh";

@injectable()
export class TokenService implements ITokenService {
  private get refreshSecret(): string {
    return env.JWT_REFRESH_SECRET ?? env.JWT_SECRET;
  }

  private signToken(
    payload: TokenPayload,
    type: TokenType,
    secret: string,
    expiresIn: string,
  ): string {
    return jwt.sign({ role: payload.role, type }, secret, {
      subject: payload.userId,
      expiresIn: expiresIn as SignOptions["expiresIn"],
    });
  }

  private verifyToken(
    token: string,
    expectedType: TokenType,
    secret: string,
  ): TokenPayload {
    try {
      const payload = jwt.verify(token, secret) as JwtPayload;

      if (
        payload.type !== expectedType ||
        typeof payload.sub !== "string" ||
        !USER_ROLES.includes(payload.role as UserRole)
      ) {
        throw new Error("Invalid token payload");
      }

      return {
        userId: payload.sub,
        role: payload.role as UserRole,
      };
    } catch {
      throw new AppError(
        HttpStatus.UNAUTHORIZED,
        expectedType === "access"
          ? MESSAGES.AUTH.INVALID_ACCESS_TOKEN
          : MESSAGES.AUTH.INVALID_REFRESH_TOKEN,
      );
    }
  }

  generateAccessToken(payload: TokenPayload): string {
    return this.signToken(payload, "access", env.JWT_SECRET, env.JWT_EXPIRES_IN);
  }

  generateRefreshToken(payload: TokenPayload): string {
    return this.signToken(
      payload,
      "refresh",
      this.refreshSecret,
      env.JWT_REFRESH_EXPIRES_IN,
    );
  }

  generateTokenPair(payload: TokenPayload): AuthTokens {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
    };
  }

  verifyAccessToken(token: string): TokenPayload {
    return this.verifyToken(token, "access", env.JWT_SECRET);
  }

  verifyRefreshToken(token: string): TokenPayload {
    return this.verifyToken(token, "refresh", this.refreshSecret);
  }
}
