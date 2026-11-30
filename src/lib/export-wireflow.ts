import { BRAND, WIREFLOW } from "./brand";
import { downloadText, slugify } from "./storage";
import type { Deck } from "./types";

// Placeholder for "Open in Wireflow". Board import on the Wireflow side is not live
// yet, so for now this saves a file in the shape that import will read.
export function exportForWireflow(deck: Deck) {
  const payload = {
    format: `${BRAND.storagePrefix}-deck`,
    version: 1,
    target: "wireflow-board",
    note: `Board import in ${WIREFLOW.name} is coming. Keep this file; it will open there as a board with one node per slide.`,
    deck,
  };
  downloadText(`${slugify(deck.title)}.wireflow.json`, JSON.stringify(payload, null, 2));
}
