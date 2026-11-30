"use client";

import { useEffect, useRef, useState } from "react";
import type { Theme } from "@/lib/themes";
import type { Slide } from "@/lib/types";
import { SlideView } from "./SlideView";

type Props = {
  slides: Slide[];
  theme: Theme;
  start: number;
  onExit: (index: number) => void;
};

export function Present({ slides, theme, start, onExit }: Props) {
  const [index, setIndex] = useState(start);
  const [showNotes, setShowNotes] = useState(false);
  const [cursor, setCursor] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(index);
  indexRef.current = index;

  useEffect(() => {
    rootRef.current?.requestFullscreen?.().catch(() => {});
    const onFs = () => {
      if (!document.fullscreenElement) onExit(indexRef.current);
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [onExit]);

  useEffect(() => {
    const last = slides.length - 1;
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(e.key)) {
        e.preventDefault();
        setIndex((i) => Math.min(last, i + 1));
      } else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(e.key)) {
        e.preventDefault();
        setIndex((i) => Math.max(0, i - 1));
      } else if (e.key === "Home") setIndex(0);
      else if (e.key === "End") setIndex(last);
      else if (e.key === "n" || e.key === "N") setShowNotes((v) => !v);
      else if (e.key === "Escape") onExit(indexRef.current);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [slides.length, onExit]);

  useEffect(() => {
    if (!cursor) return;
    const t = setTimeout(() => setCursor(false), 1800);
    return () => clearTimeout(t);
  }, [cursor]);

  const slide = slides[index];
  if (!slide) return null;

  return (
    <div
      ref={rootRef}
      className={`present ${cursor ? "show-cursor" : ""}`}
      onMouseMove={() => setCursor(true)}
      onClick={(e) => {
        const x = e.clientX / window.innerWidth;
        setIndex((i) => (x < 0.3 ? Math.max(0, i - 1) : Math.min(slides.length - 1, i + 1)));
      }}
    >
      <div className="present-frame">
        <SlideView key={slide.id} slide={slide} theme={theme} number={index + 1} />
      </div>
      <div className="present-progress" style={{ width: `${((index + 1) / slides.length) * 100}%` }} />
      {showNotes && slide.notes && <div className="present-notes">{slide.notes}</div>}
      <div className="present-hud">
        <span>
          {index + 1} / {slides.length}
        </span>
        <span>
          <span className="kbd">&larr;</span> <span className="kbd">&rarr;</span>
        </span>
        <span>
          <span className="kbd">N</span> notes
        </span>
        <span>
          <span className="kbd">Esc</span> exit
        </span>
      </div>
    </div>
  );
}
