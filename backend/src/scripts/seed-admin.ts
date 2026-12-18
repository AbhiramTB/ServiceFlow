import "reflect-metadata";
import type { IUserRepository } from "../application/repositories/Iuser.repository.ts";
import { connectDatabase, disconnectDatabase } from "../config/database.ts";
import { container } from "../container/container.ts";
import type { IPasswordService } from "../services/password/Ipassword.interface.ts";

async function seedAdmin(): Promise<void> {
  const name = process.env.ADMIN_NAME?.trim() || "System Admin";
  const email = (process.env.ADMIN_EMAIL?.trim() || "admin@srms.local").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "Admin@12345";

  await connectDatabase();

  try {
    const userRepository = container.resolve<IUserRepository>("IUserRepository");
    const passwordService = container.resolve<IPasswordService>("IPasswordService");

    const existing = await userRepository.findByEmail(email);
    if (existing) {
      if (existing.role !== "admin") {
        throw new Error(`User ${email} already exists with role "${existing.role}"`);
      }
      console.log(`Admin already exists: ${email}`);
      return;
    }

    const passwordHash = await passwordService.hash(password);
    await userRepository.create({
      name,
      email,
      passwordHash,
      role: "admin",
    });

    console.log(`Admin seeded: ${email}`);
  } finally {
    await disconnectDatabase();
  }
}

seedAdmin().catch((error) => {
  console.error("Failed to seed admin", error);
  process.exit(1);
});
