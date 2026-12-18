import type { UserRole } from "../../application/entities/user.entity.ts";

export type TokenPayload = {
  userId: string;
  role: UserRole;
};

export type AccessTokenPayload = TokenPayload;
export type RefreshTokenPayload = TokenPayload;

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export interface ITokenService {
  generateAccessToken(payload: TokenPayload): string;
  generateRefreshToken(payload: TokenPayload): string;
  generateTokenPair(payload: TokenPayload): AuthTokens;
  verifyAccessToken(token: string): TokenPayload;
  verifyRefreshToken(token: string): TokenPayload;
}
