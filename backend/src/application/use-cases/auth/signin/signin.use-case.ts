import { inject, injectable } from "tsyringe";
import type { IUserRepository } from "../../../repositories/Iuser.repository.ts";
import { HttpStatus } from "../../../../constants/http-status.ts";
import { MESSAGES } from "../../../../constants/messages.ts";
import type { IPasswordService } from "../../../../services/password/Ipassword.interface.ts";
import type { ITokenService } from "../../../../services/token/Itoken.interface.ts";
import { AppError } from "../../../../utils/app-error.ts";
import type {
  ISigninUseCase,
  SigninInputDTO,
  SigninOutputDTO,
} from "./Isignin.use-case.ts";

@injectable()
export class SigninUseCase implements ISigninUseCase {
  constructor(
    @inject("IUserRepository")
    private readonly userRepository: IUserRepository,
    @inject("IPasswordService")
    private readonly passwordService: IPasswordService,
    @inject("ITokenService")
    private readonly tokenService: ITokenService,
  ) {}

  async execute(input: SigninInputDTO): Promise<SigninOutputDTO> {
    const existingUser = await this.userRepository.findByEmail(input.email);

    if (existingUser) {
      throw new AppError(
        HttpStatus.CONFLICT,
        MESSAGES.AUTH.EMAIL_ALREADY_REGISTERED,
      );
    }

    const passwordHash = await this.passwordService.hash(input.password);

    const user = await this.userRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: "employee",
    });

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
