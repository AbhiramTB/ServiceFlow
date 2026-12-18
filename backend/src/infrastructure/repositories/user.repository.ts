import type { HydratedDocument } from "mongoose";
import { injectable } from "tsyringe";
import type {
  AuthenticatedUser,
  CreateUserInput,
  UserEntity,
} from "../../application/entities/user.entity.ts";
import type { IUserRepository } from "../../application/repositories/Iuser.repository.ts";
import { HttpStatus } from "../../constants/http-status.ts";
import { MESSAGES } from "../../constants/messages.ts";
import { AppError } from "../../utils/app-error.ts";
import { UserModel, type User } from "../models/user.model.ts";

@injectable()
export class UserRepository implements IUserRepository {
  private toEntity(user: HydratedDocument<User>): UserEntity {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      passwordHash: user.passwordHash,
      isActive: user.isActive,
    };
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await UserModel.findOne({ email }).select("+passwordHash");
    return user ? this.toEntity(user) : null;
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await UserModel.findById(id).select("+passwordHash");
    return user ? this.toEntity(user) : null;
  }

  async findEmployees(): Promise<AuthenticatedUser[]> {
    const employees = await UserModel.find({
      role: "employee",
      isActive: true,
    }).sort({ name: 1 });

    return employees.map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    }));
  }

  async create(input: CreateUserInput): Promise<UserEntity> {
    try {
      const user = await UserModel.create({
        name: input.name,
        email: input.email,
        passwordHash: input.passwordHash,
        role: input.role,
      });

      return this.toEntity(user);
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        throw new AppError(
          HttpStatus.CONFLICT,
          MESSAGES.AUTH.EMAIL_ALREADY_REGISTERED,
        );
      }

      throw error;
    }
  }
}
