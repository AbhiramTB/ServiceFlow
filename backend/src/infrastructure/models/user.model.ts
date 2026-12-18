import mongoose, { Schema } from "mongoose";
import { USER_ROLES, type UserRole } from "../../application/entities/user.entity.ts";

export type User = {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
};

const userSchema = new Schema<User>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export const UserModel = mongoose.model<User>("User", userSchema);
