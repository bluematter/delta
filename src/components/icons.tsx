import type { SVGProps } from "react";
import type { Layout } from "@/lib/types";

type P = SVGProps<SVGSVGElement>;
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24" } as const;

export function LogoMark(props: P) {
  return (
    <svg viewBox="0 0 32 32" className="logo-mark" aria-hidden {...props}>
      <rect width="32" height="32" rx="9" fill="#141310" />
      <path d="M16 6.5 26 24.5H6Z" fill="#fff" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M16 15.5 21 24.5H11Z" fill="#f0521c" />
    </svg>
  );
}

export const Icon = {
  arrow: (p: P) => (<svg {...base} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>),
  back: (p: P) => (<svg {...base} {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>),
  spark: (p: P) => (<svg {...base} {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></svg>),
  slides: (p: P) => (<svg {...base} {...p}><rect x="3" y="5" width="18" height="12" rx="2" /><path d="M8 21h8M12 17v4" /></svg>),
  palette: (p: P) => (<svg {...base} {...p}><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.6 17 3 12 3Z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10.5" cy="7" r="1" /><circle cx="15" cy="7.5" r="1" /></svg>),
  image: (p: P) => (<svg {...base} {...p}><rect x="3" y="4" width="18" height="16" rx="2.5" /><circle cx="9" cy="10" r="1.8" /><path d="m21 16-5-5-9 9" /></svg>),
  play: (p: P) => (<svg {...base} {...p}><path d="M7 4.5v15l12-7.5Z" fill="currentColor" stroke="none" /></svg>),
  download: (p: P) => (<svg {...base} {...p}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>),
  plus: (p: P) => (<svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>),
  x: (p: P) => (<svg {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>),
  trash: (p: P) => (<svg {...base} {...p}><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" /></svg>),
  copy: (p: P) => (<svg {...base} {...p}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8" /></svg>),
  up: (p: P) => (<svg {...base} {...p}><path d="M12 19V5M6 11l6-6 6 6" /></svg>),
  down: (p: P) => (<svg {...base} {...p}><path d="M12 5v14M6 13l6 6 6-6" /></svg>),
  keyboard: (p: P) => (<svg {...base} {...p}><rect x="2.5" y="6" width="19" height="12" rx="2" /><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M8 14h8" /></svg>),
  check: (p: P) => (<svg {...base} strokeWidth={3} {...p}><path d="m5 12 5 5 9-10" /></svg>),
  chevron: (p: P) => (<svg {...base} {...p}><path d="m6 9 6 6 6-6" /></svg>),
  grip: (p: P) => (<svg viewBox="0 0 24 24" fill="currentColor" {...p}>{[7, 12, 17].map((y) => [9, 15].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" />))}</svg>),
  external: (p: P) => (<svg {...base} {...p}><path d="M14 5h5v5M19 5l-8 8M17 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4" /></svg>),
  file: (p: P) => (<svg {...base} {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" /><path d="M14 3v5h5" /></svg>),
  github: (p: P) => (<svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" /></svg>),
};

// Small schematic of each layout for the layout picker.
export function LayoutGlyph({ layout }: { layout: Layout }) {
  const ink = "currentColor";
  const soft = { fill: ink, opacity: 0.18 };
  const line = (x: number, y: number, w: number, o = 0.55) => <rect x={x} y={y} width={w} height="2.4" rx="1.2" fill={ink} opacity={o} />;
  const inner = (() => {
    switch (layout) {
      case "title":
        return (<>{line(8, 15, 6, 1)}<rect x="8" y="19" width="26" height="4.5" rx="1.5" fill={ink} />{line(8, 27, 18)}</>);
      case "section":
        return (<><rect x="8" y="16" width="30" height="5" rx="1.5" fill={ink} />{line(8, 25, 16)}</>);
      case "bullets":
        return (<><rect x="7" y="12" width="16" height="4" rx="1.4" fill={ink} />{[12, 19, 26].map((y) => <g key={y}>{line(30, y, 22)}</g>)}</>);
      case "cards":
        return (<><rect x="7" y="8" width="20" height="3.5" rx="1.4" fill={ink} />{[7, 23, 39].map((x) => <rect key={x} x={x} y="16" width="14" height="16" rx="2" {...soft} />)}</>);
      case "image-right":
        return (<><rect x="34" y="0" width="30" height="40" {...soft} /><rect x="7" y="13" width="20" height="4" rx="1.4" fill={ink} />{line(7, 21, 18)}{line(7, 26, 14)}</>);
      case "image-left":
        return (<><rect x="0" y="0" width="30" height="40" {...soft} /><rect x="37" y="13" width="20" height="4" rx="1.4" fill={ink} />{line(37, 21, 18)}{line(37, 26, 14)}</>);
      case "image-full":
        return (<><rect x="0" y="0" width="64" height="40" {...soft} /><rect x="7" y="24" width="30" height="4.5" rx="1.4" fill={ink} />{line(7, 31, 18)}</>);
      case "quote":
        return (<><text x="8" y="19" fontSize="16" fill={ink} fontFamily="Georgia">&ldquo;</text><rect x="12" y="18" width="38" height="4" rx="1.4" fill={ink} />{line(12, 27, 14)}</>);
      case "stat":
        return (<><rect x="8" y="9" width="24" height="12" rx="2" fill={ink} />{line(8, 25, 30)}{[8, 24, 40].map((x) => <g key={x}>{line(x, 31, 12, 0.35)}</g>)}</>);
    }
  })();
  return (
    <svg viewBox="0 0 64 40" aria-hidden>
      <rect x="0.5" y="0.5" width="63" height="39" rx="4" fill="none" stroke={ink} opacity="0.25" />
      <g style={{ clipPath: "inset(0 round 4px)" }}>{inner}</g>
    </svg>
  );
}
