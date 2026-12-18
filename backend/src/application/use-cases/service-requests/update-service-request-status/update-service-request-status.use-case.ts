import { inject, injectable } from "tsyringe";
import type { IServiceRequestRepository } from "../../../repositories/Iservice-request.repository.ts";
import { AppError } from "../../../../utils/app-error.ts";
import type {
  IUpdateServiceRequestStatusUseCase,
  UpdateServiceRequestStatusInputDTO,
  UpdateServiceRequestStatusOutputDTO,
} from "./Iupdate-service-request-status.use-case.ts";

@injectable()
export class UpdateServiceRequestStatusUseCase
  implements IUpdateServiceRequestStatusUseCase
{
  constructor(
    @inject("IServiceRequestRepository")
    private readonly serviceRequestRepository: IServiceRequestRepository,
  ) {}

  async execute(
    input: UpdateServiceRequestStatusInputDTO,
  ): Promise<UpdateServiceRequestStatusOutputDTO> {
    const existing = await this.serviceRequestRepository.findById(input.id);

    if (!existing) {
      throw new AppError(404, "Service request not found");
    }

    if (input.userRole === "employee" && existing.assignedTo !== input.userId) {
      throw new AppError(
        403,
        "You can only update service requests assigned to you",
      );
    }

    const updated = await this.serviceRequestRepository.updateStatus(
      input.id,
      input.status,
    );

    if (!updated) {
      throw new AppError(404, "Service request not found");
    }

    return { serviceRequest: updated };
  }
}
