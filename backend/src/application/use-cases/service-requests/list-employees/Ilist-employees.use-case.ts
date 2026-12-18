import type { AuthenticatedUser } from "../../../entities/user.entity.ts";

export interface ListEmployeesOutputDTO {
  employees: AuthenticatedUser[];
}

export interface IListEmployeesUseCase {
  execute(): Promise<ListEmployeesOutputDTO>;
}
