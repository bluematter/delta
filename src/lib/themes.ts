import { hash } from "./ids";

export type Theme = {
  id: string;
  name: string;
  dark: boolean;
  bg: string;
  bgImage: string;
  surface: string;
  text: string;
  muted: string;
  accent: string;
  accent2: string;
  headingFont: string;
  bodyFont: string;
  headingWeight: number;
  // Plain font names for PPTX export (no CSS fallbacks).
  pptx: { heading: string; body: string };
  placeholder: string[];
};

export const THEMES: Theme[] = [
  {
    id: "paper",
    name: "Paper",
    dark: false,
    bg: "#f6f2ea",
    bgImage: "radial-gradient(120% 90% at 100% 0%, #efe6d6 0%, transparent 60%)",
    surface: "#ffffff",
    text: "#1f1c17",
    muted: "#6b6358",
    accent: "#c2410c",
    accent2: "#a16207",
    headingFont: "'Fraunces', Georgia, serif",
    bodyFont: "'Inter', system-ui, sans-serif",
    headingWeight: 600,
    pptx: { heading: "Georgia", body: "Calibri" },
    placeholder: ["#f4c9a8", "#e7895f", "#9a3412", "#fde7c8"],
  },
  {
    id: "midnight",
    name: "Midnight",
    dark: true,
    bg: "#0b0f1a",
    bgImage:
      "radial-gradient(80% 70% at 85% 10%, rgba(99,102,241,0.28) 0%, transparent 60%), radial-gradient(60% 60% at 0% 100%, rgba(168,85,247,0.18) 0%, transparent 60%)",
    surface: "#141a2a",
    text: "#e8ecf6",
    muted: "#98a2b8",
    accent: "#8ea2ff",
    accent2: "#c084fc",
    headingFont: "'Space Grotesk', system-ui, sans-serif",
    bodyFont: "'Inter', system-ui, sans-serif",
    headingWeight: 600,
    pptx: { heading: "Segoe UI Semibold", body: "Segoe UI" },
    placeholder: ["#312e81", "#6366f1", "#a855f7", "#0b0f1a"],
  },
  {
    id: "ember",
    name: "Ember",
    dark: true,
    bg: "#160d09",
    bgImage: "radial-gradient(90% 80% at 0% 0%, rgba(251,146,60,0.22) 0%, transparent 55%)",
    surface: "#21140e",
    text: "#fbefe6",
    muted: "#c3a796",
    accent: "#fb923c",
    accent2: "#fcd34d",
    headingFont: "'DM Serif Display', Georgia, serif",
    bodyFont: "'DM Sans', system-ui, sans-serif",
    headingWeight: 400,
    pptx: { heading: "Georgia", body: "Calibri" },
    placeholder: ["#7c2d12", "#ea580c", "#fbbf24", "#160d09"],
  },
  {
    id: "glacier",
    name: "Glacier",
    dark: false,
    bg: "#eef5f8",
    bgImage: "linear-gradient(160deg, #f5fafc 0%, #e3eef3 100%)",
    surface: "#ffffff",
    text: "#0c2230",
    muted: "#4d6675",
    accent: "#0f9b9a",
    accent2: "#2563eb",
    headingFont: "'Manrope', system-ui, sans-serif",
    bodyFont: "'Manrope', system-ui, sans-serif",
    headingWeight: 700,
    pptx: { heading: "Arial", body: "Arial" },
    placeholder: ["#99f6e4", "#22d3ee", "#2563eb", "#e0f2fe"],
  },
];

export const DEFAULT_THEME_ID = "midnight";

export function getTheme(id: string | undefined): Theme {
  return THEMES.find((t) => t.id === id) ?? THEMES.find((t) => t.id === DEFAULT_THEME_ID)!;
}

// A stable gradient for slides without a generated image, seeded by the prompt.
export function placeholderGradient(theme: Theme, seed: string): string {
  const h = hash(seed || "delta");
  const [a, b, c, d] = theme.placeholder;
  const angle = h % 360;
  const x = 20 + (h % 60);
  const y = 20 + ((h >> 8) % 60);
  return [
    `radial-gradient(60% 70% at ${x}% ${y}%, ${c} 0%, transparent 70%)`,
    `radial-gradient(50% 60% at ${100 - x}% ${100 - y}%, ${b} 0%, transparent 70%)`,
    `linear-gradient(${angle}deg, ${a} 0%, ${d} 100%)`,
  ].join(", ");
}
