import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-semibold">Page Not Found</h1>
      <p className="text-sm text-muted-foreground">The requested resource could not be found.</p>
      <Button asChild>
        <Link href="/dashboard">Return To Dashboard</Link>
      </Button>
    </div>
  );
}
