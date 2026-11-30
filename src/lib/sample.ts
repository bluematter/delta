import { BRAND } from "./brand";
import { outlineToDeck } from "./outline";
import type { Deck } from "./types";

// Shown when no API key is set. Uses every layout so each feature can be tried.
export function sampleDeck(themeId = "midnight"): Deck {
  const deck = outlineToDeck(
    {
      title: "Coffee, Explained",
      slides: [
        {
          layout: "title",
          title: "Coffee, Explained",
          subtitle: `A sample deck made with ${BRAND.name}. Click any text to edit it.`,
          bullets: [],
          notes:
            "This is the built-in sample. Every slide here can be edited in place. Press the Present button or the P key to try present mode, then use the arrow keys.",
          imagePrompt: "",
        },
        {
          layout: "bullets",
          title: "Why coffee tastes the way it does",
          subtitle: "",
          bullets: [
            "Origin sets the flavor ceiling",
            "Roast trades fruit for body",
            "Grind size controls extraction speed",
            "Water is 98 percent of the cup",
          ],
          notes:
            "Four things decide most of what ends up in the cup. The beans set the limit, and everything after that either reaches it or falls short.",
          imagePrompt: "",
        },
        {
          layout: "image-right",
          title: "From cherry to bean",
          subtitle: "",
          bullets: ["Picked by hand at peak ripeness", "Washed, natural or honey processed", "Dried for one to three weeks"],
          notes:
            "Coffee starts as the seed of a red fruit. How the fruit is removed changes the taste more than most people expect.",
          imagePrompt: "Close up of ripe red coffee cherries on a branch, soft morning light, shallow depth of field",
        },
        {
          layout: "section",
          title: "Part two: brewing",
          subtitle: "Same beans, very different cups",
          bullets: [],
          notes: "Now that we know where flavor comes from, here is how brewing pulls it out.",
          imagePrompt: "",
        },
        {
          layout: "image-left",
          title: "Pour over vs. espresso",
          subtitle: "",
          bullets: ["Pour over: gravity, 3 minutes, clean and bright", "Espresso: pressure, 30 seconds, dense and sweet"],
          notes:
            "Both methods use the same beans. The difference is time and pressure, which changes what dissolves and how much.",
          imagePrompt: "Overhead view of a glass pour over brewer next to a small espresso cup on a wooden counter, warm tones",
        },
        {
          layout: "stat",
          title: "18 to 22%",
          subtitle: "The extraction range most brewers aim for",
          bullets: ["Below it tastes sour and thin", "Above it tastes bitter and dry"],
          notes:
            "Extraction is the share of the ground coffee that ends up dissolved in the cup. This range is a rule of thumb, not a law, but it explains most bad cups.",
          imagePrompt: "",
        },
        {
          layout: "quote",
          title: "Taste first, then measure.",
          subtitle: "Advice every barista hears in week one",
          bullets: [],
          notes: "Numbers help you repeat a good cup. They do not tell you what a good cup is. Your tongue does.",
          imagePrompt: "",
        },
        {
          layout: "bullets",
          title: "Try this deck's features",
          subtitle: "",
          bullets: [
            "Drag slides in the left rail to reorder",
            "Switch themes from the top bar",
            "Export to PDF or PPTX",
            "Save as JSON and import it later",
          ],
          notes: "Everything is stored in your browser. Nothing leaves your machine unless you add API keys.",
          imagePrompt: "",
        },
      ],
    },
    themeId,
  );
  return deck;
}
