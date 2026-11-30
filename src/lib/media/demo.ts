import { demoImageFor, isDemo } from "../demo";
import type { MediaProvider } from "./provider";

// Local placeholder photos for DELTA_DEMO=1. Never calls the network.
export const demoMediaProvider: MediaProvider = {
  id: "demo",
  label: "Wireflow (demo)",
  kinds: ["image"],
  isConfigured: isDemo,
  async generate(req) {
    await new Promise((r) => setTimeout(r, 900 + (req.prompt.length % 7) * 150));
    return { url: demoImageFor(req.prompt), kind: "image" };
  },
};
