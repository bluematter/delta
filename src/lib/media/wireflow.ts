import type { MediaProvider } from "./provider";

// Slide media through the Wireflow public API (https://www.wireflow.ai/docs).
// POST /api/v1/generate starts a run, GET /api/v1/generate/{id} polls it.
const BASE = "https://www.wireflow.ai/api/v1";
const DEFAULT_IMAGE_MODEL = "flux-schnell";
const POLL_MS = 2000;
const TIMEOUT_MS = 90_000;
const DONE = new Set(["completed", "failed", "timeout", "cancelled"]);

type GenerateRun = {
  id: string;
  status: string;
  outputs?: string[];
  output?: Record<string, unknown>;
  error?: unknown;
};

function headers(): Record<string, string> {
  return {
    Authorization: `Bearer ${process.env.WIREFLOW_API_KEY}`,
    "Content-Type": "application/json",
  };
}

async function readData(res: Response): Promise<GenerateRun> {
  const body = (await res.json().catch(() => ({}))) as { data?: GenerateRun; error?: unknown };
  if (!res.ok || !body.data) {
    const detail = typeof body.error === "string" ? body.error : JSON.stringify(body.error ?? res.statusText);
    throw new Error(`Wireflow API ${res.status}: ${detail}`);
  }
  return body.data;
}

function firstUrl(run: GenerateRun): string | undefined {
  if (run.outputs?.length) return run.outputs[0];
  for (const key of ["images", "image", "video", "audio"]) {
    const v = run.output?.[key];
    if (typeof v === "string") return v;
    if (Array.isArray(v) && typeof v[0] === "string") return v[0];
  }
  return undefined;
}

async function run(model: string, input: Record<string, unknown>): Promise<string> {
  const start = await fetch(`${BASE}/generate`, {
    method: "POST",
    headers: { ...headers(), "Idempotency-Key": crypto.randomUUID() },
    body: JSON.stringify({ model, input }),
  });
  let current = await readData(start);
  const deadline = Date.now() + TIMEOUT_MS;

  while (!DONE.has(current.status)) {
    if (Date.now() > deadline) throw new Error("Generation timed out.");
    await new Promise((r) => setTimeout(r, POLL_MS));
    current = await readData(await fetch(`${BASE}/generate/${encodeURIComponent(current.id)}`, { headers: headers() }));
  }

  const url = firstUrl(current);
  if (current.status !== "completed" || !url) {
    throw new Error(`Generation ${current.status}${current.error ? `: ${JSON.stringify(current.error)}` : ""}`);
  }
  return url;
}

export const wireflowProvider: MediaProvider = {
  id: "wireflow",
  label: "Wireflow",
  // Video and voice run through the same endpoint with a different model slug.
  // They are not wired into the editor yet.
  kinds: ["image"],

  isConfigured() {
    return Boolean(process.env.WIREFLOW_API_KEY);
  },

  async generate(req) {
    if (req.kind !== "image") throw new Error(`Wireflow ${req.kind} is not wired up yet.`);
    const url = await run(process.env.WIREFLOW_IMAGE_MODEL || DEFAULT_IMAGE_MODEL, {
      prompt: `${req.prompt}. Wide ${req.aspect ?? "16:9"} composition, no text, no lettering.`,
    });
    return { url, kind: "image" };
  },
};
