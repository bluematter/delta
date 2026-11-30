"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, LayoutGlyph, LogoMark } from "@/components/icons";
import { SlideView } from "@/components/SlideView";
import { BRAND, WIREFLOW } from "@/lib/brand";
import { DEMO_OUTLINE, demoImageFor } from "@/lib/demo";
import { outlineToDeck } from "@/lib/outline";
import { sampleDeck } from "@/lib/sample";
import { deleteDeck, importDeckJson, listDecks, saveDeck } from "@/lib/storage";
import { DEFAULT_THEME_ID, getTheme, THEMES, type Theme } from "@/lib/themes";
import { IMAGE_LAYOUTS, LAYOUT_LABELS, type Deck, type Outline, type OutlineSlide, type Slide } from "@/lib/types";
import { useAppConfig } from "@/lib/use-config";

const COUNTS = [5, 6, 8, 10, 12, 15, 18, 20];

const EXAMPLES = [
  "Series A pitch for a coffee subscription startup",
  "Onboarding week for new sales hires",
  "Q3 product review for the exec team",
  "Intro to vector databases for designers",
];


function previewSlide(theme: Theme): Slide {
  return { id: `pv-${theme.id}`, layout: "title", title: theme.name, subtitle: theme.pairing, bullets: [], notes: "" };
}

// A static strip of finished slides under the prompt, one per theme.
const SHOWCASE: { slide: Slide; themeId: string }[] = [
  [0, "paper"],
  [2, "midnight"],
  [4, "ember"],
  [5, "glacier"],
].map(([i, themeId]) => {
  const s = DEMO_OUTLINE.slides[i as number];
  return {
    themeId: themeId as string,
    slide: {
      id: `show-${i}`,
      layout: s.layout,
      title: s.title,
      subtitle: s.subtitle || undefined,
      bullets: s.bullets,
      notes: "",
      image: s.imagePrompt ? { prompt: s.imagePrompt, url: demoImageFor(s.imagePrompt) } : undefined,
    },
  };
});

function ThemeTile({ theme, active, onPick }: { theme: Theme; active: boolean; onPick: () => void }) {
  return (
    <button type="button" className="theme-tile" aria-pressed={active} onClick={onPick}>
      <SlideView slide={previewSlide(theme)} theme={theme} />
      <div className="theme-tile-name">
        {theme.name}
        <small>{theme.dark ? "Dark" : "Light"}</small>
      </div>
    </button>
  );
}

