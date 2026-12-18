import type { Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import type {
  AdminLoginInputDTO,
  IAdminLoginUseCase,
} from "../../application/use-cases/auth/admin-login/Iadmin-login.use-case.ts";
import type {
  ILoginUseCase,
  LoginInputDTO,
} from "../../application/use-cases/auth/login/Ilogin.use-case.ts";
import type {
  IRefreshUseCase,
  RefreshInputDTO,
} from "../../application/use-cases/auth/refresh/Irefresh.use-case.ts";
import type {
  ISigninUseCase,
  SigninInputDTO,
} from "../../application/use-cases/auth/signin/Isignin.use-case.ts";
import { HttpStatus } from "../../constants/http-status.ts";
import { MESSAGES } from "../../constants/messages.ts";

@injectable()
export class AuthController {
  constructor(
    @inject("ILoginUseCase")
    private readonly loginUseCase: ILoginUseCase,
    @inject("IAdminLoginUseCase")
    private readonly adminLoginUseCase: IAdminLoginUseCase,
    @inject("ISigninUseCase")
    private readonly signinUseCase: ISigninUseCase,
    @inject("IRefreshUseCase")
    private readonly refreshUseCase: IRefreshUseCase,
  ) {}

  login = async (request: Request, response: Response): Promise<void> => {
    const result = await this.loginUseCase.execute(request.body as LoginInputDTO);

    response.status(HttpStatus.OK).json({
      success: true,
      message: MESSAGES.AUTH.LOGIN_SUCCESS,
      data: result,
    });
  };

  adminLogin = async (request: Request, response: Response): Promise<void> => {
    const result = await this.adminLoginUseCase.execute(
      request.body as AdminLoginInputDTO,
    );

    response.status(HttpStatus.OK).json({
      success: true,
      message: MESSAGES.AUTH.ADMIN_LOGIN_SUCCESS,
      data: result,
    });
  };

  signup = async (request: Request, response: Response): Promise<void> => {
    const result = await this.signinUseCase.execute(request.body as SigninInputDTO);

    response.status(HttpStatus.CREATED).json({
      success: true,
      message: MESSAGES.AUTH.SIGNUP_SUCCESS,
      data: result,
    });
  };

  refresh = async (request: Request, response: Response): Promise<void> => {
    const result = await this.refreshUseCase.execute(
      request.body as RefreshInputDTO,
    );

    response.status(HttpStatus.OK).json({
      success: true,
      message: MESSAGES.AUTH.TOKEN_REFRESHED,
      data: result,
    });
  };

  me = (request: Request, response: Response): void => {
    response.status(HttpStatus.OK).json({
      success: true,
      message: MESSAGES.AUTH.AUTHENTICATED_USER,
      data: { user: request.user },
    });
  };
}
