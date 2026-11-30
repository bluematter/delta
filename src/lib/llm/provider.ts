import type { Outline, OutlineRequest } from "../types";

// Any LLM backend implements this. Add a file next to anthropic.ts and register it in index.ts.
export interface OutlineProvider {
  id: string;
  isConfigured(): boolean;
  generateOutline(req: OutlineRequest): Promise<Outline>;
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public status = 500,
  ) {
    super(message);
  }
}
