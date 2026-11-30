"use client";

import type { CSSProperties, KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { WIREFLOW } from "@/lib/brand";
import { placeholderGradient, type Theme } from "@/lib/themes";
import type { Slide } from "@/lib/types";
import { Editable } from "./Editable";

type Props = {
  slide: Slide;
  theme: Theme;
  editable?: boolean;
  onChange?: (patch: Partial<Slide>) => void;
  imageBusy?: boolean;
  onGenerateImage?: () => void;
  className?: string;
};

export function themeVars(theme: Theme): CSSProperties {
  return {
    "--s-bg": theme.bg,
    "--s-bg-image": theme.bgImage,
    "--s-surface": theme.surface,
    "--s-text": theme.text,
    "--s-muted": theme.muted,
    "--s-accent": theme.accent,
    "--s-accent2": theme.accent2,
    "--s-head": theme.headingFont,
    "--s-body": theme.bodyFont,
    "--s-head-weight": theme.headingWeight,
  } as CSSProperties;
}

// Bullets are keyed by index, so focus moves synchronously around flushSync to keep DOM text and state in step.
function focusBullet(root: HTMLElement | null, index: number) {
  const el = root?.querySelector<HTMLElement>(`[data-edit="bullet-${index}"]`);
  if (!el) return;
  el.focus();
  const sel = window.getSelection();
  sel?.selectAllChildren(el);
  sel?.collapseToEnd();
}

export function SlideView({ slide, theme, editable = false, onChange, imageBusy, onGenerateImage, className }: Props) {
  const set = (patch: Partial<Slide>) => onChange?.(patch);
  const hasImage = slide.layout === "image-right" || slide.layout === "image-left";

  const bulletKeys = (i: number) => (e: KeyboardEvent<HTMLElement>, el: HTMLElement) => {
    const root = el.closest<HTMLElement>(".slide");
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const bullets = [...slide.bullets];
      bullets[i] = el.innerText.trim();
      bullets.splice(i + 1, 0, "");
      flushSync(() => set({ bullets }));
      focusBullet(root, i + 1);
    } else if (e.key === "Backspace" && el.innerText.trim() === "" && slide.bullets.length > 0) {
      e.preventDefault();
      // Move focus off this bullet first so the row that slides into its place gets its new text.
      if (i > 0) focusBullet(root, i - 1);
      else el.blur();
      flushSync(() => set({ bullets: slide.bullets.filter((_, j) => j !== i) }));
    }
  };

  const title = (
    <Editable
      as="div"
      className="slide-title"
      value={slide.title}
      editable={editable}
      placeholder="Title"
      onCommit={(title) => set({ title })}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          (e.currentTarget as HTMLElement).blur();
        }
      }}
    />
  );

  const subtitle =
    slide.subtitle || editable ? (
      <Editable
        className="slide-subtitle"
        value={slide.subtitle ?? ""}
        editable={editable}
        placeholder="Add a subtitle"
        onCommit={(subtitle) => set({ subtitle: subtitle || undefined })}
      />
    ) : null;

  const bullets =
    slide.bullets.length > 0 || (editable && slide.layout !== "title" && slide.layout !== "section" && slide.layout !== "quote") ? (
      <ul className="slide-bullets">
        {slide.bullets.map((b, i) => (
          <Editable
            key={`${slide.id}-${i}`}
            as="li"
            dataAttr={`bullet-${i}`}
            value={b}
            editable={editable}
            placeholder="Point"
            onCommit={(text) => {
              const next = [...slide.bullets];
              next[i] = text;
              set({ bullets: next });
            }}
            onKeyDown={bulletKeys(i)}
          />
        ))}
        {editable && slide.bullets.length === 0 && (
          <li className="slide-add-bullet" onClick={() => set({ bullets: [""] })}>
            Add a point
          </li>
        )}
      </ul>
    ) : null;

  const image = hasImage ? (
    <div className="slide-image" style={{ backgroundImage: slide.image?.url ? undefined : placeholderGradient(theme, slide.image?.prompt || slide.title) }}>
      {slide.image?.url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={slide.image.url} alt={slide.image.prompt} />
      )}
      {editable && onGenerateImage && (
        <button type="button" className="slide-image-btn" disabled={imageBusy} onClick={onGenerateImage}>
          {imageBusy ? "Generating..." : slide.image?.url ? "Regenerate image" : "Generate image"}
        </button>
      )}
      {editable && !onGenerateImage && !slide.image?.url && (
        <a className="slide-image-cta" href={WIREFLOW.url} target="_blank" rel="noopener noreferrer">
          <span>Placeholder.</span> Add AI images with a free {WIREFLOW.name} key
        </a>
      )}
    </div>
  ) : null;

  return (
    <div className={`slide slide--${slide.layout} ${theme.dark ? "is-dark" : ""} ${className ?? ""}`} style={themeVars(theme)}>
      <div className="slide-inner">
        {slide.layout === "title" || slide.layout === "section" ? (
          <div className="slide-stack">
            <div className="slide-rule" />
            {title}
            {subtitle}
          </div>
        ) : slide.layout === "quote" ? (
          <div className="slide-stack">
            <div className="slide-quote-mark">&ldquo;</div>
            {title}
            {subtitle}
          </div>
        ) : slide.layout === "stat" ? (
          <div className="slide-stack">
            {title}
            {subtitle}
            {bullets}
          </div>
        ) : hasImage ? (
          <>
            <div className="slide-text">
              {title}
              {bullets}
            </div>
            {image}
          </>
        ) : (
          <div className="slide-stack slide-stack--top">
            {title}
            <div className="slide-rule" />
            {bullets}
          </div>
        )}
      </div>
    </div>
  );
}
