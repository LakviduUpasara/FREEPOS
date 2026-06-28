import { MOCK_USERS } from "@/constants/mock-data";
import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { UserModel } from "@/models/User";

export async function getUsers() {
  if (!isMongoConfigured) {
    return MOCK_USERS.map((user) => ({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      status: user.status,
    }));
  }
  await connectToDatabase();
  return UserModel.find({}, { password: 0 }).sort({ createdAt: -1 }).lean();
}
