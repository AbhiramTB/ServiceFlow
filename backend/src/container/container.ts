import "reflect-metadata";
import { container } from "tsyringe";
import { AdminLoginUseCase } from "../application/use-cases/auth/admin-login/admin-login.use-case.ts";
import { LoginUseCase } from "../application/use-cases/auth/login/login.use-case.ts";
import { RefreshUseCase } from "../application/use-cases/auth/refresh/refresh.use-case.ts";
import { SigninUseCase } from "../application/use-cases/auth/signin/signin.use-case.ts";
import { CreateServiceRequestUseCase } from "../application/use-cases/service-requests/create-service-request/create-service-request.use-case.ts";
import { GetServiceRequestStatsUseCase } from "../application/use-cases/service-requests/get-service-request-stats/get-service-request-stats.use-case.ts";
import { ListEmployeesUseCase } from "../application/use-cases/service-requests/list-employees/list-employees.use-case.ts";
import { ListServiceRequestsUseCase } from "../application/use-cases/service-requests/list-service-requests/list-service-requests.use-case.ts";
import { UpdateServiceRequestStatusUseCase } from "../application/use-cases/service-requests/update-service-request-status/update-service-request-status.use-case.ts";
import { ServiceRequestRepository } from "../infrastructure/repositories/service-request.repository.ts";
import { UserRepository } from "../infrastructure/repositories/user.repository.ts";
import { PasswordService } from "../services/password/password.service.ts";
import { TokenService } from "../services/token/token.service.ts";

container.registerSingleton("IUserRepository", UserRepository);
container.registerSingleton(
  "IServiceRequestRepository",
  ServiceRequestRepository,
);
container.registerSingleton("IPasswordService", PasswordService);
container.registerSingleton("ITokenService", TokenService);
container.register("ILoginUseCase", { useClass: LoginUseCase });
container.register("IAdminLoginUseCase", { useClass: AdminLoginUseCase });
container.register("ISigninUseCase", { useClass: SigninUseCase });
container.register("IRefreshUseCase", { useClass: RefreshUseCase });
container.register("ICreateServiceRequestUseCase", {
  useClass: CreateServiceRequestUseCase,
});
container.register("IGetServiceRequestStatsUseCase", {
  useClass: GetServiceRequestStatsUseCase,
});
container.register("IListServiceRequestsUseCase", {
  useClass: ListServiceRequestsUseCase,
});
container.register("IUpdateServiceRequestStatusUseCase", {
  useClass: UpdateServiceRequestStatusUseCase,
});
container.register("IListEmployeesUseCase", {
  useClass: ListEmployeesUseCase,
});

export { container };
