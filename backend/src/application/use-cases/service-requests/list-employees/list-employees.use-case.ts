import { inject, injectable } from "tsyringe";
import type { IUserRepository } from "../../../repositories/Iuser.repository.ts";
import type {
  IListEmployeesUseCase,
  ListEmployeesOutputDTO,
} from "./Ilist-employees.use-case.ts";

@injectable()
export class ListEmployeesUseCase implements IListEmployeesUseCase {
  constructor(
    @inject("IUserRepository")
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(): Promise<ListEmployeesOutputDTO> {
    const employees = await this.userRepository.findEmployees();
    return { employees };
  }
}
