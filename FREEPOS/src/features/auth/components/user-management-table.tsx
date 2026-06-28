"use client";

import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { ROLE_LABEL } from "@/constants/roles";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type UserRow = {
  _id?: string;
  id?: string;
  fullName: string;
  email: string;
  role: "SUPER_ADMIN" | "CASHIER" | "INVENTORY_MANAGER";
  status: "ACTIVE" | "INACTIVE";
};

export function UserManagementTable({ users }: { users: UserRow[] }) {
  const router = useRouter();

  const toggleStatus = async (row: UserRow) => {
    const id = row._id || row.id;
    if (!id) return;

    const response = await fetch(`/api/users/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: row.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
      }),
    });
    if (!response.ok) {
      toast.error("Failed to update status");
      return;
    }

    toast.success("User status updated");
    router.refresh();
  };

  return (
    <DataTable
      columns={[
        { key: "name", title: "Full Name", render: (row) => <span className="font-medium">{row.fullName}</span> },
        { key: "email", title: "Email", render: (row) => row.email },
        { key: "role", title: "Role", render: (row) => ROLE_LABEL[row.role] },
        { key: "status", title: "Status", render: (row) => <StatusBadge status={row.status} /> },
        {
          key: "action",
          title: "Action",
          render: (row) => (
            <Button variant="outline" size="sm" onClick={() => toggleStatus(row)}>
              {row.status === "ACTIVE" ? "Deactivate" : "Activate"}
            </Button>
          ),
        },
      ]}
      data={users}
      rowKey={(row, index) => String(row._id || row.id || index)}
    />
  );
}
