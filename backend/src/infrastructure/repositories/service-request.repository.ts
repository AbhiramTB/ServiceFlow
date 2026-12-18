import mongoose, { type HydratedDocument, type Types } from "mongoose";
import { injectable } from "tsyringe";
import type {
  CreateServiceRequestRecord,
  ServiceRequestEntity,
  ServiceRequestStats,
  ServiceRequestStatus,
  ServiceRequestUserSummary,
} from "../../application/entities/service-request.entity.ts";
import type {
  FindServiceRequestsQuery,
  IServiceRequestRepository,
  PaginatedServiceRequests,
} from "../../application/repositories/Iservice-request.repository.ts";
import {
  ServiceRequestModel,
  type ServiceRequestDocument,
} from "../models/service-request.model.ts";

type PopulatedUser = {
  _id: Types.ObjectId;
  name: string;
  email: string;
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractUserRef(
  field: Types.ObjectId | PopulatedUser,
): { id: string; user?: ServiceRequestUserSummary } {
  if (typeof field === "object" && field !== null && "name" in field) {
    const id = field._id.toString();
    return {
      id,
      user: { id, name: field.name, email: field.email },
    };
  }
  return { id: field.toString() };
}

@injectable()
export class ServiceRequestRepository implements IServiceRequestRepository {
  private toEntity(
    doc: HydratedDocument<ServiceRequestDocument>,
  ): ServiceRequestEntity {
    const assigned = extractUserRef(
      doc.assignedTo as unknown as Types.ObjectId | PopulatedUser,
    );
    const creator = extractUserRef(
      doc.createdBy as unknown as Types.ObjectId | PopulatedUser,
    );

    return {
      id: doc.id,
      title: doc.title,
      description: doc.description,
      status: doc.status,
      assignedTo: assigned.id,
      createdBy: creator.id,
      ...(assigned.user ? { assignedToUser: assigned.user } : {}),
      ...(creator.user ? { createdByUser: creator.user } : {}),
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    };
  }

  async create(
    input: CreateServiceRequestRecord,
  ): Promise<ServiceRequestEntity> {
    const doc = await ServiceRequestModel.create({
      title: input.title,
      description: input.description,
      status: input.status,
      assignedTo: input.assignedTo,
      createdBy: input.createdBy,
    });

    return this.toEntity(doc);
  }

  async findById(id: string): Promise<ServiceRequestEntity | null> {
    const doc = await ServiceRequestModel.findById(id)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    return doc ? this.toEntity(doc) : null;
  }

  async findAll(
    query: FindServiceRequestsQuery,
  ): Promise<PaginatedServiceRequests> {
    const filter: Record<string, unknown> = {};

    if (query.assignedTo) {
      filter.assignedTo = query.assignedTo;
    }

    if (query.status) {
      filter.status = query.status;
    }

    if (query.search) {
      const pattern = new RegExp(escapeRegExp(query.search), "i");
      filter.$or = [{ title: pattern }, { description: pattern }];
    }

    const skip = (query.page - 1) * query.limit;

    const [docs, total] = await Promise.all([
      ServiceRequestModel.find(filter)
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(query.limit),
      ServiceRequestModel.countDocuments(filter),
    ]);

    return {
      items: docs.map((doc) => this.toEntity(doc)),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  }

  async getStats(assignedTo?: string): Promise<ServiceRequestStats> {
    const pipeline: mongoose.PipelineStage[] = [];

    if (assignedTo) {
      pipeline.push({
        $match: { assignedTo: new mongoose.Types.ObjectId(assignedTo) },
      });
    }

    pipeline.push({ $group: { _id: "$status", count: { $sum: 1 } } });

    const counts = await ServiceRequestModel.aggregate<{
      _id: ServiceRequestStatus;
      count: number;
    }>(pipeline);

    const stats: ServiceRequestStats = {
      total: 0,
      pending: 0,
      inProgress: 0,
      completed: 0,
    };

    for (const row of counts) {
      stats.total += row.count;
      if (row._id === "PENDING") stats.pending = row.count;
      if (row._id === "IN_PROGRESS") stats.inProgress = row.count;
      if (row._id === "COMPLETED") stats.completed = row.count;
    }

    return stats;
  }

  async updateStatus(
    id: string,
    status: ServiceRequestStatus,
  ): Promise<ServiceRequestEntity | null> {
    const doc = await ServiceRequestModel.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    )
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    return doc ? this.toEntity(doc) : null;
  }
}
