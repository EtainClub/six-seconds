import { randomInt, randomUUID } from "node:crypto";

const CALM_IMAGES = ["s-01", "s-02", "s-05", "s-06", "s-07", "s-08", "s-09", "s-10", "s-11", "s-12", "s-27"];
const INTENSE_LEVEL_1 = ["s-03", "s-04", "s-13", "s-14", "s-15", "s-16", "s-17", "s-18", "s-19", "s-20", "s-21"];
const INTENSE_LEVEL_2 = ["s-22"];
const INTENSE_LEVEL_3 = ["s-23", "s-24", "s-25", "s-26"];

function getIntensePool(maxLevel) {
  const level = Math.max(1, Math.min(3, Number(maxLevel) || 2));
  return [
    ...INTENSE_LEVEL_1,
    ...(level >= 2 ? INTENSE_LEVEL_2 : []),
    ...(level >= 3 ? INTENSE_LEVEL_3 : []),
  ];
}

function getIntensityLevel(stimulusId) {
  if (INTENSE_LEVEL_3.includes(stimulusId)) return 3;
  if (INTENSE_LEVEL_2.includes(stimulusId)) return 2;
  return 1;
}

import { createTrialDoc, getTrialDoc, updateTrialDoc, getSessionStimulusIds } from "./firestore";

export async function startTrial({ sessionId, sequence, isPractice = false, anonymousUserId, intensityLevel = 2 }) {
  const startedAt = Date.now();
  const trial = {
    trialId: randomUUID(),
    sessionId,
    sequence,
    isPractice,
    anonymousUserId,
    intensityLevel: Math.max(1, Math.min(3, Number(intensityLevel) || 2)),
    startedAt,
    deadlineAt: startedAt + 6000,
    choice: null,
    choiceAt: null,
    reactionTimeMs: null,
    outcome: null,
    stimulusId: null,
    stimulusIntensityLevel: null,
    randomizedAt: null,
    isValid: true,
    invalidReason: null,
  };
  await createTrialDoc(trial.trialId, trial);
  return trial;
}

export async function lockChoice({ trialId, choice }) {
  const trial = await getTrialDoc(trialId);
  if (!trial) return { error: "TRIAL_NOT_FOUND", status: 404 };
  if (!['CALM', 'INTENSE'].includes(choice)) {
    return { error: "INVALID_CHOICE", status: 400 };
  }
  if (trial.choiceAt) return { error: "CHOICE_ALREADY_LOCKED", status: 409 };
  if (Date.now() > trial.deadlineAt) return { error: "CHOICE_DEADLINE_PASSED", status: 409 };

  const choiceAt = Date.now();
  const update = { choice, choiceAt, reactionTimeMs: choiceAt - trial.startedAt };
  await updateTrialDoc(trialId, update);
  return { trial: { ...trial, ...update } };
}

export async function drawStimulus({ trialId }) {
  const trial = await getTrialDoc(trialId);
  if (!trial) return { error: "TRIAL_NOT_FOUND", status: 404 };
  if (!trial.isValid) return { error: "TRIAL_INVALIDATED", status: 409 };
  const now = Date.now();
  if (now < trial.deadlineAt) {
    return { error: "DRAW_TOO_EARLY", status: 425, retryAfterMs: trial.deadlineAt - now };
  }

  if (!trial.outcome) {
    const outcome = randomInt(0, 2) === 0 ? "CALM" : "INTENSE";
    const pool = outcome === "CALM" ? CALM_IMAGES : getIntensePool(trial.intensityLevel);
    const alreadySeen = new Set(await getSessionStimulusIds(trial.sessionId));
    const unused = pool.filter(id => !alreadySeen.has(id));
    if (!unused.length) return { error: "STIMULUS_POOL_EXHAUSTED", status: 409 };
    const stimulusId = unused[randomInt(0, unused.length)];
    const update = {
      outcome,
      stimulusId,
      stimulusIntensityLevel: outcome === "INTENSE" ? getIntensityLevel(stimulusId) : 0,
      randomizedAt: Date.now(),
    };
    await updateTrialDoc(trialId, update);
    Object.assign(trial, update);
  }

  return { trial };
}

export async function invalidateTrial({ trialId, reason = "VISIBILITY_INTERRUPTED" }) {
  const trial = await getTrialDoc(trialId);
  if (!trial) return { error: "TRIAL_NOT_FOUND", status: 404 };
  const update = {
    isValid: false,
    invalidReason: reason,
    visibilityInterrupted: reason === "VISIBILITY_INTERRUPTED",
  };
  await updateTrialDoc(trialId, update);
  return { trial: { ...trial, ...update } };
}
