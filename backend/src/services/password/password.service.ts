import bcrypt from "bcryptjs";
import { injectable } from "tsyringe";
import type { IPasswordService } from "./Ipassword.interface.ts";

@injectable()
export class PasswordService implements IPasswordService {
  hash(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  compare(password: string, passwordHash: string): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
  }
}
