import { NextResponse } from "next/server";
import { startTrial } from "@/lib/trial-store";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const body = await request.json();
  const trial = await startTrial({
    sessionId: body.sessionId,
    sequence: body.sequence,
    isPractice: Boolean(body.isPractice),
    anonymousUserId: body.anonymousUserId,
    intensityLevel: body.intensityLevel,
  });

  return NextResponse.json({
    trialId: trial.trialId,
    startedAt: trial.startedAt,
    deadlineAt: trial.deadlineAt,
  });
}
