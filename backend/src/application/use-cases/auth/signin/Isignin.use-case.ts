import type { AuthenticatedUser } from "../../../entities/user.entity.ts";

export interface SigninInputDTO {
  name: string;
  email: string;
  password: string;
}

export interface SigninOutputDTO {
  accessToken: string;
  refreshToken: string;
  user: AuthenticatedUser;
}

export interface ISigninUseCase {
  execute(input: SigninInputDTO): Promise<SigninOutputDTO>;
}
