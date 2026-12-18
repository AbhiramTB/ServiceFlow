import { inject, injectable } from "tsyringe";
import type { IServiceRequestRepository } from "../../../repositories/Iservice-request.repository.ts";
import type {
  IListServiceRequestsUseCase,
  ListServiceRequestsInputDTO,
  ListServiceRequestsOutputDTO,
} from "./Ilist-service-requests.use-case.ts";

@injectable()
export class ListServiceRequestsUseCase implements IListServiceRequestsUseCase {
  constructor(
    @inject("IServiceRequestRepository")
    private readonly serviceRequestRepository: IServiceRequestRepository,
  ) {}

  async execute(
    input: ListServiceRequestsInputDTO,
  ): Promise<ListServiceRequestsOutputDTO> {
    return this.serviceRequestRepository.findAll(input);
  }
}
