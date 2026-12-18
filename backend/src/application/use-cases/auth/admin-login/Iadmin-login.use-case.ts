import type { AuthenticatedUser } from "../../../entities/user.entity.ts";

export interface AdminLoginInputDTO {
  email: string;
  password: string;
}

export interface AdminLoginOutputDTO {
  accessToken: string;
  refreshToken: string;
  user: AuthenticatedUser;
}

export interface IAdminLoginUseCase {
  execute(input: AdminLoginInputDTO): Promise<AdminLoginOutputDTO>;
}
