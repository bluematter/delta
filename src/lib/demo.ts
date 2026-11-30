import type { Outline } from "./types";

// Demo mode: start the server with DELTA_DEMO=1 and every outline and image comes
// from this file and public/demo. No keys, no network, same result every run.
// Used for screenshots, screen recordings and trying the UI offline.
export const isDemo = () => process.env.DELTA_DEMO === "1";

export const DEMO_PROMPT = "Series A pitch for a coffee subscription startup";

export const DEMO_IMAGES: Record<string, string> = {
  beans: "/demo/beans.svg",
  cup: "/demo/cup.svg",
  bags: "/demo/bags.svg",
  box: "/demo/box.svg",
};

export function demoImageFor(prompt: string): string {
  const p = prompt.toLowerCase();
  if (/box|doorstep|delivery/.test(p)) return DEMO_IMAGES.box;
  if (/shelf|bags|roastery/.test(p)) return DEMO_IMAGES.bags;
  if (/cup|latte|mug/.test(p)) return DEMO_IMAGES.cup;
  return DEMO_IMAGES.beans;
}

export const DEMO_OUTLINE: Outline = {
  title: "Morrow Coffee: Series A",
  slides: [
    {
      layout: "title",
      title: "Fresh coffee, on your rhythm",
      subtitle: "Morrow Coffee. Series A, 2026.",
      bullets: [],
      notes: "Thanks for the time. Morrow roasts to order and ships on a schedule each customer sets. Today I will show why that works and what the money is for.",
      imagePrompt: "Overhead shot of dark roasted coffee beans, warm side light",
    },
    {
      layout: "image-left",
      title: "Grocery coffee is stale before you open it",
      subtitle: "",
      bullets: [
        "The average bag sits 94 days between roast and cup",
        "Flavor peaks in the first three weeks",
        "Specialty roasters cannot reach most homes",
      ],
      notes: "Most people have never tasted coffee at its peak. The supply chain is built for shelf life, not flavor.",
      imagePrompt: "Top down latte on a stone counter with scattered beans",
    },
    {
      layout: "cards",
      title: "How Morrow works",
      subtitle: "",
      bullets: [
        "Match: A five question quiz picks your roast profile",
        "Roast: Beans leave our roaster within 48 hours",
        "Deliver: Weekly, every two weeks or monthly. Skip anytime",
      ],
      notes: "Three steps. The quiz sets the profile, we roast that week, and the bag lands while it is still at its best.",
      imagePrompt: "",
    },
    {
      layout: "image-full",
      title: "Roasted Tuesday. In your cup Thursday.",
      subtitle: "Our Oakland roastery ships 18,000 bags a week.",
      bullets: [],
      notes: "We own the roaster, which is why the 48 hour promise holds. It is also our margin advantage.",
      imagePrompt: "Roastery shelf lined with kraft coffee bags, warm light",
    },
    {
      layout: "stat",
      title: "$4.2M",
      subtitle: "Annual run rate, up 3.1x year over year",
      bullets: ["38,000 active subscribers", "118% net revenue retention", "4.5 month CAC payback"],
      notes: "Revenue has tripled in a year with modest paid spend. Retention above 100 percent means existing subscribers grow on their own.",
      imagePrompt: "",
    },
    {
      layout: "image-right",
      title: "Growth comes from the kitchen table",
      subtitle: "",
      bullets: [
        "71% of new subscribers come from referrals",
        "Gift boxes convert at 2x the site average",
        "Churn fell to 3.8% a month after the quiz launch",
      ],
      notes: "People share the box. Most of our growth is word of mouth, and gifting is the best performing door in.",
      imagePrompt: "Open subscription box on an oak floor with two coffee bags",
    },
    {
      layout: "quote",
      title: "It is the only subscription I have never paused.",
      subtitle: "Dana K., subscriber since 2023",
      bullets: [],
      notes: "We hear some version of this every week in support tickets and reviews.",
      imagePrompt: "",
    },
    {
      layout: "bullets",
      title: "Raising $12M to own the morning",
      subtitle: "",
      bullets: [
        "Second roastery on the East Coast, two day delivery nationwide",
        "Office and cafe channel, piloting with 40 accounts",
        "Retail bags in 400 grocery stores by end of 2027",
        "18 months of runway to profitability",
      ],
      notes: "The raise funds capacity and two new channels. Each one reuses the same roasting advantage.",
      imagePrompt: "",
    },
  ],
};
