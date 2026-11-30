"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Present } from "@/components/Present";
import { SlideView } from "@/components/SlideView";
import { BRAND, WIREFLOW } from "@/lib/brand";
import { exportPptx } from "@/lib/export-pptx";
import { exportForWireflow } from "@/lib/export-wireflow";
import { uid } from "@/lib/ids";
import { downloadText, exportDeckJson, loadDeck, saveDeck, slugify } from "@/lib/storage";
import { getTheme, THEMES } from "@/lib/themes";
import { LAYOUTS, type Deck, type Layout, type Slide } from "@/lib/types";
import { requestImage, useAppConfig } from "@/lib/use-config";

const LAYOUT_LABELS: Record<Layout, string> = {
  title: "Title",
  section: "Section",
  bullets: "Bullets",
  "image-right": "Image right",
  "image-left": "Image left",
  quote: "Quote",
  stat: "Big number",
};

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

export default function DeckPage() {
  const { id } = useParams<{ id: string }>();
  const config = useAppConfig();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [missing, setMissing] = useState(false);
  const [active, setActive] = useState(0);
  const [presenting, setPresenting] = useState(false);
  const [menu, setMenu] = useState(false);
  const [toast, setToast] = useState("");
  const [busyImages, setBusyImages] = useState<Set<string>>(new Set());
  const [drag, setDrag] = useState<{ from: number; over: number; after: boolean } | null>(null);
  const autoImages = useRef(false);

  useEffect(() => {
    const d = loadDeck(id);
    if (d) setDeck(d);
    else setMissing(true);
  }, [id]);

  // Autosave, debounced.
  useEffect(() => {
    if (!deck) return;
    const t = setTimeout(() => saveDeck(deck), 300);
    return () => clearTimeout(t);
  }, [deck]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const update = useCallback((fn: (d: Deck) => Deck) => setDeck((d) => (d ? fn(d) : d)), []);

  const updateSlide = useCallback(
    (slideId: string, patch: Partial<Slide>) =>
      update((d) => ({ ...d, slides: d.slides.map((s) => (s.id === slideId ? { ...s, ...patch } : s)) })),
    [update],
  );

  const generateImage = useCallback(
    async (slide: Slide) => {
      const prompt = slide.image?.prompt || slide.title;
      setBusyImages((b) => new Set(b).add(slide.id));
      try {
        const url = await requestImage(prompt);
        updateSlide(slide.id, { image: { prompt, url } });
      } catch (err) {
        setToast(err instanceof Error ? err.message : "Image failed.");
      } finally {
        setBusyImages((b) => {
          const n = new Set(b);
          n.delete(slide.id);
          return n;
        });
      }
    },
    [updateSlide],
  );

  const generateAllImages = useCallback(
    async (d: Deck) => {
      const todo = d.slides.filter((s) => (s.layout === "image-right" || s.layout === "image-left") && !s.image?.url);
      if (todo.length === 0) return setToast("Every image slot already has an image.");
      // Three at a time keeps the API happy.
      for (let i = 0; i < todo.length; i += 3) await Promise.all(todo.slice(i, i + 3).map(generateImage));
    },
    [generateImage],
  );

  // Fresh decks from the home page ask for images with ?images=1.
  useEffect(() => {
    if (!deck || !config.images || autoImages.current) return;
    if (new URLSearchParams(window.location.search).get("images") !== "1") return;
    autoImages.current = true;
    window.history.replaceState(null, "", window.location.pathname);
    generateAllImages(deck);
  }, [deck, config.images, generateAllImages]);

  const slides = deck?.slides ?? [];
  const current = slides[Math.min(active, slides.length - 1)];

  const moveSlide = (from: number, to: number) =>
    update((d) => {
      const next = [...d.slides];
      const [s] = next.splice(from, 1);
      next.splice(to, 0, s);
      return { ...d, slides: next };
    });

  const addSlide = (after: number) => {
    const slide: Slide = { id: uid("s_"), layout: "bullets", title: "New slide", bullets: ["First point"], notes: "" };
    update((d) => {
      const next = [...d.slides];
      next.splice(after + 1, 0, slide);
      return { ...d, slides: next };
    });
    setActive(after + 1);
  };

  const duplicateSlide = (i: number) => {
    update((d) => {
      const next = [...d.slides];
      next.splice(i + 1, 0, { ...d.slides[i], id: uid("s_"), bullets: [...d.slides[i].bullets] });
      return { ...d, slides: next };
    });
    setActive(i + 1);
  };

  const removeSlide = (i: number) => {
    if (slides.length <= 1) return;
    update((d) => ({ ...d, slides: d.slides.filter((_, j) => j !== i) }));
    setActive((a) => Math.max(0, Math.min(a, slides.length - 2)));
  };

  const exitPresent = useCallback((i: number) => {
    setPresenting(false);
    setActive(i);
  }, []);

  // Editor shortcuts, ignored while typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (presenting || isTyping(e.target)) return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        setActive((a) => Math.min(slides.length - 1, a + 1));
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        setActive((a) => Math.max(0, a - 1));
      } else if (e.key === "p" || e.key === "P") {
        setPresenting(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [presenting, slides.length]);

  if (missing) {
    return (
      <main className="home">
        <div className="empty">
          This deck is not in this browser. <Link href="/">Back to {BRAND.name}</Link>
        </div>
      </main>
    );
  }
  if (!deck || !current) return null;

  const theme = getTheme(deck.themeId);
  const activeIndex = slides.indexOf(current);
  const hasImageSlot = current.layout === "image-right" || current.layout === "image-left";

  const runExport = async (kind: "pdf" | "pptx" | "json" | "wireflow") => {
    setMenu(false);
    if (kind === "pdf") {
      setToast('In the print dialog, choose "Save as PDF" and turn on background graphics.');
      setTimeout(() => window.print(), 300);
    } else if (kind === "pptx") {
      setToast("Building PPTX...");
      try {
        await exportPptx(deck);
        setToast("PPTX downloaded.");
      } catch (err) {
        setToast(err instanceof Error ? err.message : "PPTX export failed.");
      }
    } else if (kind === "json") {
      downloadText(`${slugify(deck.title)}.json`, exportDeckJson(deck));
    } else {
      exportForWireflow(deck);
      setToast(`Saved. Board import in ${WIREFLOW.name} is coming; this file will open there.`);
    }
  };

  return (
    <>
      <div className="editor">
        <header className="topbar">
          <Link href="/" className="logo" title="All decks">
            <span className="logo-mark">&Delta;</span>
          </Link>
          <input
            className="topbar-title"
            value={deck.title}
            onChange={(e) => update((d) => ({ ...d, title: e.target.value }))}
            aria-label="Deck title"
          />
          <select className="select" value={deck.themeId} onChange={(e) => update((d) => ({ ...d, themeId: e.target.value }))} aria-label="Theme">
            {THEMES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          {config.images && (
            <button type="button" className="btn" disabled={busyImages.size > 0} onClick={() => generateAllImages(deck)}>
              {busyImages.size > 0 ? `Generating ${busyImages.size}...` : "Fill images"}
            </button>
          )}
          <div className="menu">
            <button type="button" className="btn" onClick={() => setMenu((m) => !m)}>
              Export
            </button>
            {menu && (
              <div className="menu-list" onMouseLeave={() => setMenu(false)}>
                <button type="button" onClick={() => runExport("pdf")}>PDF</button>
                <button type="button" onClick={() => runExport("pptx")}>PowerPoint (.pptx)</button>
                <button type="button" onClick={() => runExport("json")}>Deck JSON</button>
                <button type="button" onClick={() => runExport("wireflow")}>Open in {WIREFLOW.name} (preview)</button>
              </div>
            )}
          </div>
          <button type="button" className="btn btn--primary" onClick={() => setPresenting(true)} title="Present (P)">
            Present
          </button>
        </header>

        <div className="workspace">
          <nav className="rail" aria-label="Slides">
            {slides.map((s, i) => (
              <div
                key={s.id}
                className={[
                  "thumb",
                  i === activeIndex && "is-active",
                  drag?.from === i && "is-dragging",
                  drag && drag.over === i && drag.from !== i && (drag.after ? "is-drop-after" : "is-drop-before"),
                ]
                  .filter(Boolean)
                  .join(" ")}
                draggable
                onClick={() => setActive(i)}
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = "move";
                  setDrag({ from: i, over: i, after: false });
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  const r = e.currentTarget.getBoundingClientRect();
                  const after = e.clientY > r.top + r.height / 2;
                  setDrag((d) => (d && (d.over !== i || d.after !== after) ? { ...d, over: i, after } : d));
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!drag) return;
                  let to = drag.over + (drag.after ? 1 : 0);
                  if (drag.from < to) to -= 1;
                  if (to !== drag.from) {
                    moveSlide(drag.from, to);
                    setActive(to);
                  }
                  setDrag(null);
                }}
                onDragEnd={() => setDrag(null)}
              >
                <span className="thumb-num">{i + 1}</span>
                <div className="thumb-slide">
                  <SlideView slide={s} theme={theme} />
                </div>
              </div>
            ))}
            <button type="button" className="btn btn--sm rail-add" onClick={() => addSlide(slides.length - 1)}>
              + Add slide
            </button>
          </nav>

          <section className="stage">
            <div className="stage-inner">
              <div className="slide-tools">
                <select
                  className="select"
                  value={current.layout}
                  aria-label="Layout"
                  onChange={(e) => {
                    const layout = e.target.value as Layout;
                    const needsImage = (layout === "image-right" || layout === "image-left") && !current.image;
                    updateSlide(current.id, { layout, ...(needsImage ? { image: { prompt: current.title } } : {}) });
                  }}
                >
                  {LAYOUTS.map((l) => (
                    <option key={l} value={l}>
                      {LAYOUT_LABELS[l]}
                    </option>
                  ))}
                </select>
                <button type="button" className="btn btn--sm" disabled={activeIndex === 0} onClick={() => { moveSlide(activeIndex, activeIndex - 1); setActive(activeIndex - 1); }}>
                  Move up
                </button>
                <button type="button" className="btn btn--sm" disabled={activeIndex === slides.length - 1} onClick={() => { moveSlide(activeIndex, activeIndex + 1); setActive(activeIndex + 1); }}>
                  Move down
                </button>
                <span className="spacer" />
                <button type="button" className="btn btn--sm" onClick={() => addSlide(activeIndex)}>
                  Add after
                </button>
                <button type="button" className="btn btn--sm" onClick={() => duplicateSlide(activeIndex)}>
                  Duplicate
                </button>
                <button type="button" className="btn btn--sm btn--danger" disabled={slides.length <= 1} onClick={() => removeSlide(activeIndex)}>
                  Delete
                </button>
              </div>

              <div className="stage-slide">
                <SlideView
                  key={current.id}
                  slide={current}
                  theme={theme}
                  editable
                  onChange={(patch) => updateSlide(current.id, patch)}
                  imageBusy={busyImages.has(current.id)}
                  onGenerateImage={config.images ? () => generateImage(current) : undefined}
                />
              </div>

              <div className="notes">
                <div>
                  <label className="label" htmlFor="notes">
                    Speaker notes
                  </label>
                  <textarea
                    id="notes"
                    className="textarea"
                    value={current.notes}
                    onChange={(e) => updateSlide(current.id, { notes: e.target.value })}
                    placeholder="What you will say on this slide"
                  />
                </div>
                {hasImageSlot && (
                  <div>
                    <label className="label" htmlFor="imgprompt">
                      Image prompt
                    </label>
                    <textarea
                      id="imgprompt"
                      className="textarea"
                      value={current.image?.prompt ?? ""}
                      onChange={(e) => updateSlide(current.id, { image: { ...current.image, prompt: e.target.value } })}
                      placeholder="Describe the picture for this slide"
                    />
                    {!config.images && (
                      <p className="muted" style={{ fontSize: 12, marginTop: 6 }}>
                        Images come from the {WIREFLOW.name} API.{" "}
                        <a href={WIREFLOW.url} target="_blank" rel="noopener noreferrer">
                          Get a key
                        </a>{" "}
                        and set <code>WIREFLOW_API_KEY</code>.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {toast && <div className="toast">{toast}</div>}
      </div>

      <div className="print-deck" aria-hidden>
        {slides.map((s) => (
          <SlideView key={s.id} slide={s} theme={theme} />
        ))}
      </div>

      {presenting && <Present slides={slides} theme={theme} start={activeIndex} onExit={exitPresent} />}
    </>
  );
}
