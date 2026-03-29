"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { USER_ROLES } from "@/types/auth";
import { userSchema, type UserInput } from "@/validations/user.validation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export function CreateUserForm() {
  const router = useRouter();
  const form = useForm<UserInput>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      role: USER_ROLES.CASHIER,
      status: "ACTIVE",
    },
  });

  const submit = form.handleSubmit(async (values) => {
    const response = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await response.json();
    if (!response.ok) {
      toast.error(data.message || "Failed to create user");
      return;
    }
    toast.success("User created");
    form.reset({ fullName: "", email: "", password: "", role: USER_ROLES.CASHIER, status: "ACTIVE" });
    router.refresh();
  });

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-lg border bg-card p-4 md:grid-cols-2">
      <div className="space-y-1">
        <Label>Full Name</Label>
        <Input {...form.register("fullName")} />
      </div>
      <div className="space-y-1">
        <Label>Email</Label>
        <Input type="email" {...form.register("email")} />
      </div>
      <div className="space-y-1">
        <Label>Password</Label>
        <Input type="password" {...form.register("password")} />
      </div>
      <div className="space-y-1">
        <Label>Role</Label>
        <Select
          value={form.watch("role")}
          onChange={(event) => form.setValue("role", event.target.value as UserInput["role"])}
          options={[
            { label: "Cashier", value: USER_ROLES.CASHIER },
            { label: "Inventory Manager", value: USER_ROLES.INVENTORY_MANAGER },
            { label: "Super Admin", value: USER_ROLES.SUPER_ADMIN },
          ]}
        />
      </div>
      <div className="space-y-1">
        <Label>Status</Label>
        <Select
          value={form.watch("status")}
          onChange={(event) => form.setValue("status", event.target.value as UserInput["status"])}
          options={[
            { label: "Active", value: "ACTIVE" },
            { label: "Inactive", value: "INACTIVE" },
          ]}
        />
      </div>
      <div className="flex items-end justify-end">
        <Button type="submit">Create User</Button>
      </div>
    </form>
  );
}
