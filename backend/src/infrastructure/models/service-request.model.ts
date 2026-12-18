import mongoose, { Schema, type Types } from "mongoose";
import {
  SERVICE_REQUEST_STATUSES,
  type ServiceRequestStatus,
} from "../../application/entities/service-request.entity.ts";

export type ServiceRequestDocument = {
  title: string;
  description: string;
  status: ServiceRequestStatus;
  assignedTo: Types.ObjectId;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};

const serviceRequestSchema = new Schema<ServiceRequestDocument>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 120,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: SERVICE_REQUEST_STATUSES,
      default: "PENDING",
      required: true,
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

serviceRequestSchema.index({ createdAt: -1 });
serviceRequestSchema.index({ status: 1, createdAt: -1 });
serviceRequestSchema.index({ assignedTo: 1, createdAt: -1 });
serviceRequestSchema.index({ assignedTo: 1, status: 1, createdAt: -1 });

export const ServiceRequestModel = mongoose.model<ServiceRequestDocument>(
  "ServiceRequest",
  serviceRequestSchema,
);
