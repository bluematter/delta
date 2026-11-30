"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon, LayoutGlyph, LogoMark } from "@/components/icons";
import { Present } from "@/components/Present";
import { SlideView } from "@/components/SlideView";
import { BRAND, WIREFLOW } from "@/lib/brand";
import { exportPptx } from "@/lib/export-pptx";
import { exportForWireflow } from "@/lib/export-wireflow";
import { uid } from "@/lib/ids";
import { downloadText, exportDeckJson, loadDeck, saveDeck, slugify } from "@/lib/storage";
import { getTheme, placeholderGradient, THEMES } from "@/lib/themes";
import { IMAGE_LAYOUTS, LAYOUT_LABELS, LAYOUTS, wantsImage, type Deck, type Slide } from "@/lib/types";
import { requestImage, useAppConfig } from "@/lib/use-config";

const STREAM_MS = 620;

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

const SHORTCUTS: [string[], string][] = [
  [["←", "→"], "Previous or next slide"],
  [["P"], "Present"],
  [["T"], "Theme gallery"],
  [["1", "4"], "Switch theme instantly"],
  [["N"], "New slide after this one"],
  [["?"], "This list"],
  [["Esc"], "Close panels, leave present"],
  [["⌘", "↵"], "Generate from the prompt box"],
];

