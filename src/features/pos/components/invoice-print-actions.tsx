"use client";

import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { useEffect } from "react";

type InvoicePrintActionsProps = {
  autoPrint?: boolean;
};

export function InvoicePrintActions({ autoPrint }: InvoicePrintActionsProps) {
  useEffect(() => {
    if (autoPrint) {
      const timeout = setTimeout(() => {
        window.print();
      }, 300);
      return () => clearTimeout(timeout);
    }
  }, [autoPrint]);

  return (
    <div className="print:hidden">
      <Button onClick={() => window.print()}>
        <Printer className="mr-2 h-4 w-4" />
        Print Invoice
      </Button>
    </div>
  );
}
