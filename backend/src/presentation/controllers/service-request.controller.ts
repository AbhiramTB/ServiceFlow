import type { Request, Response } from "express";
import { inject, injectable } from "tsyringe";
import type { ServiceRequestStatus } from "../../application/entities/service-request.entity.ts";
import type { ICreateServiceRequestUseCase } from "../../application/use-cases/service-requests/create-service-request/Icreate-service-request.use-case.ts";
import type { IGetServiceRequestStatsUseCase } from "../../application/use-cases/service-requests/get-service-request-stats/Iget-service-request-stats.use-case.ts";
import type { IListEmployeesUseCase } from "../../application/use-cases/service-requests/list-employees/Ilist-employees.use-case.ts";
import type {
  IListServiceRequestsUseCase,
  ListServiceRequestsInputDTO,
} from "../../application/use-cases/service-requests/list-service-requests/Ilist-service-requests.use-case.ts";
import type { IUpdateServiceRequestStatusUseCase } from "../../application/use-cases/service-requests/update-service-request-status/Iupdate-service-request-status.use-case.ts";
import { HttpStatus } from "../../constants/http-status.ts";
import { MESSAGES } from "../../constants/messages.ts";

type CreateServiceRequestBody = {
  title: string;
  description: string;
  status?: ServiceRequestStatus;
  assignedTo: string;
};

@injectable()
export class ServiceRequestController {
  constructor(
    @inject("ICreateServiceRequestUseCase")
    private readonly createServiceRequestUseCase: ICreateServiceRequestUseCase,
    @inject("IGetServiceRequestStatsUseCase")
    private readonly getServiceRequestStatsUseCase: IGetServiceRequestStatsUseCase,
    @inject("IListServiceRequestsUseCase")
    private readonly listServiceRequestsUseCase: IListServiceRequestsUseCase,
    @inject("IUpdateServiceRequestStatusUseCase")
    private readonly updateServiceRequestStatusUseCase: IUpdateServiceRequestStatusUseCase,
    @inject("IListEmployeesUseCase")
    private readonly listEmployeesUseCase: IListEmployeesUseCase,
  ) {}

  create = async (request: Request, response: Response): Promise<void> => {
    const body = request.body as CreateServiceRequestBody;
    const result = await this.createServiceRequestUseCase.execute({
      ...body,
      createdBy: request.user!.id,
    });

    response.status(HttpStatus.CREATED).json({
      success: true,
      message: MESSAGES.SERVICE_REQUEST.CREATED,
      data: result,
    });
  };

  stats = async (request: Request, response: Response): Promise<void> => {
    const assignedTo =
      request.user!.role === "employee" ? request.user!.id : undefined;
    const result = await this.getServiceRequestStatsUseCase.execute({
      assignedTo,
    });

    response.status(HttpStatus.OK).json({
      success: true,
      message: MESSAGES.SERVICE_REQUEST.STATS_FETCHED,
      data: result,
    });
  };

  list = async (request: Request, response: Response): Promise<void> => {
    const query = response.locals.validatedQuery as ListServiceRequestsInputDTO;
    const assignedTo =
      request.user!.role === "employee" ? request.user!.id : undefined;
    const result = await this.listServiceRequestsUseCase.execute({
      ...query,
      assignedTo,
    });

    response.status(HttpStatus.OK).json({
      success: true,
      message: MESSAGES.SERVICE_REQUEST.LIST_FETCHED,
      data: result,
    });
  };

  updateStatus = async (request: Request, response: Response): Promise<void> => {
    const { id } = response.locals.validatedParams as { id: string };
    const { status } = request.body as { status: ServiceRequestStatus };

    const result = await this.updateServiceRequestStatusUseCase.execute({
      id,
      status,
      userId: request.user!.id,
      userRole: request.user!.role,
    });

    response.status(HttpStatus.OK).json({
      success: true,
      message: MESSAGES.SERVICE_REQUEST.STATUS_UPDATED,
      data: result,
    });
  };

  listEmployees = async (_request: Request, response: Response): Promise<void> => {
    const result = await this.listEmployeesUseCase.execute();

    response.status(HttpStatus.OK).json({
      success: true,
      message: MESSAGES.SERVICE_REQUEST.EMPLOYEES_FETCHED,
      data: result,
    });
  };
}
