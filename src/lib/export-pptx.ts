import type PptxGenJS from "pptxgenjs";
import { BRAND } from "./brand";
import { slugify } from "./storage";
import { getTheme, type Theme } from "./themes";
import type { Deck, Slide } from "./types";

const W = 13.333;
const H = 7.5;
const PAD = 0.7;

const hex = (c: string) => c.replace("#", "").slice(0, 6);

async function toDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

async function addImage(pptx: PptxGenJS, s: PptxGenJS.Slide, slide: Slide, theme: Theme, x: number, y: number, w: number, h: number) {
  const data = slide.image?.url ? await toDataUrl(slide.image.url) : null;
  if (data) {
    s.addImage({ data, x, y, w, h, sizing: { type: "cover", w, h } });
    return;
  }
  // Gradients do not survive PPTX, so placeholders become two layered accent blocks.
  s.addShape(pptx.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.15, fill: { color: hex(theme.placeholder[0]) }, line: { type: "none" } });
  s.addShape(pptx.ShapeType.ellipse, {
    x: x + w * 0.35,
    y: y + h * 0.15,
    w: w * 0.55,
    h: w * 0.55,
    fill: { color: hex(theme.placeholder[2]), transparency: 35 },
    line: { type: "none" },
  });
}

function bulletRuns(slide: Slide, theme: Theme, size: number) {
  return slide.bullets.map((b) => ({
    text: b,
    options: { bullet: { indent: 18 }, color: hex(theme.text), fontSize: size, paraSpaceAfter: 10 },
  }));
}

