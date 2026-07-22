import { NextResponse } from "next/server";
import { lockChoice } from "@/lib/trial-store";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const body = await request.json();
  const result = await lockChoice(body);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json({
    locked: true,
    choiceAt: result.trial.choiceAt,
    reactionTimeMs: result.trial.reactionTimeMs,
  });
}
