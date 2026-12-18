import { inject, injectable } from "tsyringe";
import type { IServiceRequestRepository } from "../../../repositories/Iservice-request.repository.ts";
import { HttpStatus } from "../../../../constants/http-status.ts";
import { MESSAGES } from "../../../../constants/messages.ts";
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
      throw new AppError(
        HttpStatus.NOT_FOUND,
        MESSAGES.SERVICE_REQUEST.NOT_FOUND,
      );
    }

    if (input.userRole === "employee" && existing.assignedTo !== input.userId) {
      throw new AppError(
        HttpStatus.FORBIDDEN,
        MESSAGES.SERVICE_REQUEST.UPDATE_FORBIDDEN,
      );
    }

    const updated = await this.serviceRequestRepository.updateStatus(
      input.id,
      input.status,
    );

    if (!updated) {
      throw new AppError(
        HttpStatus.NOT_FOUND,
        MESSAGES.SERVICE_REQUEST.NOT_FOUND,
      );
    }

    return { serviceRequest: updated };
  }
}
