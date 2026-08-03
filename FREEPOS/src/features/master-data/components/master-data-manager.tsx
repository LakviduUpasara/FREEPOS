"use client";

import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type React from "react";
import { toast } from "sonner";

type MasterKind = "categories" | "brands" | "suppliers" | "customers";
type FieldType = "text" | "textarea" | "select";

type MasterField = {
  key: string;
  label: string;
  type?: FieldType;
  required?: boolean;
  options?: Array<{ label: string; value: string }>;
};

type MasterDataManagerProps = {
  kind: MasterKind;
  title: string;
  rows: Array<Record<string, any>>;
  fields: MasterField[];
  columns: Array<{ key: string; title: string; render?: (row: Record<string, any>) => React.ReactNode }>;
};

const STATUS_OPTIONS = [
  { label: "Active", value: "ACTIVE" },
  { label: "Inactive", value: "INACTIVE" },
];

function emptyRecord(fields: MasterField[]) {
  return fields.reduce<Record<string, any>>((acc, field) => {
    acc[field.key] = field.key === "status" ? "ACTIVE" : "";
    return acc;
  }, {});
}

function normalizeRows(rows: Array<Record<string, any>>) {
  return rows.map((row) => ({ ...row, _id: String(row._id) }));
}

export function MasterDataManager({ kind, title, rows, fields, columns }: MasterDataManagerProps) {
  const router = useRouter();
  const [records, setRecords] = useState(() => normalizeRows(rows));
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, any>>(() => emptyRecord(fields));
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyRecord(fields));
    setDialogOpen(true);
  };

  const openEdit = (row: Record<string, any>) => {
    setEditingId(String(row._id));
    setForm({ ...emptyRecord(fields), ...row });
    setDialogOpen(true);
  };

  const onSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(editingId ? `/api/${kind}/${editingId}` : `/api/${kind}`, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Save failed");
      }

      const saved = data.category || data.brand || data.supplier || data.customer;
      const normalized = { ...saved, _id: String(saved._id) };
      setRecords((current) => (editingId ? current.map((row) => (row._id === editingId ? normalized : row)) : [normalized, ...current]));
      setDialogOpen(false);
      toast.success(editingId ? `${title} updated` : `${title} added`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (id: string) => {
    if (!window.confirm(`Delete this ${title.toLowerCase()}?`)) {
      return;
    }

    const response = await fetch(`/api/${kind}/${id}`, { method: "DELETE" });
    if (!response.ok) {
      toast.error(`Failed to delete ${title.toLowerCase()}`);
      return;
    }

    setRecords((current) => current.filter((row) => row._id !== id));
    toast.success(`${title} deleted`);
    router.refresh();
  };

  const visibleColumns = [
    ...columns.map((column) => ({
      ...column,
      render: column.render || ((row: Record<string, any>) => row[column.key] || "-"),
    })),
    {
      key: "actions",
      title: "Actions",
      className: "text-right",
      render: (row: Record<string, any>) => (
        <div className="flex justify-end gap-2">
          <Button size="icon" variant="outline" onClick={() => openEdit(row)} title={`Edit ${title}`}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="outline" onClick={() => onDelete(String(row._id))} title={`Delete ${title}`}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  const renderField = (field: MasterField) => {
    const value = form[field.key] ?? "";
    const setValue = (nextValue: string) => setForm((current) => ({ ...current, [field.key]: nextValue }));

    return (
      <div key={field.key} className="space-y-2">
        <Label htmlFor={`${kind}-${field.key}`}>{field.label}</Label>
        {field.type === "textarea" ? (
          <Textarea id={`${kind}-${field.key}`} value={value} onChange={(event) => setValue(event.target.value)} required={field.required} />
        ) : field.type === "select" ? (
          <Select
            id={`${kind}-${field.key}`}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            options={field.options || STATUS_OPTIONS}
            required={field.required}
          />
        ) : (
          <Input id={`${kind}-${field.key}`} value={value} onChange={(event) => setValue(event.target.value)} required={field.required} />
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Add {title}
        </Button>
      </div>

      <DataTable columns={visibleColumns} data={records} rowKey={(row) => String(row._id)} emptyMessage={`No ${kind} found.`} />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingId ? `Edit ${title}` : `Add ${title}`}</DialogTitle>
            <DialogDescription>Save the master-data values used across POS billing, inventory, and reports.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">{fields.map(renderField)}</div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onClick={onSave} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function renderStatus(row: Record<string, any>) {
  return <StatusBadge status={row.status || "ACTIVE"} />;
}
