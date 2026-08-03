import { authorizeRequest } from "@/lib/api-auth";
import { getSettings, updateSettings } from "@/services/setting.service";
import { settingSchema } from "@/validations/setting.validation";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN"]);
  if (auth.error) return auth.error;

  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  const auth = await authorizeRequest(req, ["SUPER_ADMIN"]);
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const parsed = settingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ message: "Validation failed", errors: parsed.error.flatten() }, { status: 400 });
    }

    const settings = await updateSettings(parsed.data);
    return NextResponse.json({ settings });
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Failed to save settings" }, { status: 500 });
  }
}
