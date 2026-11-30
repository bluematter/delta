import { NextResponse } from "next/server";
import { getMediaProvider, type MediaKind } from "@/lib/media";

export const maxDuration = 120;

const KINDS: MediaKind[] = ["image", "video", "voice"];

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { prompt?: unknown; kind?: unknown };
  const kind = KINDS.includes(body.kind as MediaKind) ? (body.kind as MediaKind) : "image";
  const prompt = typeof body.prompt === "string" ? body.prompt.trim().slice(0, 1000) : "";
  if (!prompt) return NextResponse.json({ error: "Missing prompt." }, { status: 400 });

  const provider = getMediaProvider(kind);
  if (!provider) {
    return NextResponse.json({ error: `No ${kind} provider configured. Set WIREFLOW_API_KEY.` }, { status: 501 });
  }

  try {
    const result = await provider.generate({ kind, prompt, aspect: "16:9" });
    return NextResponse.json({ ...result, provider: provider.id });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Generation failed." }, { status: 502 });
  }
}
