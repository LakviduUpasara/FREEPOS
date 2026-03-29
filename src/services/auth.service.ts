import { MOCK_USERS } from "@/constants/mock-data";
import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { UserModel } from "@/models/User";
import type { AuthUser } from "@/types/auth";
import bcrypt from "bcryptjs";

function sanitizeUser(user: {
  _id?: unknown;
  id?: string;
  fullName: string;
  email: string;
  role: AuthUser["role"];
  status: AuthUser["status"];
}): AuthUser {
  return {
    id: String(user._id ?? user.id),
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
  };
}

export async function loginWithEmailPassword(email: string, password: string): Promise<AuthUser | null> {
  const normalizedEmail = email.toLowerCase().trim();

  if (!isMongoConfigured) {
    const fallbackUser = MOCK_USERS.find((u) => u.email === normalizedEmail && u.password === password);
    if (!fallbackUser) {
      return null;
    }
    return sanitizeUser(fallbackUser);
  }

  await connectToDatabase();
  const user = await UserModel.findOne({ email: normalizedEmail }).lean<{
    _id: string;
    fullName: string;
    email: string;
    password: string;
    role: AuthUser["role"];
    status: AuthUser["status"];
  } | null>();

  if (!user || user.status !== "ACTIVE") {
    return null;
  }

  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    return null;
  }

  return sanitizeUser(user);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}
