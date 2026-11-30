import { NextResponse } from "next/server";
import { getOutlineProvider } from "@/lib/llm";
import { getMediaProvider } from "@/lib/media";

export const dynamic = "force-dynamic";

// Tells the client which features have keys behind them. Never returns the keys.
export function GET() {
  return NextResponse.json({
    outline: getOutlineProvider()?.id ?? null,
    images: getMediaProvider("image")?.id ?? null,
  });
}