export default function Home() {
  const router = useRouter();
  const config = useAppConfig();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [input, setInput] = useState("");
  const [count, setCount] = useState(8);
  const [themeId, setThemeId] = useState(DEFAULT_THEME_ID);
  const [withImages, setWithImages] = useState(true);
  const [step, setStep] = useState<"prompt" | "loading" | "outline">("prompt");
  const [outline, setOutline] = useState<Outline | null>(null);
  const [pop, setPop] = useState<"" | "count" | "theme">("");
  const [error, setError] = useState("");
  const [drag, setDrag] = useState<{ from: number; over: number } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => setDecks(listDecks()), []);
  useEffect(() => {
    if (!pop) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest(".chip-wrap")) setPop("");
    };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [pop]);

  const theme = getTheme(themeId);
  const imagesOn = withImages && Boolean(config.images);

  const open = (deck: Deck, query = "") => {
    saveDeck(deck);
    router.push(`/deck/${deck.id}${query}`);
  };

  async function writeOutline() {
    if (!input.trim()) return inputRef.current?.focus();
    setStep("loading");
    setError("");
    try {
      const res = await fetch("/api/outline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, slideCount: count }),
      });
      const body = (await res.json()) as { outline?: Outline; error?: string };
      if (!res.ok || !body.outline) throw new Error(body.error || "Something went wrong.");
      setOutline(body.outline);
      setStep("outline");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStep("prompt");
    }
  }

  function generateDeck() {
    if (!outline) return;
    const q = new URLSearchParams({ stream: "1" });
    if (imagesOn) q.set("images", "1");
    open(outlineToDeck(outline, themeId), `?${q}`);
  }

  async function importFile(file: File) {
    try {
      open(importDeckJson(await file.text()));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read that file.");
    }
  }

  const editSlide = (i: number, patch: Partial<OutlineSlide>) =>
    setOutline((o) => (o ? { ...o, slides: o.slides.map((s, j) => (j === i ? { ...s, ...patch } : s)) } : o));

  const nav = (
    <header className="nav">
      <Link href="/" className="logo" onClick={() => setStep("prompt")}>
        <LogoMark />
        {BRAND.name}
      </Link>
      <span className="spacer" />
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => open(sampleDeck(themeId))}>
        Sample deck
      </button>
      <button type="button" className="btn btn--ghost btn--sm" onClick={() => fileRef.current?.click()}>
        Import
      </button>
      <a className="btn btn--sm" href={BRAND.repoUrl} target="_blank" rel="noopener noreferrer">
        <Icon.github /> GitHub
      </a>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) importFile(f);
          e.target.value = "";
        }}
      />
    </header>
  );

  if (step !== "prompt") {
    const loading = step === "loading" || !outline;
    return (
      <main className="home">
        {nav}
        <div className="outline-wrap">
          <section>
            <div className="outline-head">
              <div className="outline-step">
                <span>Prompt</span>
                <i />
                <b>Outline</b>
                <i />
                <span>Deck</span>
              </div>
              {loading ? (
                <div className="skel" style={{ height: 50, width: "62%", borderRadius: 10 }} />
              ) : (
                <input
                  className="outline-title"
                  value={outline.title}
                  onChange={(e) => setOutline({ ...outline, title: e.target.value })}
                  aria-label="Deck title"
                />
              )}
              <p className="outline-sub">
                {loading ? `Writing ${count} slides from your prompt...` : `${outline.slides.length} cards. Edit, reorder or add before you generate.`}
              </p>
            </div>

            <div className="outline-list">
              {loading
                ? Array.from({ length: count }, (_, i) => (
                    <div key={i} className="ocard ocard--skel" style={{ animationDelay: `${i * 60}ms` }}>
                      <span />
                      <div className="ocard-num">{i + 1}</div>
                      <div style={{ display: "grid", gap: 9, paddingTop: 5 }}>
                        <div className="skel" style={{ height: 15, width: `${50 + ((i * 17) % 35)}%` }} />
                        <div className="skel" style={{ height: 11, width: `${70 + ((i * 11) % 25)}%` }} />
                      </div>
                    </div>
                  ))
                : outline.slides.map((s, i) => (
                    <div
                      key={i}
                      className={`ocard ${drag?.from === i ? "is-dragging" : ""} ${drag && drag.over === i && drag.from !== i ? "is-over" : ""}`}
                      style={{ animationDelay: `${i * 70}ms` }}
                      draggable
                      onDragStart={(e) => {
                        if ((e.target as HTMLElement).closest("input, textarea")) return e.preventDefault();
                        setDrag({ from: i, over: i });
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (drag && drag.over !== i) setDrag({ ...drag, over: i });
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (!drag || drag.from === i) return setDrag(null);
                        const next = [...outline.slides];
                        const [m] = next.splice(drag.from, 1);
                        next.splice(i, 0, m);
                        setOutline({ ...outline, slides: next });
                        setDrag(null);
                      }}
                      onDragEnd={() => setDrag(null)}
                    >
                      <span className="ocard-grip" title="Drag to reorder">
                        <Icon.grip />
                      </span>
                      <div className="ocard-num">{i + 1}</div>
                      <div className="ocard-body">
                        <input className="ocard-title" value={s.title} onChange={(e) => editSlide(i, { title: e.target.value })} aria-label={`Slide ${i + 1} title`} />
                        <textarea
                          className="ocard-bullets"
                          rows={Math.max(1, s.bullets.length || 1)}
                          value={s.bullets.length ? s.bullets.join("\n") : s.subtitle}
                          placeholder="Add points, one per line"
                          onChange={(e) =>
                            s.bullets.length || !s.subtitle
                              ? editSlide(i, { bullets: e.target.value.split("\n") })
                              : editSlide(i, { subtitle: e.target.value })
                          }
                        />
                      </div>
                      <div className="ocard-meta">
                        <span className={`tag ${IMAGE_LAYOUTS.includes(s.layout) || (s.layout === "title" && s.imagePrompt) ? "tag--img" : ""}`}>
                          {IMAGE_LAYOUTS.includes(s.layout) || (s.layout === "title" && s.imagePrompt) ? <Icon.image /> : null}
                          {LAYOUT_LABELS[s.layout]}
                        </span>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm btn--icon ocard-remove"
                          title="Remove card"
                          disabled={outline.slides.length <= 1}
                          onClick={() => setOutline({ ...outline, slides: outline.slides.filter((_, j) => j !== i) })}
                        >
                          <Icon.x />
                        </button>
                      </div>
                    </div>
                  ))}
              {!loading && (
                <button
                  type="button"
                  className="add-card"
                  onClick={() =>
                    setOutline({
                      ...outline,
                      slides: [...outline.slides, { layout: "bullets", title: "New slide", subtitle: "", bullets: ["First point"], notes: "", imagePrompt: "" }],
                    })
                  }
                >
                  + Add card
                </button>
              )}
            </div>
          </section>

          <aside className="side">
            <h3>Theme</h3>
            <p className="muted" style={{ margin: "0 0 14px", fontSize: 13 }}>
              Swap it any time in the editor.
            </p>
            <div className="theme-grid">
              {THEMES.map((t) => (
                <ThemeTile key={t.id} theme={t} active={t.id === themeId} onPick={() => setThemeId(t.id)} />
              ))}
            </div>
            <div className="side-row">
              <span>Slides</span>
              <b>{loading ? count : outline.slides.length}</b>
            </div>
            <div className="side-row">
              <div>
                <div>AI images</div>
                <a className="credit" href={WIREFLOW.url} target="_blank" rel="noopener noreferrer">
                  <span className="wf-mark" /> Images by <b>{WIREFLOW.name}</b>
                </a>
              </div>
              <button
                type="button"
                className="toggle"
                aria-pressed={imagesOn}
                disabled={!config.images}
                title={config.images ? "" : "Set WIREFLOW_API_KEY to turn this on"}
                onClick={() => setWithImages((v) => !v)}
              />
            </div>
            <button type="button" className="btn btn--accent btn--lg" disabled={loading} onClick={generateDeck}>
              Generate deck <Icon.arrow />
            </button>
            <button type="button" className="btn btn--ghost btn--sm" style={{ width: "100%", marginTop: 8 }} onClick={() => setStep("prompt")}>
              <Icon.back /> Back to prompt
            </button>
          </aside>
        </div>
      </main>
    );
  }

  return (
    <main className="home">
      {nav}
      <div className="home-main">
        <section className="hero">
          <span className="eyebrow">
            <b>Open source</b> Bring your own keys. Decks stay in your browser.
          </span>
          <h1>
            What&rsquo;s your deck <em>about?</em>
          </h1>
          <p>Describe it in a sentence or paste your notes. You get an outline to edit, then a designed deck.</p>
        </section>

        <div className="prompt">
          <textarea
            ref={inputRef}
            autoFocus
            placeholder="A 10 minute pitch for our seed round. We make..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) writeOutline();
            }}
          />
          <div className="prompt-bar">
            <div className="chip-wrap">
              <button type="button" className="chip" onClick={() => setPop(pop === "count" ? "" : "count")}>
                <Icon.slides /> {count} slides <Icon.chevron />
              </button>
              {pop === "count" && (
                <div className="popover count-pop">
                  {COUNTS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={n === count}
                      onClick={() => {
                        setCount(n);
                        setPop("");
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="chip-wrap">
              <button type="button" className="chip" onClick={() => setPop(pop === "theme" ? "" : "theme")}>
                <span className="chip-swatch">
                  <i style={{ background: theme.bg }} />
                  <i style={{ background: theme.accent }} />
                  <i style={{ background: theme.text }} />
                </span>
                {theme.name} <Icon.chevron />
              </button>
              {pop === "theme" && (
                <div className="popover theme-pop">
                  {THEMES.map((t) => (
                    <ThemeTile
                      key={t.id}
                      theme={t}
                      active={t.id === themeId}
                      onPick={() => {
                        setThemeId(t.id);
                        setPop("");
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              className="chip"
              aria-pressed={imagesOn}
              disabled={!config.images}
              title={config.images ? `Images by ${WIREFLOW.name}` : "Set WIREFLOW_API_KEY to turn this on"}
              onClick={() => setWithImages((v) => !v)}
            >
              <Icon.image /> Images
            </button>
            <span className="spacer" />
            <span className="prompt-hint">
              <span className="kbd">&#8984;</span>
              <span className="kbd">&#8629;</span>
            </span>
            <button type="button" className="btn btn--ink btn--lg" disabled={config.loaded && !config.outline} onClick={writeOutline}>
              Generate outline <Icon.arrow />
            </button>
          </div>
        </div>

        <div className="examples">
          <div className="examples-label">Try one</div>
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              className="chip chip--example"
              onClick={() => {
                setInput(ex);
                inputRef.current?.focus();
              }}
            >
              <Icon.spark /> {ex}
            </button>
          ))}
        </div>

        {error && <p className="error" style={{ textAlign: "center" }}>{error}</p>}
        {config.loaded && !config.outline && (
          <div className="notice">
            No model key found. Set <code>ANTHROPIC_API_KEY</code> in <code>.env.local</code> and restart, or open the sample deck.
          </div>
        )}
      </div>

      {decks.length === 0 && (
        <section className="showcase" aria-label="Example slides">
          {SHOWCASE.map(({ slide, themeId }) => (
            <div key={slide.id} className="showcase-item">
              <SlideView slide={slide} theme={getTheme(themeId)} />
            </div>
          ))}
        </section>
      )}

      {decks.length > 0 && (
        <section className="recent">
          <div className="section-head">
            <h2>Recent decks</h2>
            <span className="muted">Saved in this browser</span>
          </div>
          <div className="deck-grid">
            {decks.slice(0, 8).map((d) => (
              <Link key={d.id} href={`/deck/${d.id}`} className="deck-card">
                {d.slides[0] && <SlideView slide={d.slides[0]} theme={getTheme(d.themeId)} />}
                <div className="deck-card-meta">
                  <strong>{d.title}</strong>
                  <span>{d.slides.length} slides</span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm btn--icon btn--danger"
                    title="Delete deck"
                    onClick={(e) => {
                      e.preventDefault();
                      if (confirm(`Delete "${d.title}"? This cannot be undone.`)) {
                        deleteDeck(d.id);
                        setDecks(listDecks());
                      }
                    }}
                  >
                    <Icon.trash />
                  </button>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
