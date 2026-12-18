import { inject, injectable } from "tsyringe";
import type { IUserRepository } from "../../../repositories/Iuser.repository.ts";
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
      throw new AppError(401, "Invalid email or password");
    }

    if (user.role !== "admin") {
      throw new AppError(403, "Admin access required");
    }

    if (!user.isActive) {
      throw new AppError(403, "This account is inactive");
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
