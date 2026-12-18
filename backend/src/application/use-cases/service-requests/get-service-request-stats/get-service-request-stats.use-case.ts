import { inject, injectable } from "tsyringe";
import type { IServiceRequestRepository } from "../../../repositories/Iservice-request.repository.ts";
import type {
  GetServiceRequestStatsInputDTO,
  GetServiceRequestStatsOutputDTO,
  IGetServiceRequestStatsUseCase,
} from "./Iget-service-request-stats.use-case.ts";

@injectable()
export class GetServiceRequestStatsUseCase
  implements IGetServiceRequestStatsUseCase
{
  constructor(
    @inject("IServiceRequestRepository")
    private readonly serviceRequestRepository: IServiceRequestRepository,
  ) {}

  async execute(
    input?: GetServiceRequestStatsInputDTO,
  ): Promise<GetServiceRequestStatsOutputDTO> {
    const stats = await this.serviceRequestRepository.getStats(
      input?.assignedTo,
    );
    return { stats };
  }
}
