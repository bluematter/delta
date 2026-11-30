"use client";

import type { CSSProperties, KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { placeholderGradient, type Theme } from "@/lib/themes";
import { wantsImage, type Slide } from "@/lib/types";
import { Editable } from "./Editable";

type Props = {
  slide: Slide;
  theme: Theme;
  editable?: boolean;
  onChange?: (patch: Partial<Slide>) => void;
  imageBusy?: boolean;
  onImageClick?: () => void;
  number?: number;
  className?: string;
};

export function themeVars(theme: Theme): CSSProperties {
  return {
    "--s-bg": theme.bg,
    "--s-bg-image": theme.bgImage,
    "--s-surface": theme.surface,
    "--s-line": theme.line,
    "--s-text": theme.text,
    "--s-muted": theme.muted,
    "--s-accent": theme.accent,
    "--s-accent2": theme.accent2,
    "--s-on-accent": theme.onAccent,
    "--s-head": theme.headingFont,
    "--s-body": theme.bodyFont,
    "--s-head-weight": theme.headingWeight,
    "--s-head-track": theme.headingTracking,
    "--s-head-scale": theme.headingScale,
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

function splitCard(text: string): [string, string] {
  const i = text.indexOf(":");
  return i > 0 && i < 40 ? [text.slice(0, i).trim(), text.slice(i + 1).trim()] : ["", text];
}

export function SlideView({ slide, theme, editable = false, onChange, imageBusy, onImageClick, number, className }: Props) {
  const set = (patch: Partial<Slide>) => onChange?.(patch);
  const showImage = wantsImage(slide);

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

  const bulletItem = (b: string, i: number) => (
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
  );

  const bullets =
    slide.bullets.length > 0 || editable ? (
      <ul className="slide-bullets">
        {slide.bullets.map(bulletItem)}
        {editable && slide.bullets.length === 0 && (
          <li className="slide-add-bullet" onClick={() => set({ bullets: [""] })}>
            Add a point
          </li>
        )}
      </ul>
    ) : null;

  const image = showImage ? (
    <div
      className={`slide-image ${imageBusy ? "is-busy" : ""} ${onImageClick ? "is-clickable" : ""}`}
      style={{ backgroundImage: slide.image?.url || imageBusy ? undefined : placeholderGradient(theme, slide.image?.prompt || slide.title) }}
      onClick={onImageClick}
    >
      {slide.image?.url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={slide.image.url} alt={slide.image.prompt} />
      )}
      {imageBusy && (
        <div className="slide-image-shimmer">
          <span>Generating image</span>
        </div>
      )}
    </div>
  ) : null;

  const footer =
    number && slide.layout !== "title" && slide.layout !== "image-full" ? <div className="slide-num">{String(number).padStart(2, "0")}</div> : null;

  let body;
  switch (slide.layout) {
    case "title":
      body = image ? (
        <div className="slide-split slide-split--cover">
          <div className="slide-text">
            <div className="slide-mark" />
            {title}
            {subtitle}
          </div>
          {image}
        </div>
      ) : (
        <div className="slide-inner">
          <div className="slide-stack">
            <div className="slide-mark" />
            {title}
            {subtitle}
          </div>
        </div>
      );
      break;
    case "section":
      body = (
        <div className="slide-inner">
          <div className="slide-stack">
            <div className="slide-mark" />
            {title}
            {subtitle}
          </div>
        </div>
      );
      break;
    case "quote":
      body = (
        <div className="slide-inner">
          <div className="slide-stack">
            <div className="slide-quote-mark">&ldquo;</div>
            {title}
            <div className="slide-attrib">
              <span className="slide-attrib-rule" />
              {subtitle}
            </div>
          </div>
        </div>
      );
      break;
    case "stat":
      body = (
        <div className="slide-inner">
          <div className="slide-stack">
            {title}
            {subtitle}
            {bullets}
          </div>
        </div>
      );
      break;
    case "image-full":
      body = (
        <>
          {image}
          <div className="slide-scrim" />
          <div className="slide-inner">
            <div className="slide-stack">
              {title}
              {subtitle}
            </div>
          </div>
        </>
      );
      break;
    case "image-left":
    case "image-right":
      body = (
        <div className="slide-split">
          <div className="slide-text">
            {title}
            {bullets}
          </div>
          {image}
        </div>
      );
      break;
    case "cards":
      body = (
        <div className="slide-inner">
          <div className="slide-stack slide-stack--top">
            {title}
            <div className="slide-cards" style={{ "--cols": Math.min(4, Math.max(2, slide.bullets.length)) } as CSSProperties}>
              {slide.bullets.map((b, i) => {
                const [label, text] = splitCard(b);
                const commit = (l: string, t: string) => {
                  const next = [...slide.bullets];
                  next[i] = l ? `${l}: ${t}` : t;
                  set({ bullets: next });
                };
                return (
                  <div className="slide-card" key={`${slide.id}-c${i}`}>
                    <div className="slide-card-num">{String(i + 1).padStart(2, "0")}</div>
                    {(label || editable) && (
                      <Editable className="slide-card-label" value={label} editable={editable} placeholder="Label" onCommit={(l) => commit(l, text)} />
                    )}
                    <Editable className="slide-card-text" value={text} editable={editable} placeholder="Detail" onCommit={(t) => commit(label, t)} />
                  </div>
                );
              })}
              {editable && slide.bullets.length < 4 && (
                <button type="button" className="slide-card slide-card--add" onClick={() => set({ bullets: [...slide.bullets, "Label: detail"] })}>
                  + Card
                </button>
              )}
            </div>
          </div>
        </div>
      );
      break;
    default:
      body = (
        <div className="slide-inner">
          <div className="slide-stack slide-stack--top">
            {title}
            {bullets}
          </div>
        </div>
      );
  }

  return (
    <div
      className={`slide slide--${slide.layout} ${showImage ? "has-image" : ""} ${theme.dark ? "is-dark" : ""} ${className ?? ""}`}
      style={themeVars(theme)}
    >
      {body}
      {footer}
    </div>
  );
}
