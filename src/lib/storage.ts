import { BRAND } from "./brand";
import { uid } from "./ids";
import { getTheme } from "./themes";
import { LAYOUTS, type Deck, type Layout, type Slide } from "./types";

const KEY = `${BRAND.storagePrefix}:decks`;

function readAll(): Record<string, Deck> {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Record<string, Deck>) : {};
  } catch {
    return {};
  }
}

function writeAll(decks: Record<string, Deck>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(decks));
  } catch {
    // Storage full or blocked. The deck stays in memory for this session.
  }
}

export function listDecks(): Deck[] {
  return Object.values(readAll()).sort((a, b) => b.updatedAt - a.updatedAt);
}

export function loadDeck(id: string): Deck | null {
  return readAll()[id] ?? null;
}

export function saveDeck(deck: Deck): Deck {
  const all = readAll();
  const next = { ...deck, updatedAt: Date.now() };
  all[deck.id] = next;
  writeAll(all);
  return next;
}

export function deleteDeck(id: string) {
  const all = readAll();
  delete all[id];
  writeAll(all);
}

export function exportDeckJson(deck: Deck): string {
  return JSON.stringify(deck, null, 2);
}

// Accepts a deck exported from this app. Re-ids it so imports never overwrite.
export function importDeckJson(text: string): Deck {
  const parsed = JSON.parse(text) as Partial<Deck> & { deck?: Partial<Deck> };
  // Also accepts the wrapped file from "Open in Wireflow".
  const raw = parsed.deck && Array.isArray(parsed.deck.slides) ? parsed.deck : parsed;
  if (!raw || !Array.isArray(raw.slides)) throw new Error("This file is not a deck export.");
  const now = Date.now();
  const slides: Slide[] = raw.slides.map((s) => ({
    id: uid("s_"),
    layout: LAYOUTS.includes(s?.layout as Layout) ? (s.layout as Layout) : "bullets",
    title: String(s?.title ?? ""),
    subtitle: s?.subtitle ? String(s.subtitle) : undefined,
    bullets: Array.isArray(s?.bullets) ? s.bullets.map(String) : [],
    notes: String(s?.notes ?? ""),
    image: s?.image?.prompt ? { prompt: String(s.image.prompt), url: s.image.url ? String(s.image.url) : undefined } : undefined,
  }));
  return {
    id: uid("d_"),
    title: String(raw.title ?? "Imported deck"),
    themeId: getTheme(raw.themeId).id,
    slides,
    createdAt: now,
    updatedAt: now,
    version: 1,
  };
}

export function downloadText(filename: string, text: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "deck";
}
