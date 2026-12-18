import type { ServiceRequestStats } from "../../../entities/service-request.entity.ts";

export interface GetServiceRequestStatsInputDTO {
  assignedTo?: string;
}

export interface GetServiceRequestStatsOutputDTO {
  stats: ServiceRequestStats;
}

export interface IGetServiceRequestStatsUseCase {
  execute(
    input?: GetServiceRequestStatsInputDTO,
  ): Promise<GetServiceRequestStatsOutputDTO>;
}
