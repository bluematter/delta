export const LAYOUTS = ["title", "section", "bullets", "cards", "image-right", "image-left", "image-full", "quote", "stat"] as const;

export const IMAGE_LAYOUTS: Layout[] = ["image-right", "image-left", "image-full"];

// Title slides can carry an image too; it renders as a split cover.
export function wantsImage(slide: { layout: Layout; image?: SlideImage }): boolean {
  return IMAGE_LAYOUTS.includes(slide.layout) || (slide.layout === "title" && Boolean(slide.image));
}
export type Layout = (typeof LAYOUTS)[number];

export type SlideImage = {
  prompt: string;
  url?: string;
};

export type Slide = {
  id: string;
  layout: Layout;
  title: string;
  subtitle?: string;
  bullets: string[];
  notes: string;
  image?: SlideImage;
};

export type Deck = {
  id: string;
  title: string;
  themeId: string;
  slides: Slide[];
  createdAt: number;
  updatedAt: number;
  version: 1;
};

export type OutlineRequest = {
  input: string;
  slideCount: number;
};

export type OutlineSlide = {
  title: string;
  subtitle: string;
  bullets: string[];
  notes: string;
  layout: Layout;
  imagePrompt: string;
};

export type Outline = {
  title: string;
  slides: OutlineSlide[];
};

export const LAYOUT_LABELS: Record<Layout, string> = {
  title: "Cover",
  section: "Section",
  bullets: "List",
  cards: "Cards",
  "image-right": "Image right",
  "image-left": "Image left",
  "image-full": "Full bleed",
  quote: "Quote",
  stat: "Big number",
};

