import type {
  AuthenticatedUser,
  CreateUserInput,
  UserEntity,
} from "../entities/user.entity.ts";

export interface IUserRepository {
  findByEmail(email: string): Promise<UserEntity | null>;
  findById(id: string): Promise<UserEntity | null>;
  findEmployees(): Promise<AuthenticatedUser[]>;
  create(input: CreateUserInput): Promise<UserEntity>;
}
