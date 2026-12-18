import { inject, injectable } from "tsyringe";
import type { IUserRepository } from "../../../repositories/Iuser.repository.ts";
import { HttpStatus } from "../../../../constants/http-status.ts";
import { MESSAGES } from "../../../../constants/messages.ts";
import type { IPasswordService } from "../../../../services/password/Ipassword.interface.ts";
import type { ITokenService } from "../../../../services/token/Itoken.interface.ts";
import { AppError } from "../../../../utils/app-error.ts";
import type {
  AdminLoginInputDTO,
  AdminLoginOutputDTO,
  IAdminLoginUseCase,
} from "./Iadmin-login.use-case.ts";

@injectable()
export class AdminLoginUseCase implements IAdminLoginUseCase {
  constructor(
    @inject("IUserRepository")
    private readonly userRepository: IUserRepository,
    @inject("IPasswordService")
    private readonly passwordService: IPasswordService,
    @inject("ITokenService")
    private readonly tokenService: ITokenService,
  ) {}

  async execute(input: AdminLoginInputDTO): Promise<AdminLoginOutputDTO> {
    const user = await this.userRepository.findByEmail(input.email);

    if (
      !user ||
      !(await this.passwordService.compare(input.password, user.passwordHash))
    ) {
      throw new AppError(
        HttpStatus.UNAUTHORIZED,
        MESSAGES.AUTH.INVALID_CREDENTIALS,
      );
    }

    if (user.role !== "admin") {
      throw new AppError(
        HttpStatus.FORBIDDEN,
        MESSAGES.AUTH.ADMIN_ACCESS_REQUIRED,
      );
    }

    if (!user.isActive) {
      throw new AppError(
        HttpStatus.FORBIDDEN,
        MESSAGES.AUTH.ACCOUNT_INACTIVE,
      );
    }

    const tokens = this.tokenService.generateTokenPair({
      userId: user.id,
      role: user.role,
    });

    return {
      ...tokens,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    };
  }
}
