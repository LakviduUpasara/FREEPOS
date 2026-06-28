import { seedDatabase } from "@/lib/seed";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const providedSecret = body.secret || req.nextUrl.searchParams.get("secret");
  const expectedSecret = process.env.SEED_SECRET;

  if (!expectedSecret || providedSecret !== expectedSecret) {
    return NextResponse.json({ message: "Invalid seed secret" }, { status: 401 });
  }

  try {
    const result = await seedDatabase();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ message: error instanceof Error ? error.message : "Seed failed" }, { status: 500 });
  }
}
