import { inject, injectable } from "tsyringe";
import type { IUserRepository } from "../../../repositories/Iuser.repository.ts";
import { HttpStatus } from "../../../../constants/http-status.ts";
import { MESSAGES } from "../../../../constants/messages.ts";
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
      throw new AppError(
        HttpStatus.UNAUTHORIZED,
        MESSAGES.AUTH.INVALID_REFRESH_TOKEN,
      );
    }

    if (!user.isActive) {
      throw new AppError(
        HttpStatus.FORBIDDEN,
        MESSAGES.AUTH.ACCOUNT_INACTIVE,
      );
    }

    return this.tokenService.generateTokenPair({
      userId: user.id,
      role: user.role,
    });
  }
}
