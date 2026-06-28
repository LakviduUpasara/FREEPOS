import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-muted/40 p-4 text-center">
      <h1 className="text-3xl font-semibold">403 - Forbidden</h1>
      <p className="max-w-md text-sm text-muted-foreground">You are authenticated, but your role does not have permission to access this module.</p>
      <Button asChild>
        <Link href="/dashboard">Go To Dashboard</Link>
      </Button>
    </div>
  );
}