export async function exportPptx(deck: Deck) {
  const { default: Pptx } = await import("pptxgenjs");
  const pptx = new Pptx();
  const theme = getTheme(deck.themeId);
  pptx.layout = "LAYOUT_WIDE";
  pptx.title = deck.title;
  pptx.company = BRAND.name;

  const head = { fontFace: theme.pptx.heading, color: hex(theme.text), bold: theme.headingWeight >= 600 };
  const body = { fontFace: theme.pptx.body, color: hex(theme.text) };
  const muted = { fontFace: theme.pptx.body, color: hex(theme.muted) };

  for (const slide of deck.slides) {
    const s = pptx.addSlide();
    s.background = { color: hex(theme.bg) };
    if (slide.notes) s.addNotes(slide.notes);

    switch (slide.layout) {
      case "image-full": {
        await addImage(pptx, s, slide, theme, 0, 0, W, H);
        s.addShape(pptx.ShapeType.rect, { x: 0, y: H * 0.45, w: W, h: H * 0.55, fill: { color: "000000", transparency: 45 }, line: { type: "none" } });
        s.addText(slide.title, { ...head, color: "FFFFFF", x: PAD, y: H - 3.1, w: W * 0.75, h: 1.8, fontSize: 44, valign: "bottom", fit: "shrink" });
        if (slide.subtitle) s.addText(slide.subtitle, { ...body, color: "EEEEEE", x: PAD, y: H - 1.25, w: W * 0.75, h: 0.6, fontSize: 18 });
        break;
      }
      case "cards": {
        s.addText(slide.title, { ...head, x: PAD, y: 0.6, w: W - PAD * 2, h: 1.1, fontSize: 34, valign: "top", fit: "shrink" });
        const n = Math.max(1, Math.min(4, slide.bullets.length));
        const gap = 0.3;
        const cw = (W - PAD * 2 - gap * (n - 1)) / n;
        slide.bullets.slice(0, 4).forEach((b, i) => {
          const x = PAD + i * (cw + gap);
          const at = b.indexOf(":");
          const label = at > 0 ? b.slice(0, at).trim() : "";
          const text = at > 0 ? b.slice(at + 1).trim() : b;
          s.addShape(pptx.ShapeType.roundRect, { x, y: 2.2, w: cw, h: 4.3, rectRadius: 0.12, fill: { color: hex(theme.surface) }, line: { color: hex(theme.muted), transparency: 75 } });
          s.addText(String(i + 1).padStart(2, "0"), { fontFace: theme.pptx.heading, color: hex(theme.accent), x: x + 0.3, y: 2.45, w: cw - 0.6, h: 0.7, fontSize: 26 });
          s.addText(
            [
              ...(label ? [{ text: label, options: { bold: true, fontSize: 18, color: hex(theme.text), breakLine: true } }] : []),
              { text, options: { fontSize: 14, color: hex(theme.muted) } },
            ],
            { fontFace: theme.pptx.body, x: x + 0.3, y: 4.2, w: cw - 0.6, h: 2.1, valign: "bottom" },
          );
        });
        break;
      }
      case "title":
        if (slide.image) {
          await addImage(pptx, s, slide, theme, W * 0.54, 0, W * 0.46, H);
          s.addShape(pptx.ShapeType.rect, { x: PAD, y: 2.4, w: 0.7, h: 0.07, fill: { color: hex(theme.accent) }, line: { type: "none" } });
          s.addText(slide.title, { ...head, x: PAD, y: 2.6, w: W * 0.54 - PAD - 0.4, h: 2, fontSize: 44, valign: "top", fit: "shrink" });
          if (slide.subtitle) s.addText(slide.subtitle, { ...muted, x: PAD, y: 4.7, w: W * 0.54 - PAD - 0.4, h: 0.8, fontSize: 18, valign: "top" });
          break;
        }
      // falls through
      case "section": {
        const big = slide.layout === "title";
        s.addShape(pptx.ShapeType.rect, { x: PAD, y: big ? 2.3 : 2.6, w: 0.9, h: 0.08, fill: { color: hex(theme.accent) }, line: { type: "none" } });
        s.addText(slide.title, { ...head, x: PAD, y: big ? 2.5 : 2.8, w: W - PAD * 2, h: 1.6, fontSize: big ? 48 : 40, valign: "top", fit: "shrink" });
        if (slide.subtitle) s.addText(slide.subtitle, { ...muted, x: PAD, y: big ? 4.2 : 4.3, w: W - PAD * 2, h: 1, fontSize: 20, valign: "top" });
        break;
      }
      case "quote": {
        s.addText("“", { fontFace: theme.pptx.heading, color: hex(theme.accent), x: PAD, y: 0.8, w: 1.5, h: 1.5, fontSize: 110 });
        s.addText(slide.title, { ...head, x: PAD + 0.4, y: 2.0, w: W - PAD * 2 - 0.8, h: 2.8, fontSize: 36, valign: "middle", fit: "shrink" });
        if (slide.subtitle) s.addText(`- ${slide.subtitle}`, { ...muted, x: PAD + 0.4, y: 5.0, w: W - PAD * 2, h: 0.6, fontSize: 18 });
        break;
      }
      case "stat": {
        s.addText(slide.title, { fontFace: theme.pptx.heading, color: hex(theme.accent), bold: true, x: PAD, y: 1.2, w: W - PAD * 2, h: 2, fontSize: 96 });
        if (slide.subtitle) s.addText(slide.subtitle, { ...body, x: PAD, y: 3.3, w: W - PAD * 2, h: 0.8, fontSize: 24 });
        if (slide.bullets.length) s.addText(bulletRuns(slide, theme, 18), { ...body, x: PAD, y: 4.3, w: W - PAD * 2, h: 2.4, valign: "top" });
        break;
      }
      case "image-right":
      case "image-left": {
        const imgW = W * 0.42;
        const imgX = slide.layout === "image-right" ? W - imgW - 0.4 : 0.4;
        const textX = slide.layout === "image-right" ? PAD : imgW + 0.4 + 0.6;
        const textW = W - imgW - 0.4 - PAD - 0.6;
        await addImage(pptx, s, slide, theme, imgX, 0.4, imgW, H - 0.8);
        s.addText(slide.title, { ...head, x: textX, y: 0.9, w: textW, h: 1.6, fontSize: 32, valign: "top", fit: "shrink" });
        if (slide.bullets.length) s.addText(bulletRuns(slide, theme, 18), { ...body, x: textX, y: 2.7, w: textW, h: 4, valign: "top" });
        break;
      }
      default: {
        s.addText(slide.title, { ...head, x: PAD, y: 0.6, w: W - PAD * 2, h: 1.2, fontSize: 34, valign: "top", fit: "shrink" });
        s.addShape(pptx.ShapeType.rect, { x: PAD, y: 1.85, w: 0.7, h: 0.06, fill: { color: hex(theme.accent) }, line: { type: "none" } });
        if (slide.bullets.length) s.addText(bulletRuns(slide, theme, 22), { ...body, x: PAD, y: 2.2, w: W - PAD * 2, h: 4.8, valign: "top" });
      }
    }
  }

  await pptx.writeFile({ fileName: `${slugify(deck.title)}.pptx` });
}
