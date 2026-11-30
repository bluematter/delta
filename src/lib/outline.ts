import { LAYOUTS, type Deck, type Layout, type Outline, type OutlineSlide } from "./types";
import { uid } from "./ids";

export const MIN_SLIDES = 3;
export const MAX_SLIDES = 20;

export const OUTLINE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title", "slides"],
  properties: {
    title: { type: "string" },
    slides: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "subtitle", "bullets", "notes", "layout", "imagePrompt"],
        properties: {
          title: { type: "string" },
          subtitle: { type: "string" },
          bullets: { type: "array", items: { type: "string" } },
          notes: { type: "string" },
          layout: { type: "string", enum: [...LAYOUTS] },
          imagePrompt: { type: "string" },
        },
      },
    },
  },
} as const;

export function outlineSystemPrompt(slideCount: number): string {
  return `You write presentation outlines. Return exactly ${slideCount} slides as JSON matching the schema.

Rules:
- Slide 1 uses layout "title": a short deck title and a one line subtitle, no bullets.
- Pick the layout that fits each slide's content:
  "section" for a divider between parts (title and subtitle only),
  "bullets" for 3 to 5 points,
  "cards" for 3 or 4 parallel ideas, each bullet written as "Short label: one line of detail",
  "image-right" or "image-left" for a point that benefits from a picture (2 to 4 bullets),
  "image-full" for one bold statement over a full-bleed picture (title and subtitle, no bullets),
  "quote" for one strong line (put the line in title, the source in subtitle),
  "stat" for one number that matters (number in title, what it means in subtitle, 1 to 3 bullets of context).
- Vary layouts across the deck. Avoid more than two "bullets" slides in a row.
- Bullets are short: under 12 words, no ending period, no nested lists.
- Speaker notes are 2 to 4 plain sentences the presenter can say out loud.
- imagePrompt describes a visual for the slide in one sentence (subject, mood, style, no text in the image). Leave it empty for "quote" and "section".
- Plain, specific language. No filler, no hype words, no em dashes.
- If the input is pasted notes, keep their facts and order. Do not invent numbers that are not in the notes; for "stat" slides without a real number, choose another layout.`;
}

function str(v: unknown, max = 400): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function layout(v: unknown): Layout {
  return LAYOUTS.includes(v as Layout) ? (v as Layout) : "bullets";
}

// Defensive parse: models and imported files can both hand us odd shapes.
export function normalizeOutline(raw: unknown): Outline {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const slides = Array.isArray(obj.slides) ? obj.slides : [];
  const out: OutlineSlide[] = slides.slice(0, MAX_SLIDES).map((s) => {
    const r = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
    return {
      title: str(r.title, 200) || "Untitled",
      subtitle: str(r.subtitle, 300),
      bullets: (Array.isArray(r.bullets) ? r.bullets : []).map((b) => str(b, 300)).filter(Boolean).slice(0, 8),
      notes: str(r.notes, 2000),
      layout: layout(r.layout),
      imagePrompt: str(r.imagePrompt, 500),
    };
  });
  if (out.length === 0) throw new Error("The outline came back empty.");
  return { title: str(obj.title, 200) || out[0].title, slides: out };
}

export function outlineToDeck(outline: Outline, themeId: string): Deck {
  const now = Date.now();
  return {
    id: uid("d_"),
    title: outline.title,
    themeId,
    createdAt: now,
    updatedAt: now,
    version: 1,
    slides: outline.slides.map((s) => ({
      id: uid("s_"),
      layout: s.layout,
      title: s.title,
      subtitle: s.subtitle || undefined,
      bullets: s.bullets,
      notes: s.notes,
      image: s.imagePrompt ? { prompt: s.imagePrompt } : undefined,
    })),
  };
}
