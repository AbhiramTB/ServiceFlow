import { inject, injectable } from "tsyringe";
import type { IServiceRequestRepository } from "../../../repositories/Iservice-request.repository.ts";
import type { IUserRepository } from "../../../repositories/Iuser.repository.ts";
import { AppError } from "../../../../utils/app-error.ts";
import type {
  CreateServiceRequestInputDTO,
  CreateServiceRequestOutputDTO,
  ICreateServiceRequestUseCase,
} from "./Icreate-service-request.use-case.ts";

@injectable()
export class CreateServiceRequestUseCase
  implements ICreateServiceRequestUseCase
{
  constructor(
    @inject("IServiceRequestRepository")
    private readonly serviceRequestRepository: IServiceRequestRepository,
    @inject("IUserRepository")
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(
    input: CreateServiceRequestInputDTO,
  ): Promise<CreateServiceRequestOutputDTO> {
    const assignee = await this.userRepository.findById(input.assignedTo);

    if (!assignee || assignee.role !== "employee" || !assignee.isActive) {
      throw new AppError(404, "Assigned employee not found");
    }

    const serviceRequest = await this.serviceRequestRepository.create({
      title: input.title,
      description: input.description,
      status: input.status ?? "PENDING",
      assignedTo: assignee.id,
      createdBy: input.createdBy,
    });

    return { serviceRequest };
  }
}
