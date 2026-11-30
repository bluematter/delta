"use client";

import { useLayoutEffect, useRef, type KeyboardEvent } from "react";

type Props = {
  value: string;
  editable: boolean;
  onCommit?: (value: string) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLElement>, el: HTMLElement) => void;
  className?: string;
  placeholder?: string;
  as?: "div" | "span" | "li";
  dataAttr?: string;
};

// Uncontrolled contentEditable: the DOM owns the text while focused, React syncs it when not.
export function Editable({ value, editable, onCommit, onKeyDown, className, placeholder, as = "div", dataAttr }: Props) {
  const ref = useRef<HTMLElement | null>(null);

  // Layout effect so text is synced before any focus move in the same commit.
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && document.activeElement !== el && el.innerText !== value) el.innerText = value;
  }, [value]);

  const Tag = as;
  if (!editable) {
    return (
      <Tag className={className} data-edit={dataAttr}>
        {value}
      </Tag>
    );
  }

  return (
    <Tag
      ref={(el: HTMLElement | null) => {
        ref.current = el;
      }}
      className={className}
      data-edit={dataAttr}
      data-placeholder={placeholder}
      contentEditable
      suppressContentEditableWarning
      spellCheck
      onBlur={(e) => {
        const next = e.currentTarget.innerText.replace(/\n+$/g, "").trim();
        if (next !== value) onCommit?.(next);
      }}
      onPaste={(e) => {
        e.preventDefault();
        const text = e.clipboardData.getData("text/plain").replace(/\s*\n\s*/g, " ");
        document.execCommand("insertText", false, text);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") (e.currentTarget as HTMLElement).blur();
        onKeyDown?.(e, e.currentTarget as HTMLElement);
      }}
    />
  );
}
