export const USER_ROLES = ["admin", "employee"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type AuthenticatedUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type UserEntity = AuthenticatedUser & {
  passwordHash: string;
  isActive: boolean;
};

export type CreateUserInput = {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
};
