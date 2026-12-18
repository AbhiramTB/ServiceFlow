import type {
  CreateServiceRequestRecord,
  ServiceRequestEntity,
  ServiceRequestPagination,
  ServiceRequestStats,
  ServiceRequestStatus,
} from "../entities/service-request.entity.ts";

export type FindServiceRequestsQuery = {
  status?: ServiceRequestStatus;
  search?: string;
  assignedTo?: string;
  page: number;
  limit: number;
};

export type PaginatedServiceRequests = {
  items: ServiceRequestEntity[];
  pagination: ServiceRequestPagination;
};

export interface IServiceRequestRepository {
  create(input: CreateServiceRequestRecord): Promise<ServiceRequestEntity>;
  findById(id: string): Promise<ServiceRequestEntity | null>;
  findAll(query: FindServiceRequestsQuery): Promise<PaginatedServiceRequests>;
  getStats(assignedTo?: string): Promise<ServiceRequestStats>;
  updateStatus(
    id: string,
    status: ServiceRequestStatus,
  ): Promise<ServiceRequestEntity | null>;
}
