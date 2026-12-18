import type {
  ServiceRequestEntity,
  ServiceRequestPagination,
  ServiceRequestStatus,
} from "../../../entities/service-request.entity.ts";

export interface ListServiceRequestsInputDTO {
  status?: ServiceRequestStatus;
  search?: string;
  assignedTo?: string;
  page: number;
  limit: number;
}

export interface ListServiceRequestsOutputDTO {
  items: ServiceRequestEntity[];
  pagination: ServiceRequestPagination;
}

export interface IListServiceRequestsUseCase {
  execute(
    input: ListServiceRequestsInputDTO,
  ): Promise<ListServiceRequestsOutputDTO>;
}
