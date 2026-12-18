import type { AuthenticatedUser } from "../../../entities/user.entity.ts";

export interface LoginInputDTO {
  email: string;
  password: string;
}

export interface LoginOutputDTO {
  accessToken: string;
  refreshToken: string;
  user: AuthenticatedUser;
}

export interface ILoginUseCase {
  execute(input: LoginInputDTO): Promise<LoginOutputDTO>;
}
