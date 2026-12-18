import type { Request, Response } from "express";
import { inject, injectable } from "tsyringe";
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

@injectable()
export class AuthController {
  constructor(
    @inject("ILoginUseCase")
    private readonly loginUseCase: ILoginUseCase,
    @inject("ISigninUseCase")
    private readonly signinUseCase: ISigninUseCase,
    @inject("IRefreshUseCase")
    private readonly refreshUseCase: IRefreshUseCase,
  ) {}

  login = async (request: Request, response: Response): Promise<void> => {
    const result = await this.loginUseCase.execute(request.body as LoginInputDTO);

    response.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  };

  signup = async (request: Request, response: Response): Promise<void> => {
    const result = await this.signinUseCase.execute(request.body as SigninInputDTO);

    response.status(201).json({
      success: true,
      message: "Signup successful",
      data: result,
    });
  };

  refresh = async (request: Request, response: Response): Promise<void> => {
    const result = await this.refreshUseCase.execute(
      request.body as RefreshInputDTO,
    );

    response.status(200).json({
      success: true,
      message: "Token refreshed",
      data: result,
    });
  };
}
