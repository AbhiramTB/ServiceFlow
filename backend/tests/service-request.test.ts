import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { ServiceRequestEntity } from "../src/application/entities/service-request.entity.ts";
import type { IServiceRequestRepository } from "../src/application/repositories/Iservice-request.repository.ts";
import type { IUserRepository } from "../src/application/repositories/Iuser.repository.ts";
import { CreateServiceRequestUseCase } from "../src/application/use-cases/service-requests/create-service-request/create-service-request.use-case.ts";
import { UpdateServiceRequestStatusUseCase } from "../src/application/use-cases/service-requests/update-service-request-status/update-service-request-status.use-case.ts";
import { HttpStatus } from "../src/constants/http-status.ts";
import { ServiceRequestController } from "../src/presentation/controllers/service-request.controller.ts";
import { authorizeRoles } from "../src/presentation/middlewares/auth.middleware.ts";
import {
  createServiceRequestSchema,
  listServiceRequestsQuerySchema,
} from "../src/presentation/validators/service-request.validator.ts";
import { AppError } from "../src/utils/app-error.ts";

function createServiceRequestRepo(
  seed: ServiceRequestEntity[] = [],
): IServiceRequestRepository {
  const items = [...seed];
  return {
    async create(input) {
      const entity: ServiceRequestEntity = {
        id: `sr-${items.length + 1}`,
        ...input,
        createdAt: "2026-12-18T00:00:00.000Z",
        updatedAt: "2026-12-18T00:00:00.000Z",
      };
      items.push(entity);
      return entity;
    },
    async findById(id) {
      return items.find((item) => item.id === id) ?? null;
    },
    async findAll(query) {
      const filtered = items.filter(
        (item) =>
          (!query.assignedTo || item.assignedTo === query.assignedTo) &&
          (!query.status || item.status === query.status),
      );
      return {
        items: filtered,
        pagination: {
          page: query.page,
          limit: query.limit,
          total: filtered.length,
          totalPages: 1,
        },
      };
    },
    async getStats(assignedTo) {
      const scoped = assignedTo
        ? items.filter((item) => item.assignedTo === assignedTo)
        : items;
      return {
        total: scoped.length,
        pending: scoped.filter((i) => i.status === "PENDING").length,
        inProgress: scoped.filter((i) => i.status === "IN_PROGRESS").length,
        completed: scoped.filter((i) => i.status === "COMPLETED").length,
      };
    },
    async updateStatus(id, status) {
      const found = items.find((item) => item.id === id);
      if (!found) return null;
      found.status = status;
      return found;
    },
  };
}

describe("Service request use cases, RBAC & validators", () => {
  const mockUserRepo: IUserRepository = {
    findByEmail: async () => null,
    findById: async (id) =>
      id === "emp-1"
        ? {
            id: "emp-1",
            name: "Emp One",
            email: "emp1@example.com",
            role: "employee",
            passwordHash: "x",
            isActive: true,
          }
        : null,
    findEmployees: async () => [],
    create: async () => {
      throw new Error("unused");
    },
  };

  it("creates a service request with default PENDING status and rejects invalid assignee", async () => {
    const srRepo = createServiceRequestRepo();
    const useCase = new CreateServiceRequestUseCase(srRepo, mockUserRepo);

    const created = await useCase.execute({
      title: "VPN Setup",
      description: "Configure corporate VPN access.",
      assignedTo: "emp-1",
      createdBy: "admin-1",
    });
    assert.equal(created.serviceRequest.status, "PENDING");
    assert.equal(created.serviceRequest.assignedTo, "emp-1");

    await assert.rejects(
      () =>
        useCase.execute({
          title: "VPN Setup",
          description: "Configure corporate VPN access.",
          assignedTo: "missing",
          createdBy: "admin-1",
        }),
      (err: unknown) =>
        err instanceof AppError && err.statusCode === HttpStatus.NOT_FOUND,
    );
  });

  it("enforces employee ownership on status updates while allowing admins", async () => {
    const srRepo = createServiceRequestRepo([
      {
        id: "sr-1",
        title: "VPN",
        description: "Setup VPN",
        status: "PENDING",
        assignedTo: "emp-1",
        createdBy: "admin-1",
        createdAt: "2026-12-18T00:00:00.000Z",
        updatedAt: "2026-12-18T00:00:00.000Z",
      },
    ]);
    const useCase = new UpdateServiceRequestStatusUseCase(srRepo);

    await assert.rejects(
      () =>
        useCase.execute({
          id: "sr-1",
          status: "IN_PROGRESS",
          userId: "emp-2",
          userRole: "employee",
        }),
      (err: unknown) =>
        err instanceof AppError && err.statusCode === HttpStatus.FORBIDDEN,
    );

    const empRes = await useCase.execute({
      id: "sr-1",
      status: "IN_PROGRESS",
      userId: "emp-1",
      userRole: "employee",
    });
    assert.equal(empRes.serviceRequest.status, "IN_PROGRESS");

    const adminRes = await useCase.execute({
      id: "sr-1",
      status: "COMPLETED",
      userId: "admin-1",
      userRole: "admin",
    });
    assert.equal(adminRes.serviceRequest.status, "COMPLETED");
  });

  it("forces assignedTo scoping for employees in controller list and stats", async () => {
    const recorded: unknown[] = [];
    const controller = new ServiceRequestController(
      { execute: async () => { throw new Error("unused"); } },
      {
        execute: async (input) => {
          recorded.push(input);
          return { stats: { total: 0, pending: 0, inProgress: 0, completed: 0 } };
        },
      },
      {
        execute: async (input) => {
          recorded.push(input);
          return {
            items: [],
            pagination: { page: 1, limit: 6, total: 0, totalPages: 1 },
          };
        },
      },
      { execute: async () => { throw new Error("unused"); } },
      { execute: async () => ({ employees: [] }) },
    );

    const makeRes = () => ({
      locals: { validatedQuery: { page: 1, limit: 6 } },
      status() {
        return this;
      },
      json() {
        return this;
      },
    });

    await controller.stats(
      { user: { id: "emp-1", role: "employee" } } as never,
      makeRes() as never,
    );
    await controller.list(
      { user: { id: "emp-1", role: "employee" } } as never,
      makeRes() as never,
    );
    await controller.list(
      { user: { id: "admin-1", role: "admin" } } as never,
      makeRes() as never,
    );

    assert.deepEqual(recorded[0], { assignedTo: "emp-1" });
    assert.deepEqual(recorded[1], { page: 1, limit: 6, assignedTo: "emp-1" });
    assert.deepEqual(recorded[2], { page: 1, limit: 6, assignedTo: undefined });
  });

  it("checks authorizeRoles middleware and query/body validators", () => {
    const guard = authorizeRoles("admin");
    let err: unknown;

    guard({} as never, {} as never, (e?: unknown) => {
      err = e;
    });
    assert.ok(err instanceof AppError && err.statusCode === HttpStatus.UNAUTHORIZED);

    err = undefined;
    guard(
      { user: { id: "u1", name: "E", email: "e@x.com", role: "employee" } } as never,
      {} as never,
      (e?: unknown) => {
        err = e;
      },
    );
    assert.ok(err instanceof AppError && err.statusCode === HttpStatus.FORBIDDEN);

    assert.deepEqual(listServiceRequestsQuerySchema.parse({}), {
      page: 1,
      limit: 6,
    });
    assert.equal(
      createServiceRequestSchema.safeParse({
        title: "Hi",
        description: "bad",
        assignedTo: "invalid",
      }).success,
      false,
    );
  });
});
