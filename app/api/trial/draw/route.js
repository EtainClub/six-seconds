import { NextResponse } from "next/server";
import { drawStimulus } from "@/lib/trial-store";

export const dynamic = "force-dynamic";

export async function POST(request) {
  const body = await request.json();
  const result = await drawStimulus(body);
  if (result.error) {
    return NextResponse.json(
      { error: result.error, retryAfterMs: result.retryAfterMs },
      { status: result.status }
    );
  }
  const { trial } = result;
  return NextResponse.json({
    outcome: trial.outcome,
    stimulusId: trial.stimulusId,
    intensityLevel: trial.stimulusIntensityLevel,
    randomizedAt: trial.randomizedAt,
    choice: trial.choice,
    choiceAt: trial.choiceAt,
    reactionTimeMs: trial.reactionTimeMs,
  });
}
