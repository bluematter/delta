import { NextResponse } from "next/server";
import { getOutlineProvider, ProviderError } from "@/lib/llm";
import { MAX_SLIDES, MIN_SLIDES } from "@/lib/outline";

export const maxDuration = 120;

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { input?: unknown; slideCount?: unknown };
  const input = typeof body.input === "string" ? body.input.trim().slice(0, 20_000) : "";
  const count = Math.round(Number(body.slideCount) || 8);
  const slideCount = Math.min(MAX_SLIDES, Math.max(MIN_SLIDES, count));

  if (!input) return NextResponse.json({ error: "Add a topic or some notes first." }, { status: 400 });

  const provider = getOutlineProvider();
  if (!provider) {
    return NextResponse.json(
      { error: "No model is configured. Set ANTHROPIC_API_KEY in .env.local, or open the sample deck." },
      { status: 501 },
    );
  }

  try {
    const outline = await provider.generateOutline({ input, slideCount });
    return NextResponse.json({ outline });
  } catch (err) {
    const status = err instanceof ProviderError ? err.status : 500;
    const message = err instanceof Error ? err.message : "Outline failed.";
    return NextResponse.json({ error: message }, { status });
  }
}
