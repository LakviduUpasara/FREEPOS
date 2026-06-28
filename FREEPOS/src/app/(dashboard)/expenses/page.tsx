import { DataTable } from "@/components/shared/data-table";
import { PageHeader } from "@/components/shared/page-header";
import { formatCurrency, formatDate } from "@/lib/utils";
import { requireCurrentUser } from "@/lib/session";

const expenseRows = [
  { _id: "exp-001", title: "Shop Utilities", category: "Utilities", amount: 320, date: "2026-03-26T08:10:00.000Z" },
  { _id: "exp-002", title: "Delivery Fuel", category: "Transport", amount: 145, date: "2026-03-27T10:40:00.000Z" },
  { _id: "exp-003", title: "Printer Maintenance", category: "Office", amount: 85, date: "2026-03-28T04:20:00.000Z" },
];

export default async function ExpensesPage() {
  await requireCurrentUser(["SUPER_ADMIN"]);

  return (
    <div className="space-y-6">
      <PageHeader title="Expenses" description="Track operational costs to measure net profit against sales performance." />
      <DataTable
        columns={[
          { key: "title", title: "Expense", render: (row) => <span className="font-medium">{row.title}</span> },
          { key: "category", title: "Category", render: (row) => row.category },
          { key: "amount", title: "Amount", render: (row) => formatCurrency(row.amount) },
          { key: "date", title: "Date", render: (row) => formatDate(row.date) },
        ]}
        data={expenseRows}
        rowKey={(row) => row._id}
      />
    </div>
  );
}
