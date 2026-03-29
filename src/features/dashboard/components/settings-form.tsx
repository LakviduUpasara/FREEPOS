"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export function SettingsForm() {
  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Shop Details</CardTitle>
          <CardDescription>Invoice-visible shop identity settings.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <Label>Shop Name</Label>
            <Input defaultValue="Spare Parts POS System" />
          </div>
          <div className="space-y-1">
            <Label>Address</Label>
            <Textarea defaultValue="No. 28, Main Street, Colombo" />
          </div>
          <div className="space-y-1">
            <Label>Phone</Label>
            <Input defaultValue="+94 11 222 3344" />
          </div>
          <Button onClick={() => toast.success("Saved (placeholder)")}>Save Shop Details</Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Invoice Settings</CardTitle>
          <CardDescription>Invoice numbering and footer customization.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <Label>Invoice Prefix</Label>
            <Input defaultValue="INV" />
          </div>
          <div className="space-y-1">
            <Label>Invoice Footer</Label>
            <Textarea defaultValue="Thank you for choosing our spare parts shop." />
          </div>
          <div className="space-y-1">
            <Label>Tax Settings Placeholder</Label>
            <Input defaultValue="0%" />
          </div>
          <div className="space-y-1">
            <Label>Printer/PDF Settings Placeholder</Label>
            <Input defaultValue="A4 / Thermal Ready" />
          </div>
          <Button onClick={() => toast.success("Saved (placeholder)")}>Save Invoice Settings</Button>
        </CardContent>
      </Card>
    </div>
  );
}
