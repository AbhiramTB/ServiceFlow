import type {
  ServiceRequestEntity,
  ServiceRequestStatus,
} from "../../../entities/service-request.entity.ts";

export interface CreateServiceRequestInputDTO {
  title: string;
  description: string;
  status?: ServiceRequestStatus;
  assignedTo: string;
  createdBy: string;
}

export interface CreateServiceRequestOutputDTO {
  serviceRequest: ServiceRequestEntity;
}

export interface ICreateServiceRequestUseCase {
  execute(
    input: CreateServiceRequestInputDTO,
  ): Promise<CreateServiceRequestOutputDTO>;
}
