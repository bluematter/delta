"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SlideView } from "@/components/SlideView";
import { BRAND, WIREFLOW } from "@/lib/brand";
import { MAX_SLIDES, MIN_SLIDES, outlineToDeck } from "@/lib/outline";
import { sampleDeck } from "@/lib/sample";
import { deleteDeck, importDeckJson, listDecks, saveDeck } from "@/lib/storage";
import { DEFAULT_THEME_ID, getTheme, THEMES } from "@/lib/themes";
import type { Deck, Outline } from "@/lib/types";
import { useAppConfig } from "@/lib/use-config";

const PREVIEW = {
  id: "preview",
  layout: "title" as const,
  title: "Aa",
  subtitle: "Theme",
  bullets: [],
  notes: "",
};

export default function Home() {
  const router = useRouter();
  const config = useAppConfig();
  const [decks, setDecks] = useState<Deck[]>([]);
  const [input, setInput] = useState("");
  const [count, setCount] = useState(8);
  const [themeId, setThemeId] = useState(DEFAULT_THEME_ID);
  const [withImages, setWithImages] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => setDecks(listDecks()), []);

  const open = (deck: Deck, query = "") => {
    saveDeck(deck);
    router.push(`/deck/${deck.id}${query}`);
  };

  async function generate() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/outline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, slideCount: count }),
      });
      const body = (await res.json()) as { outline?: Outline; error?: string };
      if (!res.ok || !body.outline) throw new Error(body.error || "Something went wrong.");
      open(outlineToDeck(body.outline, themeId), withImages && config.images ? "?images=1" : "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  async function importFile(file: File) {
    try {
      open(importDeckJson(await file.text()));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read that file.");
    }
  }

  const canGenerate = Boolean(config.outline) && input.trim().length > 0 && !busy;

  return (
    <main className="home">
      <header className="home-head">
        <Link href="/" className="logo">
          <span className="logo-mark">&Delta;</span>
          {BRAND.name}
        </Link>
        <a className="btn btn--ghost" href={BRAND.repoUrl} target="_blank" rel="noopener noreferrer">
          Source on GitHub
        </a>
      </header>

      <section className="hero">
        <h1>Type a topic. Get a deck.</h1>
        <p>An outline written by a model, laid out in a theme you pick, editable in place. Present it here or export to PDF and PPTX.</p>
      </section>

      <section className="card">
        <label className="label" htmlFor="input">
          Topic or notes
        </label>
        <textarea
          id="input"
          className="textarea"
          placeholder={"A 10 minute intro to vector databases for a product team\n\nor paste your meeting notes, a doc, or an outline"}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && canGenerate) generate();
          }}
        />

        <div className="create-grid">
          <div>
            <label className="label" htmlFor="count">
              Slides
            </label>
            <input
              id="count"
              className="input"
              type="number"
              min={MIN_SLIDES}
              max={MAX_SLIDES}
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            />
          </div>
          <div>
            <span className="label">Theme</span>
            <div className="theme-picks">
              {THEMES.map((t) => (
                <button key={t.id} type="button" className="theme-pick" aria-pressed={t.id === themeId} onClick={() => setThemeId(t.id)}>
                  <SlideView slide={{ ...PREVIEW, title: t.name }} theme={t} />
                  <span>{t.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="create-actions">
          <button type="button" className="btn btn--primary" disabled={!canGenerate} onClick={generate}>
            {busy ? "Writing your outline..." : "Generate deck"}
          </button>
          <label className="check" title={config.images ? "" : "Set WIREFLOW_API_KEY to turn this on"}>
            <input type="checkbox" checked={withImages && Boolean(config.images)} disabled={!config.images} onChange={(e) => setWithImages(e.target.checked)} />
            AI images via {WIREFLOW.name}
          </label>
          <span className="spacer" />
          <button type="button" className="btn" onClick={() => open(sampleDeck(themeId))}>
            Open sample deck
          </button>
          <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
            Import JSON
          </button>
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
        </div>

        {error && <p className="error">{error}</p>}
        {config.loaded && !config.outline && (
          <div className="notice">
            No model key found. Set <code>ANTHROPIC_API_KEY</code> in <code>.env.local</code> and restart to generate decks. Until then, the sample deck shows every feature.
          </div>
        )}
        {config.loaded && !config.images && (
          <div className="notice">
            Image slots use gradient placeholders. <a href={WIREFLOW.url} target="_blank" rel="noopener noreferrer">Add AI images with a free {WIREFLOW.name} key</a>, then set <code>WIREFLOW_API_KEY</code>.
          </div>
        )}
      </section>

      <div className="section-title">
        <h2>Your decks</h2>
        <span className="muted">Saved in this browser</span>
      </div>
      {decks.length === 0 ? (
        <div className="empty">No decks yet. Generate one or open the sample.</div>
      ) : (
        <div className="deck-grid">
          {decks.map((d) => (
            <Link key={d.id} href={`/deck/${d.id}`} className="deck-card">
              {d.slides[0] && <SlideView slide={d.slides[0]} theme={getTheme(d.themeId)} />}
              <div className="deck-card-meta">
                <strong>{d.title}</strong>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm btn--danger"
                  onClick={(e) => {
                    e.preventDefault();
                    if (confirm(`Delete "${d.title}"? This cannot be undone.`)) {
                      deleteDeck(d.id);
                      setDecks(listDecks());
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
