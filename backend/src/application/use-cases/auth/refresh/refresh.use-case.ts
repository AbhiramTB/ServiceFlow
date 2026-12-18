import { inject, injectable } from "tsyringe";
import type { IUserRepository } from "../../../repositories/Iuser.repository.ts";
import type { ITokenService } from "../../../../services/token/Itoken.interface.ts";
import { AppError } from "../../../../utils/app-error.ts";
import type {
  IRefreshUseCase,
  RefreshInputDTO,
  RefreshOutputDTO,
} from "./Irefresh.use-case.ts";

@injectable()
export class RefreshUseCase implements IRefreshUseCase {
  constructor(
    @inject("IUserRepository")
    private readonly userRepository: IUserRepository,
    @inject("ITokenService")
    private readonly tokenService: ITokenService,
  ) {}

  async execute(input: RefreshInputDTO): Promise<RefreshOutputDTO> {
    const payload = this.tokenService.verifyRefreshToken(input.refreshToken);
    const user = await this.userRepository.findById(payload.userId);

    if (!user) {
      throw new AppError(401, "Invalid or expired refresh token");
    }

    if (!user.isActive) {
      throw new AppError(403, "This account is inactive");
    }

    return this.tokenService.generateTokenPair({
      userId: user.id,
      role: user.role,
    });
  }
}
