import { hash } from "./ids";

export type Theme = {
  id: string;
  name: string;
  // Short line shown in the theme gallery.
  pairing: string;
  dark: boolean;
  bg: string;
  bgImage: string;
  surface: string;
  line: string;
  text: string;
  muted: string;
  accent: string;
  accent2: string;
  // Text color that sits on the accent.
  onAccent: string;
  headingFont: string;
  bodyFont: string;
  headingWeight: number;
  headingTracking: string;
  // Serif display faces read small, so they get a size bump.
  headingScale: number;
  // Plain font names for PPTX export (no CSS fallbacks).
  pptx: { heading: string; body: string };
  placeholder: string[];
};

export const THEMES: Theme[] = [
  {
    id: "paper",
    name: "Paper",
    pairing: "Instrument Serif and Geist",
    dark: false,
    bg: "#f5f1ea",
    bgImage: "radial-gradient(90% 70% at 100% 0%, #efe7da 0%, transparent 60%)",
    surface: "#fffdf9",
    line: "rgba(25,23,20,0.12)",
    text: "#191714",
    muted: "#6e665c",
    accent: "#e2491f",
    accent2: "#1f3a2e",
    onAccent: "#fffdf9",
    headingFont: "'Instrument Serif', Georgia, serif",
    bodyFont: "'Geist', system-ui, sans-serif",
    headingWeight: 400,
    headingTracking: "-0.015em",
    headingScale: 1.18,
    pptx: { heading: "Georgia", body: "Calibri" },
    placeholder: ["#f2cdb0", "#e2491f", "#1f3a2e", "#f5f1ea"],
  },
  {
    id: "midnight",
    name: "Signal",
    pairing: "Bricolage Grotesque and Geist",
    dark: true,
    bg: "#0b0c0f",
    bgImage: "radial-gradient(70% 60% at 100% 0%, rgba(200,242,92,0.09) 0%, transparent 60%)",
    surface: "#15171c",
    line: "rgba(242,242,238,0.12)",
    text: "#f2f2ee",
    muted: "#8e9099",
    accent: "#c8f25c",
    accent2: "#7fe3c4",
    onAccent: "#0b0c0f",
    headingFont: "'Bricolage Grotesque', system-ui, sans-serif",
    bodyFont: "'Geist', system-ui, sans-serif",
    headingWeight: 650,
    headingTracking: "-0.035em",
    headingScale: 1,
    pptx: { heading: "Segoe UI Semibold", body: "Segoe UI" },
    placeholder: ["#1d2a12", "#c8f25c", "#7fe3c4", "#0b0c0f"],
  },
  {
    id: "ember",
    name: "Roast",
    pairing: "Fraunces and Geist",
    dark: true,
    bg: "#1a120d",
    bgImage: "radial-gradient(80% 70% at 0% 0%, rgba(244,162,76,0.14) 0%, transparent 60%)",
    surface: "#251a13",
    line: "rgba(247,235,221,0.13)",
    text: "#f7ebdd",
    muted: "#b79e86",
    accent: "#f4a24c",
    accent2: "#e2603b",
    onAccent: "#1a120d",
    headingFont: "'Fraunces', Georgia, serif",
    bodyFont: "'Geist', system-ui, sans-serif",
    headingWeight: 400,
    headingTracking: "-0.02em",
    headingScale: 1.04,
    pptx: { heading: "Georgia", body: "Calibri" },
    placeholder: ["#5a2d14", "#f4a24c", "#e2603b", "#1a120d"],
  },
  {
    id: "glacier",
    name: "Cobalt",
    pairing: "Inter Tight",
    dark: false,
    bg: "#eef2f6",
    bgImage: "linear-gradient(160deg, #f6f9fb 0%, #e6edf3 100%)",
    surface: "#ffffff",
    line: "rgba(14,27,44,0.1)",
    text: "#0e1b2c",
    muted: "#5a6b7e",
    accent: "#2b59ff",
    accent2: "#12b5a6",
    onAccent: "#ffffff",
    headingFont: "'Inter Tight', system-ui, sans-serif",
    bodyFont: "'Inter Tight', system-ui, sans-serif",
    headingWeight: 700,
    headingTracking: "-0.04em",
    headingScale: 1,
    pptx: { heading: "Arial", body: "Arial" },
    placeholder: ["#c9d6ff", "#2b59ff", "#12b5a6", "#eef2f6"],
  },
];

export const DEFAULT_THEME_ID = "paper";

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
