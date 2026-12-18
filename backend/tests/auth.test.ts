import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type {
  CreateUserInput,
  UserEntity,
} from "../src/application/entities/user.entity.ts";
import type { IUserRepository } from "../src/application/repositories/Iuser.repository.ts";
import { AdminLoginUseCase } from "../src/application/use-cases/auth/admin-login/admin-login.use-case.ts";
import { LoginUseCase } from "../src/application/use-cases/auth/login/login.use-case.ts";
import { RefreshUseCase } from "../src/application/use-cases/auth/refresh/refresh.use-case.ts";
import { SigninUseCase } from "../src/application/use-cases/auth/signin/signin.use-case.ts";
import { HttpStatus } from "../src/constants/http-status.ts";
import {
  loginSchema,
  signupSchema,
} from "../src/presentation/validators/auth.validator.ts";
import type { IPasswordService } from "../src/services/password/Ipassword.interface.ts";
import { TokenService } from "../src/services/token/token.service.ts";
import { AppError } from "../src/utils/app-error.ts";

function createUserRepo(seed: UserEntity[] = []): IUserRepository {
  const users = [...seed];
  return {
    async findByEmail(email) {
      return users.find((u) => u.email === email) ?? null;
    },
    async findById(id) {
      return users.find((u) => u.id === id) ?? null;
    },
    async findEmployees() {
      return users
        .filter((u) => u.role === "employee" && u.isActive)
        .map(({ id, name, email, role }) => ({ id, name, email, role }));
    },
    async create(input: CreateUserInput) {
      const entity: UserEntity = {
        id: `user-${users.length + 1}`,
        ...input,
        isActive: true,
      };
      users.push(entity);
      return entity;
    },
  };
}

const passwordService: IPasswordService = {
  hash: async (password) => `hashed:${password}`,
  compare: async (password, hash) => hash === `hashed:${password}`,
};

describe("Auth use cases, tokens & validators", () => {
  const tokenService = new TokenService();

  it("registers an employee and rejects duplicate emails with 409", async () => {
    const repo = createUserRepo();
    const useCase = new SigninUseCase(repo, passwordService, tokenService);

    const res = await useCase.execute({
      name: "Alex Morgan",
      email: "alex@example.com",
      password: "Password123",
    });

    assert.equal(res.user.role, "employee");
    assert.ok(res.accessToken && res.refreshToken);

    await assert.rejects(
      () =>
        useCase.execute({
          name: "Alex",
          email: "alex@example.com",
          password: "Password123",
        }),
      (err: unknown) =>
        err instanceof AppError && err.statusCode === HttpStatus.CONFLICT,
    );
  });

  it("authenticates active users and blocks invalid credentials or inactive accounts", async () => {
    const repo = createUserRepo([
      {
        id: "u1",
        name: "Active Emp",
        email: "emp@example.com",
        role: "employee",
        passwordHash: "hashed:Password123",
        isActive: true,
      },
      {
        id: "u2",
        name: "Inactive Emp",
        email: "off@example.com",
        role: "employee",
        passwordHash: "hashed:Password123",
        isActive: false,
      },
    ]);
    const useCase = new LoginUseCase(repo, passwordService, tokenService);

    const ok = await useCase.execute({
      email: "emp@example.com",
      password: "Password123",
    });
    assert.equal(ok.user.id, "u1");
    assert.ok(ok.accessToken && ok.refreshToken);

    await assert.rejects(
      () =>
        useCase.execute({ email: "emp@example.com", password: "wrong-pass" }),
      (err: unknown) =>
        err instanceof AppError && err.statusCode === HttpStatus.UNAUTHORIZED,
    );

    await assert.rejects(
      () =>
        useCase.execute({ email: "off@example.com", password: "Password123" }),
      (err: unknown) =>
        err instanceof AppError && err.statusCode === HttpStatus.FORBIDDEN,
    );
  });

  it("restricts admin login to admin role", async () => {
    const repo = createUserRepo([
      {
        id: "a1",
        name: "Admin",
        email: "admin@example.com",
        role: "admin",
        passwordHash: "hashed:Admin@12345",
        isActive: true,
      },
      {
        id: "e1",
        name: "Emp",
        email: "emp@example.com",
        role: "employee",
        passwordHash: "hashed:Password123",
        isActive: true,
      },
    ]);
    const useCase = new AdminLoginUseCase(repo, passwordService, tokenService);

    const ok = await useCase.execute({
      email: "admin@example.com",
      password: "Admin@12345",
    });
    assert.equal(ok.user.role, "admin");

    await assert.rejects(
      () =>
        useCase.execute({ email: "emp@example.com", password: "Password123" }),
      (err: unknown) =>
        err instanceof AppError && err.statusCode === HttpStatus.FORBIDDEN,
    );
  });

  it("isolates access vs refresh tokens and issues fresh token pair", async () => {
    const repo = createUserRepo([
      {
        id: "u1",
        name: "Emp",
        email: "emp@example.com",
        role: "employee",
        passwordHash: "hashed:Password123",
        isActive: true,
      },
    ]);
    const pair = tokenService.generateTokenPair({
      userId: "u1",
      role: "employee",
    });

    assert.throws(
      () => tokenService.verifyAccessToken(pair.refreshToken),
      (err: unknown) =>
        err instanceof AppError && err.statusCode === HttpStatus.UNAUTHORIZED,
    );
    assert.throws(
      () => tokenService.verifyRefreshToken(pair.accessToken),
      (err: unknown) =>
        err instanceof AppError && err.statusCode === HttpStatus.UNAUTHORIZED,
    );

    const refreshed = await new RefreshUseCase(repo, tokenService).execute({
      refreshToken: pair.refreshToken,
    });
    assert.ok(refreshed.accessToken && refreshed.refreshToken);
  });

  it("validates login and signup schemas", () => {
    assert.equal(
      loginSchema.safeParse({ email: "BAD", password: "123" }).success,
      false,
    );
    assert.equal(
      signupSchema.safeParse({
        name: "Alex",
        email: "alex@example.com",
        password: "Password123",
      }).success,
      true,
    );
  });
});
