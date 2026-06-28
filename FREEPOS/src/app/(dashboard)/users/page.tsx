import { CreateUserForm } from "@/features/auth/components/create-user-form";
import { UserManagementTable } from "@/features/auth/components/user-management-table";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireCurrentUser } from "@/lib/session";
import { getUsers } from "@/services/user.service";

export default async function UsersPage() {
  await requireCurrentUser(["SUPER_ADMIN"]);
  const users = await getUsers();

  return (
    <div className="space-y-6">
      <PageHeader title="Users" description="Create and manage system users with strict role assignment and account status controls." />
      <CreateUserForm />
      <Card>
        <CardHeader>
          <CardTitle>User Directory</CardTitle>
        </CardHeader>
        <CardContent>
          <UserManagementTable users={users.map((user: any) => ({ ...user, _id: String(user._id || user.id) }))} />
        </CardContent>
      </Card>
    </div>
  );
}
