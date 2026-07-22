// Firestore access over the plain REST API, deliberately dependency-free.
// This avoids shipping firebase-admin, which Next 16's Turbopack production
// build (used by Firebase Hosting's framework integration) fails to resolve
// as an external module. Nothing here is imported from node_modules, so there
// is no external package for the bundler to mangle.
//
// Auth + project id come from the Cloud Run metadata server at runtime, so no
// service-account key is stored. For local dev, set FIRESTORE_EMULATOR_HOST to
// point at the Firestore emulator (no token needed there).

import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const METADATA_BASE = "http://metadata.google.internal/computeMetadata/v1";
const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST;

let cachedProjectId;
let cachedToken; // { value, expiresAt }

async function metadata(path) {
  const res = await fetch(`${METADATA_BASE}/${path}`, {
    headers: { "Metadata-Flavor": "Google" },
  });
  if (!res.ok) throw new Error(`metadata ${path} failed: ${res.status}`);
  return res;
}

async function getProjectId() {
  if (cachedProjectId) return cachedProjectId;
  cachedProjectId =
    process.env.GCLOUD_PROJECT ||
    process.env.GOOGLE_CLOUD_PROJECT ||
    (process.env.FIREBASE_CONFIG && JSON.parse(process.env.FIREBASE_CONFIG).projectId);
  if (!cachedProjectId) {
    cachedProjectId = (await (await metadata("project/project-id")).text()).trim();
  }
  return cachedProjectId;
}

async function getToken() {
  if (emulatorHost) return null;
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.value;
  let body;
  try {
    // Deployed environment: the Cloud Run metadata server issues the token.
    body = await (await metadata("instance/service-accounts/default/token")).json();
  } catch {
    // Local dev: fall back to gcloud Application Default Credentials.
    body = await getAdcToken();
  }
  cachedToken = { value: body.access_token, expiresAt: Date.now() + body.expires_in * 1000 };
  return cachedToken.value;
}

// Local dev only: exchange gcloud ADC (a user login) for an access token,
// so `next dev` can talk to the real Firestore without a service-account key.
// Set up once with: gcloud auth application-default login
async function getAdcToken() {
  const credsPath =
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
    join(homedir(), ".config", "gcloud", "application_default_credentials.json");
  let creds;
  try {
    creds = JSON.parse(readFileSync(credsPath, "utf8"));
  } catch {
    throw new Error(
      "No Firestore credentials. Deployed app uses the metadata server; " +
        "for local dev run: gcloud auth application-default login",
    );
  }
  if (!creds.refresh_token) {
    throw new Error("Unsupported ADC type; run: gcloud auth application-default login");
  }
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: creds.client_id,
      client_secret: creds.client_secret,
      refresh_token: creds.refresh_token,
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) throw new Error(`ADC token exchange ${res.status}: ${await res.text()}`);
  return res.json();
}

async function baseUrl() {
  const projectId = await getProjectId();
  const host = emulatorHost ? `http://${emulatorHost}` : "https://firestore.googleapis.com";
  return `${host}/v1/projects/${projectId}/databases/(default)/documents`;
}

async function authHeaders() {
  const token = await getToken();
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function toValue(v) {
  if (v === null) return { nullValue: null };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") {
    return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  }
  return { stringValue: String(v) };
}

function toFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    fields[k] = toValue(v);
  }
  return fields;
}

function fromValue(v) {
  if ("nullValue" in v) return null;
  if ("booleanValue" in v) return v.booleanValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("stringValue" in v) return v.stringValue;
  return null;
}

function fromDoc(doc) {
  const out = {};
  for (const [k, v] of Object.entries(doc.fields ?? {})) out[k] = fromValue(v);
  return out;
}

// Create a document with a known id. Fails (409) if it already exists.
export async function createTrialDoc(id, data) {
  const res = await fetch(`${await baseUrl()}/trials?documentId=${id}`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({ fields: toFields(data) }),
  });
  if (!res.ok) throw new Error(`createTrialDoc ${res.status}: ${await res.text()}`);
}

export async function getTrialDoc(id) {
  const res = await fetch(`${await baseUrl()}/trials/${id}`, { headers: await authHeaders() });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`getTrialDoc ${res.status}: ${await res.text()}`);
  return fromDoc(await res.json());
}

// Partial update: only the fields in `partial` are written (via updateMask).
export async function updateTrialDoc(id, partial) {
  const mask = Object.keys(partial)
    .map(k => `updateMask.fieldPaths=${encodeURIComponent(k)}`)
    .join("&");
  const res = await fetch(`${await baseUrl()}/trials/${id}?${mask}`, {
    method: "PATCH",
    headers: await authHeaders(),
    body: JSON.stringify({ fields: toFields(partial) }),
  });
  if (!res.ok) throw new Error(`updateTrialDoc ${res.status}: ${await res.text()}`);
}

// stimulusId values already assigned in this session (for de-duplication).
export async function getSessionStimulusIds(sessionId) {
  const res = await fetch(`${await baseUrl()}:runQuery`, {
    method: "POST",
    headers: await authHeaders(),
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "trials" }],
        where: {
          fieldFilter: {
            field: { fieldPath: "sessionId" },
            op: "EQUAL",
            value: { stringValue: sessionId },
          },
        },
        select: { fields: [{ fieldPath: "stimulusId" }] },
      },
    }),
  });
  if (!res.ok) throw new Error(`getSessionStimulusIds ${res.status}: ${await res.text()}`);
  const rows = await res.json();
  return rows
    .filter(row => row.document)
    .map(row => fromDoc(row.document).stimulusId)
    .filter(Boolean);
}
