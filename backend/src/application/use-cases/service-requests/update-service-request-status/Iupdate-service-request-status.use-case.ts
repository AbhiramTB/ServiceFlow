import type {
  ServiceRequestEntity,
  ServiceRequestStatus,
} from "../../../entities/service-request.entity.ts";
import type { UserRole } from "../../../entities/user.entity.ts";

export interface UpdateServiceRequestStatusInputDTO {
  id: string;
  status: ServiceRequestStatus;
  userId: string;
  userRole: UserRole;
}

export interface UpdateServiceRequestStatusOutputDTO {
  serviceRequest: ServiceRequestEntity;
}

export interface IUpdateServiceRequestStatusUseCase {
  execute(
    input: UpdateServiceRequestStatusInputDTO,
  ): Promise<UpdateServiceRequestStatusOutputDTO>;
}
