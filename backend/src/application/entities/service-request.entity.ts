export const SERVICE_REQUEST_STATUSES = [
  "PENDING",
  "IN_PROGRESS",
  "COMPLETED",
] as const;

export type ServiceRequestStatus = (typeof SERVICE_REQUEST_STATUSES)[number];

export type ServiceRequestUserSummary = {
  id: string;
  name: string;
  email: string;
};

export type ServiceRequestEntity = {
  id: string;
  title: string;
  description: string;
  status: ServiceRequestStatus;
  assignedTo: string;
  createdBy: string;
  assignedToUser?: ServiceRequestUserSummary;
  createdByUser?: ServiceRequestUserSummary;
  createdAt: string;
  updatedAt: string;
};

export type CreateServiceRequestRecord = {
  title: string;
  description: string;
  status: ServiceRequestStatus;
  assignedTo: string;
  createdBy: string;
};

export type ServiceRequestPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ServiceRequestStats = {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
};