export default function DeckPage() {
  const { id } = useParams<{ id: string }>();
  const config = useAppConfig();
  const [deck, setDeck] = useState<Deck | null>(null);
  const [missing, setMissing] = useState(false);
  const [active, setActive] = useState(0);
  const [presenting, setPresenting] = useState(false);
  const [pop, setPop] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [keys, setKeys] = useState(false);
  const [toast, setToast] = useState("");
  const [busyImages, setBusyImages] = useState<Set<string>>(new Set());
  const [drag, setDrag] = useState<{ from: number; over: number; after: boolean } | null>(null);
  const [shown, setShown] = useState<number | null>(null);
  const flags = useRef<{ stream: boolean; images: boolean } | null>(null);
  const autoImages = useRef(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    // Read once: strict mode runs this effect twice and the first run clears the query.
    flags.current ??= { stream: q.get("stream") === "1", images: q.get("images") === "1" };
    if (q.toString()) window.history.replaceState(null, "", window.location.pathname);
    const d = loadDeck(id);
    if (d) {
      setDeck(d);
      if (flags.current.stream) setShown(0);
    } else setMissing(true);
  }, [id]);

  // Slides stream in one by one after a fresh generation.
  useEffect(() => {
    if (shown === null || !deck) return;
    if (shown >= deck.slides.length) {
      const t = setTimeout(() => setShown(null), 400);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setShown(shown + 1);
      setActive(shown);
    }, shown === 0 ? 900 : STREAM_MS);
    return () => clearTimeout(t);
  }, [shown, deck]);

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

  useEffect(() => {
    if (!pop) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".chip-wrap")) setPop(false);
    };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [pop]);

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
      const todo = d.slides.filter((s) => wantsImage(s) && !s.image?.url);
      if (todo.length === 0) return setToast("Every image slot already has an image.");
      for (let i = 0; i < todo.length; i += 3) await Promise.all(todo.slice(i, i + 3).map(generateImage));
    },
    [generateImage],
  );

  // Fresh decks ask for images once the slides have streamed in.
  useEffect(() => {
    if (!deck || !config.images || autoImages.current || shown !== null || !flags.current?.images) return;
    autoImages.current = true;
    generateAllImages(deck);
  }, [deck, config.images, shown, generateAllImages]);

  const slides = deck?.slides ?? [];
  const current = slides[Math.min(active, slides.length - 1)];
  const streaming = shown !== null;

  const moveSlide = (from: number, to: number) =>
    update((d) => {
      const next = [...d.slides];
      const [s] = next.splice(from, 1);
      next.splice(to, 0, s);
      return { ...d, slides: next };
    });

  const addSlide = useCallback(
    (after: number) => {
      const slide: Slide = { id: uid("s_"), layout: "bullets", title: "New slide", bullets: ["First point"], notes: "" };
      update((d) => {
        const next = [...d.slides];
        next.splice(after + 1, 0, slide);
        return { ...d, slides: next };
      });
      setActive(after + 1);
    },
    [update],
  );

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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (presenting || isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        setActive((a) => Math.min(slides.length - 1, a + 1));
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        setActive((a) => Math.max(0, a - 1));
      } else if (e.key === "p" || e.key === "P") setPresenting(true);
      else if (e.key === "t" || e.key === "T") setDrawer((v) => !v);
      else if (e.key === "?") setKeys((v) => !v);
      else if (e.key === "n" || e.key === "N") addSlide(active);
      else if (e.key === "Escape") {
        setDrawer(false);
        setKeys(false);
        setPop(false);
      } else if (/^[1-4]$/.test(e.key)) {
        const t = THEMES[Number(e.key) - 1];
        if (t) update((d) => ({ ...d, themeId: t.id }));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [presenting, slides.length, active, addSlide, update]);

  if (missing) {
    return (
      <main className="home">
        <div className="home-main" style={{ textAlign: "center" }}>
          <p className="muted">This deck is not in this browser.</p>
          <Link href="/" className="btn">
            Back to {BRAND.name}
          </Link>
        </div>
      </main>
    );
  }
  if (!deck || !current) return null;

  const theme = getTheme(deck.themeId);
  const activeIndex = slides.indexOf(current);
  const canImage = wantsImage(current);
  const busy = busyImages.has(current.id);
  // While slides stream in, image slots that will be filled show the shimmer instead of a placeholder.
  const pendingImage = (s: Slide) => streaming && Boolean(config.images && flags.current?.images) && wantsImage(s) && !s.image?.url;
  // The gallery previews the cover plus the first image slide, so each theme shows type and photo.
  const galleryPair = [slides[0], slides.find((s, i) => i > 0 && IMAGE_LAYOUTS.includes(s.layout)) ?? slides[Math.min(1, slides.length - 1)]];

  const runExport = async (kind: "pdf" | "pptx" | "json" | "wireflow") => {
    setPop(false);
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

  const pill = streaming ? (
    <div className="gen-pill">
      <i /> Generating slides <small>{Math.min(shown ?? 0, slides.length)} of {slides.length}</small>
    </div>
  ) : busyImages.size > 0 ? (
    <div className="gen-pill">
      <i /> Adding images with {WIREFLOW.name} <small>{busyImages.size} left</small>
    </div>
  ) : null;

  return (
    <>
      <div className="editor">
        <header className="topbar">
          <Link href="/" className="logo" title="All decks">
            <LogoMark />
          </Link>
          <span className="topbar-sep" />
          <input className="topbar-title" value={deck.title} onChange={(e) => update((d) => ({ ...d, title: e.target.value }))} aria-label="Deck title" />
          <span className={`saved ${streaming || busyImages.size ? "is-busy" : ""}`}>
            <i /> {streaming ? "Generating" : busyImages.size ? "Adding images" : "Saved"}
          </span>
          <span className="spacer" />
          <button type="button" className="chip theme-btn" aria-expanded={drawer} onClick={() => setDrawer((v) => !v)} title="Themes (T)">
            <span className="chip-swatch">
              <i style={{ background: theme.bg }} />
              <i style={{ background: theme.accent }} />
              <i style={{ background: theme.text }} />
            </span>
            {theme.name}
            <Icon.chevron />
          </button>
          {config.images && (
            <button type="button" className="btn btn--sm" disabled={busyImages.size > 0 || streaming} onClick={() => generateAllImages(deck)}>
              <Icon.image /> Fill images
            </button>
          )}
          <button type="button" className="btn btn--ghost btn--icon" onClick={() => setKeys(true)} title="Keyboard shortcuts (?)">
            <Icon.keyboard />
          </button>
          <div className="chip-wrap" style={{ position: "relative" }}>
            <button type="button" className="btn" onClick={() => setPop((v) => !v)}>
              <Icon.download /> Export
            </button>
            {pop && (
              <div className="popover export-pop">
                <button type="button" className="menu-item" onClick={() => runExport("pptx")}>
                  <Icon.slides />
                  <span>
                    PowerPoint<small>.pptx with speaker notes</small>
                  </span>
                </button>
                <button type="button" className="menu-item" onClick={() => runExport("pdf")}>
                  <Icon.file />
                  <span>
                    PDF<small>One slide per page</small>
                  </span>
                </button>
                <button type="button" className="menu-item" onClick={() => runExport("json")}>
                  <Icon.download />
                  <span>
                    Deck JSON<small>Re-import any time</small>
                  </span>
                </button>
                <div className="menu-sep" />
                <button type="button" className="menu-item" onClick={() => runExport("wireflow")}>
                  <span className="wf-mark" style={{ width: 18, height: 18 }} />
                  <span>
                    Open in {WIREFLOW.name}<small>Preview. Board-ready file</small>
                  </span>
                </button>
              </div>
            )}
          </div>
          <button type="button" className="btn btn--ink" onClick={() => setPresenting(true)} title="Present (P)">
            <Icon.play /> Present <span className="kbd">P</span>
          </button>
        </header>

        <div className="workspace">
          <nav className="rail" aria-label="Slides">
            {slides.map((s, i) =>
              streaming && i >= (shown ?? 0) ? (
                <div key={s.id} className="thumb">
                  <span className="thumb-num">{i + 1}</span>
                  <div className="thumb-slide" style={{ boxShadow: "none" }}>
                    <div className="skel thumb-skel" />
                  </div>
                </div>
              ) : (
                <div
                  key={s.id}
                  className={[
                    "thumb",
                    streaming && "is-new",
                    i === activeIndex && "is-active",
                    drag?.from === i && "is-dragging",
                    drag && drag.over === i && drag.from !== i && (drag.after ? "is-drop-after" : "is-drop-before"),
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  draggable={!streaming}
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
                    <SlideView slide={s} theme={theme} imageBusy={busyImages.has(s.id) || pendingImage(s)} />
                  </div>
                </div>
              ),
            )}
            {!streaming && (
              <button type="button" className="btn btn--sm rail-add" onClick={() => addSlide(slides.length - 1)}>
                <Icon.plus /> Add slide
              </button>
            )}
          </nav>

          <section className="stage">
            {pill}
            {streaming && shown === 0 ? (
              <div className="stage-skel">
                <div className="skel" style={{ height: "4%", width: "8%" }} />
                <div className="skel" style={{ height: "12%", width: "58%" }} />
                <div className="skel" style={{ height: "6%", width: "36%" }} />
                <div style={{ flex: 1 }} />
                <div className="skel" style={{ height: "30%", width: "100%", borderRadius: 12 }} />
              </div>
            ) : (
              <div key={streaming ? current.id : "edit"} className={`stage-slide ${streaming ? "is-enter" : ""}`}>
                <SlideView
                  key={current.id}
                  slide={current}
                  theme={theme}
                  editable={!streaming}
                  number={activeIndex + 1}
                  onChange={(patch) => updateSlide(current.id, patch)}
                  imageBusy={busy || pendingImage(current)}
                  onImageClick={streaming ? undefined : () => document.getElementById("imgprompt")?.focus()}
                />
              </div>
            )}
            <div className="stage-bar">
              <span className="stage-count">
                Slide {activeIndex + 1} of {slides.length}
              </span>
              <button type="button" className="btn btn--ghost btn--sm btn--icon" title="Move up" disabled={streaming || activeIndex === 0} onClick={() => { moveSlide(activeIndex, activeIndex - 1); setActive(activeIndex - 1); }}>
                <Icon.up />
              </button>
              <button type="button" className="btn btn--ghost btn--sm btn--icon" title="Move down" disabled={streaming || activeIndex === slides.length - 1} onClick={() => { moveSlide(activeIndex, activeIndex + 1); setActive(activeIndex + 1); }}>
                <Icon.down />
              </button>
              <button type="button" className="btn btn--ghost btn--sm btn--icon" title="Duplicate" disabled={streaming} onClick={() => duplicateSlide(activeIndex)}>
                <Icon.copy />
              </button>
              <button type="button" className="btn btn--ghost btn--sm btn--icon btn--danger" title="Delete" disabled={streaming || slides.length <= 1} onClick={() => removeSlide(activeIndex)}>
                <Icon.trash />
              </button>
              <span className="spacer" />
              <div className="hints">
                <span>
                  <span className="kbd">&larr;</span>
                  <span className="kbd">&rarr;</span> move
                </span>
                <span>
                  <span className="kbd">T</span> themes
                </span>
                <span>
                  <span className="kbd">1</span>to<span className="kbd">4</span> swap theme
                </span>
                <span>
                  <span className="kbd">?</span> all keys
                </span>
              </div>
            </div>
          </section>

          <aside className="inspector">
            <div className="insp-sec">
              <div className="insp-head">
                <span className="label">Layout</span>
              </div>
              <div className="layout-grid">
                {LAYOUTS.map((l) => (
                  <button
                    key={l}
                    type="button"
                    className="layout-opt"
                    aria-pressed={current.layout === l}
                    disabled={streaming}
                    onClick={() => {
                      const needsImage = IMAGE_LAYOUTS.includes(l) && !current.image;
                      updateSlide(current.id, { layout: l, ...(needsImage ? { image: { prompt: current.title } } : {}) });
                    }}
                  >
                    <LayoutGlyph layout={l} />
                    {LAYOUT_LABELS[l]}
                  </button>
                ))}
              </div>
            </div>

            <div className="insp-sec">
              <div className="insp-head">
                <span className="label">Image</span>
                {canImage && current.image?.url && <span className="tag">Generated</span>}
              </div>
              {canImage ? (
                <>
                  <div
                    className="img-preview"
                    style={{
                      backgroundImage: current.image?.url || busy || pendingImage(current) ? undefined : placeholderGradient(theme, current.image?.prompt || current.title),
                    }}
                  >
                    {current.image?.url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={current.image.url} alt={current.image.prompt} />
                    )}
                    {(busy || pendingImage(current)) && <div className="slide-image-shimmer" />}
                  </div>
                  <textarea
                    id="imgprompt"
                    className="textarea"
                    value={current.image?.prompt ?? ""}
                    onChange={(e) => updateSlide(current.id, { image: { ...current.image, prompt: e.target.value } })}
                    placeholder="Describe the picture for this slide"
                  />
                  {config.images ? (
                    <div className="img-actions">
                      <button type="button" className="btn btn--ink btn--sm" disabled={busy || streaming} onClick={() => generateImage(current)}>
                        <Icon.spark /> {busy ? "Generating..." : current.image?.url ? "Regenerate" : "Generate"}
                      </button>
                      {current.layout === "title" && (
                        <button type="button" className="btn btn--sm" onClick={() => updateSlide(current.id, { image: undefined })}>
                          Remove
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="insp-note">
                      Placeholder art for now. <a href={WIREFLOW.url} target="_blank" rel="noopener noreferrer">Get a free {WIREFLOW.name} key</a> and set{" "}
                      <code>WIREFLOW_API_KEY</code> to generate real images.
                    </p>
                  )}
                </>
              ) : current.layout === "title" ? (
                <button type="button" className="btn btn--sm" style={{ width: "100%" }} disabled={streaming} onClick={() => updateSlide(current.id, { image: { prompt: current.title } })}>
                  <Icon.image /> Add a cover image
                </button>
              ) : (
                <p className="insp-note" style={{ marginTop: 0 }}>
                  Pick an image layout to add a picture to this slide.
                </p>
              )}
              <div className="img-credit">
                <a className="credit" href={WIREFLOW.url} target="_blank" rel="noopener noreferrer">
                  <span className="wf-mark" /> Images by <b>{WIREFLOW.name}</b> <Icon.external />
                </a>
              </div>
            </div>

            <div className="insp-sec">
              <div className="insp-head">
                <label className="label" htmlFor="notes">
                  Speaker notes
                </label>
                <span className="kbd">N in present</span>
              </div>
              <textarea
                id="notes"
                className="textarea"
                value={current.notes}
                onChange={(e) => updateSlide(current.id, { notes: e.target.value })}
                placeholder="What you will say on this slide"
              />
            </div>
          </aside>
        </div>

        {drawer && (
          <aside className="drawer" aria-label="Themes">
            <div className="drawer-head">
              <div>
                <h3>Themes</h3>
                <p>Click to apply. Your content stays put.</p>
              </div>
              <button type="button" className="btn btn--ghost btn--icon" onClick={() => setDrawer(false)} title="Close (Esc)">
                <Icon.x />
              </button>
            </div>
            <div className="drawer-body">
              {THEMES.map((t, i) => (
                <button key={t.id} type="button" className="gallery-item" aria-pressed={t.id === deck.themeId} onClick={() => update((d) => ({ ...d, themeId: t.id }))}>
                  <div className="gallery-pair">
                    {galleryPair.map((s, j) => (
                      <SlideView key={`${s.id}-${j}`} slide={s} theme={t} />
                    ))}
                  </div>
                  <div className="gallery-meta">
                    {t.id === deck.themeId && (
                      <span className="gallery-check">
                        <Icon.check />
                      </span>
                    )}
                    <div>
                      <strong>{t.name}</strong> <small>{t.pairing}</small>
                    </div>
                    <span className="kbd">{i + 1}</span>
                  </div>
                </button>
              ))}
            </div>
          </aside>
        )}

        {keys && (
          <div className="modal-bg" onClick={() => setKeys(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h3>Keyboard shortcuts</h3>
              <div className="keys">
                {SHORTCUTS.map(([k, label]) => (
                  <div key={label}>
                    {label}
                    <span>
                      {k.map((x) => (
                        <span key={x} className="kbd">
                          {x}
                        </span>
                      ))}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {toast && <div className="toast">{toast}</div>}
      </div>

      <div className="print-deck" aria-hidden>
        {slides.map((s, i) => (
          <SlideView key={s.id} slide={s} theme={theme} number={i + 1} />
        ))}
      </div>

      {presenting && <Present slides={slides} theme={theme} start={activeIndex} onExit={exitPresent} />}
    </>
  );
}
