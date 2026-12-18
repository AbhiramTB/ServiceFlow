import "reflect-metadata";
import { container } from "tsyringe";
import { AdminLoginUseCase } from "../application/use-cases/auth/admin-login/admin-login.use-case.ts";
import { LoginUseCase } from "../application/use-cases/auth/login/login.use-case.ts";
import { RefreshUseCase } from "../application/use-cases/auth/refresh/refresh.use-case.ts";
import { SigninUseCase } from "../application/use-cases/auth/signin/signin.use-case.ts";
import { UserRepository } from "../infrastructure/repositories/user.repository.ts";
import { PasswordService } from "../services/password/password.service.ts";
import { TokenService } from "../services/token/token.service.ts";

container.registerSingleton("IUserRepository", UserRepository);
container.registerSingleton("IPasswordService", PasswordService);
container.registerSingleton("ITokenService", TokenService);
container.register("ILoginUseCase", { useClass: LoginUseCase });
container.register("IAdminLoginUseCase", { useClass: AdminLoginUseCase });
container.register("ISigninUseCase", { useClass: SigninUseCase });
container.register("IRefreshUseCase", { useClass: RefreshUseCase });

export { container };
