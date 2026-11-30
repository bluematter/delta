export const LAYOUTS = ["title", "section", "bullets", "image-right", "image-left", "quote", "stat"] as const;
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
