import { anthropicProvider } from "./anthropic";
import { demoOutlineProvider } from "./demo";
import type { OutlineProvider } from "./provider";

// Demo comes first so DELTA_DEMO=1 never spends a real key.
const providers: OutlineProvider[] = [demoOutlineProvider, anthropicProvider];

export function getOutlineProvider(): OutlineProvider | null {
  const wanted = process.env.OUTLINE_PROVIDER;
  const pool = wanted ? providers.filter((p) => p.id === wanted) : providers;
  return pool.find((p) => p.isConfigured()) ?? null;
}

export { ProviderError } from "./provider";
