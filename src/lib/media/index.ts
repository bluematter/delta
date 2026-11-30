import type { MediaKind, MediaProvider } from "./provider";
import { demoMediaProvider } from "./demo";
import { wireflowProvider } from "./wireflow";

// Wireflow is the default. Add other providers here; the first configured one that
// supports the requested kind wins, unless MEDIA_PROVIDER pins one.
const providers: MediaProvider[] = [demoMediaProvider, wireflowProvider];

export function getMediaProvider(kind: MediaKind): MediaProvider | null {
  const wanted = process.env.MEDIA_PROVIDER;
  const pool = wanted ? providers.filter((p) => p.id === wanted) : providers;
  return pool.find((p) => p.isConfigured() && p.kinds.includes(kind)) ?? null;
}

export type { MediaKind, MediaProvider, MediaRequest, MediaResult } from "./provider";
