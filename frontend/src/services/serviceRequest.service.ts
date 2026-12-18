import type {
  AuthUser,
  PaginatedServiceRequests,
  ServiceRequest,
  ServiceRequestStats,
  ServiceRequestStatus,
} from '../utils'
import { apiClient } from './api'

type ApiResponse<T> = {
  success: boolean
  message: string
  data: T
}

export type CreateServiceRequestPayload = {
  title: string
  description: string
  status?: ServiceRequestStatus
  assignedTo: string
}

export type ListServiceRequestsParams = {
  status?: ServiceRequestStatus | ''
  search?: string
  page?: number
  limit?: number
}

export const serviceRequestService = {
  async list(
    params: ListServiceRequestsParams = {},
  ): Promise<PaginatedServiceRequests> {
    const { data } = await apiClient.get<ApiResponse<PaginatedServiceRequests>>(
      '/service-requests',
      {
        params: {
          ...(params.status ? { status: params.status } : {}),
          ...(params.search?.trim() ? { search: params.search.trim() } : {}),
          page: params.page ?? 1,
          limit: params.limit ?? 6,
        },
      },
    )
    return data.data
  },

  async getStats(): Promise<ServiceRequestStats> {
    const { data } = await apiClient.get<
      ApiResponse<{ stats: ServiceRequestStats }>
    >('/service-requests/stats')
    return data.data.stats
  },

  async listEmployees(): Promise<AuthUser[]> {
    const { data } = await apiClient.get<ApiResponse<{ employees: AuthUser[] }>>(
      '/service-requests/employees',
    )
    return data.data.employees
  },

  async create(payload: CreateServiceRequestPayload): Promise<ServiceRequest> {
    const { data } = await apiClient.post<
      ApiResponse<{ serviceRequest: ServiceRequest }>
    >('/service-requests', payload)
    return data.data.serviceRequest
  },

  async updateStatus(
    id: string,
    status: ServiceRequestStatus,
  ): Promise<ServiceRequest> {
    const { data } = await apiClient.patch<
      ApiResponse<{ serviceRequest: ServiceRequest }>
    >(`/service-requests/${id}/status`, { status })
    return data.data.serviceRequest
  },
}
