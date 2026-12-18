export const SERVICE_REQUEST_STATUSES = [
  'PENDING',
  'IN_PROGRESS',
  'COMPLETED',
] as const

export type ServiceRequestStatus = (typeof SERVICE_REQUEST_STATUSES)[number]

export type ServiceRequestUserSummary = {
  id: string
  name: string
  email: string
}

export type ServiceRequest = {
  id: string
  title: string
  description: string
  status: ServiceRequestStatus
  assignedTo: string
  createdBy: string
  assignedToUser?: ServiceRequestUserSummary
  createdByUser?: ServiceRequestUserSummary
  createdAt: string
  updatedAt: string
}

export type ServiceRequestPagination = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type PaginatedServiceRequests = {
  items: ServiceRequest[]
  pagination: ServiceRequestPagination
}

export type ServiceRequestStats = {
  total: number
  pending: number
  inProgress: number
  completed: number
}

export const SERVICE_REQUEST_STATUS_META: Record<
  ServiceRequestStatus,
  { label: string; badgeClass: string }
> = {
  PENDING: { label: 'Pending', badgeClass: 'badge-warning' },
  IN_PROGRESS: { label: 'In Progress', badgeClass: 'badge-info' },
  COMPLETED: { label: 'Completed', badgeClass: 'badge-success' },
}

export const INITIAL_SERVICE_REQUEST_FIELDS = {
  title: '',
  description: '',
  status: 'PENDING' as ServiceRequestStatus,
  assignedTo: '',
}

export type ServiceRequestFields = typeof INITIAL_SERVICE_REQUEST_FIELDS
export type ServiceRequestFieldErrors = Partial<
  Record<keyof ServiceRequestFields, string>
>

export function validateServiceRequest(
  fields: ServiceRequestFields,
): ServiceRequestFieldErrors {
  const errors: ServiceRequestFieldErrors = {}
  if (fields.title.trim().length < 3) {
    errors.title = 'Title must be at least 3 characters.'
  }
  if (fields.description.trim().length < 5) {
    errors.description = 'Description must be at least 5 characters.'
  }
  if (!fields.assignedTo) {
    errors.assignedTo = 'Please select an employee.'
  }
  return errors
}
