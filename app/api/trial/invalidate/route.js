import { NextResponse } from "next/server";
import { invalidateTrial } from "@/lib/trial-store";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const result = await invalidateTrial(await request.json());
  if (result.error) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ invalidated: true });
}
