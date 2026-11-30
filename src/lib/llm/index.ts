import { anthropicProvider } from "./anthropic";
import type { OutlineProvider } from "./provider";

const providers: OutlineProvider[] = [anthropicProvider];

export function getOutlineProvider(): OutlineProvider | null {
  const wanted = process.env.OUTLINE_PROVIDER;
  const pool = wanted ? providers.filter((p) => p.id === wanted) : providers;
  return pool.find((p) => p.isConfigured()) ?? null;
}

export { ProviderError } from "./provider";
