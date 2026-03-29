import { Badge } from "@/components/ui/badge";

type StatusBadgeProps = {
  status: string;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const normalized = status.toUpperCase();
  if (normalized === "ACTIVE" || normalized === "PAID" || normalized === "IN") {
    return <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">{status}</Badge>;
  }

  if (normalized === "LOW" || normalized === "PENDING") {
    return <Badge className="bg-amber-500 text-white hover:bg-amber-500">{status}</Badge>;
  }

  if (normalized === "OUT" || normalized === "INACTIVE") {
    return <Badge className="bg-zinc-700 text-white hover:bg-zinc-700">{status}</Badge>;
  }

  return <Badge variant="secondary">{status}</Badge>;
}
