import Anthropic from "@anthropic-ai/sdk";
import { normalizeOutline, OUTLINE_SCHEMA, outlineSystemPrompt } from "../outline";
import { ProviderError, type OutlineProvider } from "./provider";

const DEFAULT_MODEL = "claude-sonnet-5-5";

export const anthropicProvider: OutlineProvider = {
  id: "anthropic",

  isConfigured() {
    return Boolean(process.env.ANTHROPIC_API_KEY);
  },

  async generateOutline({ input, slideCount }) {
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    try {
      const response = await client.beta.messages.create({
        model: process.env.ANTHROPIC_MODEL || DEFAULT_MODEL,
        max_tokens: 16000,
        // If the model declines, the API retries on a fallback model in the same call.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: {
          effort: "medium",
          format: { type: "json_schema", schema: OUTLINE_SCHEMA as unknown as Record<string, unknown> },
        },
        system: outlineSystemPrompt(slideCount),
        messages: [
          {
            role: "user",
            content: `Make a ${slideCount} slide deck from this topic or these notes:\n\n<input>\n${input}\n</input>`,
          },
        ],
      });

      if (response.stop_reason === "refusal") {
        throw new ProviderError("The model declined this request. Try rephrasing the topic.", 422);
      }
      if (response.stop_reason === "max_tokens") {
        throw new ProviderError("The outline was cut off. Try fewer slides.", 502);
      }
      const text = response.content.map((b) => (b.type === "text" ? b.text : "")).join("");
      return normalizeOutline(JSON.parse(text));
    } catch (err) {
      if (err instanceof ProviderError) throw err;
      if (err instanceof Anthropic.AuthenticationError) throw new ProviderError("ANTHROPIC_API_KEY was rejected.", 401);
      if (err instanceof Anthropic.RateLimitError) throw new ProviderError("Rate limited. Try again in a minute.", 429);
      if (err instanceof Anthropic.APIError) throw new ProviderError(`Model API error: ${err.message}`, 502);
      if (err instanceof SyntaxError) throw new ProviderError("The model returned invalid JSON. Try again.", 502);
      throw err;
    }
  },
};
