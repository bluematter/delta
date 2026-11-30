import { DEMO_OUTLINE, isDemo } from "../demo";
import type { OutlineProvider } from "./provider";

// Deterministic outline for DELTA_DEMO=1. Waits a beat so the loading state is visible.
export const demoOutlineProvider: OutlineProvider = {
  id: "demo",
  isConfigured: isDemo,
  async generateOutline() {
    await new Promise((r) => setTimeout(r, 1600));
    return structuredClone(DEMO_OUTLINE);
  },
};
