// Writes the placeholder photos used by the demo deck (DELTA_DEMO=1) into public/demo.
// Pure SVG, deterministic, no network. Run: node scripts/demo-images.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = new URL("../public/demo/", import.meta.url);
mkdirSync(OUT, { recursive: true });

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const r = (a, b) => a + rnd() * (b - a);

const W = 1600;
const H = 1000;

const grain = `
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
    <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.09 0"/>
    <feComposite in2="SourceGraphic" operator="in"/>
  </filter>
  <filter id="soft"><feGaussianBlur stdDeviation="18"/></filter>
  <filter id="blur6"><feGaussianBlur stdDeviation="6"/></filter>`;

const wrap = (defs, body, vignette = 0.55) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
<defs>${grain}
  <radialGradient id="vig" cx="50%" cy="45%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="${vignette}"/></radialGradient>
${defs}</defs>
${body}
<rect width="100%" height="100%" fill="url(#vig)"/>
<rect width="100%" height="100%" filter="url(#grain)"/>
</svg>`;

function bean(x, y, s, rot, tone) {
  const id = `b${Math.floor(rnd() * 1e9)}`;
  const [c1, c2] = tone;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})">
  <ellipse cx="6" cy="10" rx="44" ry="32" fill="#000" opacity="0.45" filter="url(#blur6)"/>
  <radialGradient id="${id}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
  <ellipse cx="0" cy="0" rx="42" ry="30" fill="url(#${id})"/>
  <path d="M-36 4 C -14 -14, 10 18, 36 -4" stroke="#1a0d06" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.85"/>
  <ellipse cx="-14" cy="-14" rx="16" ry="6" fill="#fff" opacity="0.10" transform="rotate(-12)"/>
</g>`;
}

const beanTones = [
  ["#7a4a2b", "#2b160b"],
  ["#6b3f22", "#241208"],
  ["#8a5733", "#331a0c"],
  ["#5e341b", "#1e0f06"],
];

// 1. Overhead roasted beans with a warm light falloff.
{
  seed = 11;
  let beans = "";
  for (let i = 0; i < 230; i++) beans += bean(r(-60, W + 60), r(-60, H + 60), r(0.9, 1.35), r(0, 360), beanTones[i % 4]);
  writeFileSync(
    new URL("beans.svg", OUT),
    wrap(
      `<radialGradient id="light" cx="70%" cy="25%" r="70%"><stop offset="0" stop-color="#ffb36b" stop-opacity="0.35"/><stop offset="1" stop-color="#ffb36b" stop-opacity="0"/></radialGradient>`,
      `<rect width="100%" height="100%" fill="#1b0e07"/>${beans}<rect width="100%" height="100%" fill="url(#light)"/>`,
      0.7,
    ),
  );
}

// 2. Top-down latte on a stone counter.
{
  seed = 23;
  let scatter = "";
  for (let i = 0; i < 14; i++) scatter += bean(r(980, 1520), r(560, 960), r(0.8, 1.0), r(0, 360), beanTones[i % 4]);
  for (let i = 0; i < 6; i++) scatter += bean(r(90, 360), r(80, 300), r(0.8, 1.0), r(0, 360), beanTones[i % 4]);
  writeFileSync(
    new URL("cup.svg", OUT),
    wrap(
      `<linearGradient id="stone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9cfc2"/><stop offset="1" stop-color="#b8ab9a"/></linearGradient>
  <radialGradient id="saucer" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#fbfaf7"/><stop offset="1" stop-color="#d8d3cb"/></radialGradient>
  <radialGradient id="cupwall" cx="50%" cy="50%" r="50%"><stop offset="0.82" stop-color="#e9e5de"/><stop offset="1" stop-color="#ffffff"/></radialGradient>
  <radialGradient id="crema" cx="48%" cy="46%" r="55%"><stop offset="0" stop-color="#c98a52"/><stop offset="0.6" stop-color="#9a5a2c"/><stop offset="1" stop-color="#5c2e12"/></radialGradient>
  <radialGradient id="milk" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#fff8ee"/><stop offset="1" stop-color="#ecd9c0"/></radialGradient>`,
      `<rect width="100%" height="100%" fill="url(#stone)"/>
<g opacity="0.25">${Array.from({ length: 9 }, (_, i) => `<path d="M${-100 + i * 220} 0 C ${100 + i * 200} 300, ${-50 + i * 230} 700, ${150 + i * 210} 1000" stroke="#fff" stroke-width="${r(1, 3).toFixed(1)}" fill="none"/>`).join("")}</g>
${scatter}
<ellipse cx="830" cy="540" rx="360" ry="360" fill="#3b2a1d" opacity="0.35" filter="url(#soft)"/>
<circle cx="800" cy="500" r="340" fill="url(#saucer)"/>
<circle cx="800" cy="500" r="300" fill="none" stroke="#cfc8bd" stroke-width="3"/>
<path d="M1050 420 q 150 -20 160 80 q -10 100 -160 80" fill="none" stroke="#f4f1ec" stroke-width="44" stroke-linecap="round"/>
<ellipse cx="820" cy="520" rx="245" ry="245" fill="#000" opacity="0.25" filter="url(#blur6)"/>
<circle cx="800" cy="500" r="240" fill="url(#cupwall)"/>
<circle cx="800" cy="500" r="205" fill="url(#crema)"/>
<path d="M800 600 C 690 520, 690 400, 770 395 C 790 393, 800 410, 800 430 C 800 410, 810 393, 830 395 C 910 400, 910 520, 800 600 Z" fill="url(#milk)" opacity="0.95"/>
<path d="M800 430 C 802 480, 800 540, 800 600" stroke="#c98a52" stroke-width="5" fill="none" opacity="0.7"/>
<ellipse cx="740" cy="400" rx="60" ry="22" fill="#fff" opacity="0.12" transform="rotate(-25 740 400)"/>`,
      0.4,
    ),
  );
}

// 3. Roastery shelf of kraft bags, warm side light.
{
  seed = 37;
  const labels = ["#e8542a", "#1f3a2e", "#f2c14e", "#2b59ff", "#f4ede1", "#c8f25c"];
  const bag = (x, y, w, h, li) => {
    const lab = labels[li % labels.length];
    const dark = lab === "#f4ede1" || lab === "#f2c14e" || lab === "#c8f25c" ? "#1a1410" : "#f4ede1";
    return `<g>
  <rect x="${x + 10}" y="${y + 18}" width="${w}" height="${h}" rx="10" fill="#000" opacity="0.35" filter="url(#blur6)"/>
  <path d="M${x} ${y + 40} L${x + 12} ${y} L${x + w - 12} ${y} L${x + w} ${y + 40} L${x + w} ${y + h} Q ${x + w / 2} ${y + h + 8} ${x} ${y + h} Z" fill="url(#kraft)"/>
  <rect x="${x + 12}" y="${y}" width="${w - 24}" height="26" fill="#b88a5a"/>
  <path d="M${x + 12} ${y + 26} L${x + w - 12} ${y + 26}" stroke="#8a6238" stroke-width="3"/>
  <rect x="${x + w * 0.14}" y="${y + h * 0.36}" width="${w * 0.72}" height="${h * 0.4}" rx="6" fill="${lab}"/>
  <rect x="${x + w * 0.22}" y="${y + h * 0.45}" width="${w * 0.4}" height="8" rx="4" fill="${dark}" opacity="0.85"/>
  <rect x="${x + w * 0.22}" y="${y + h * 0.45 + 20}" width="${w * 0.26}" height="6" rx="3" fill="${dark}" opacity="0.55"/>
  <circle cx="${x + w * 0.68}" cy="${y + h * 0.62}" r="${w * 0.07}" fill="none" stroke="${dark}" stroke-width="4" opacity="0.7"/>
  <rect x="${x}" y="${y}" width="${w * 0.18}" height="${h}" fill="#fff" opacity="0.08"/>
</g>`;
  };
  let shelves = "";
  for (const [row, y] of [[0, 120], [1, 560]]) {
    let x = 40;
    let i = row * 3;
    while (x < W) {
      const w = r(170, 210);
      const h = r(300, 340);
      shelves += bag(x, y + (340 - h), w, h, i++);
      x += w + r(26, 44);
    }
    shelves += `<rect x="0" y="${y + 340}" width="${W}" height="34" fill="#3a2414"/><rect x="0" y="${y + 340}" width="${W}" height="6" fill="#6b4626"/>`;
  }
  writeFileSync(
    new URL("bags.svg", OUT),
    wrap(
      `<linearGradient id="wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a1a10"/><stop offset="1" stop-color="#4a3020"/></linearGradient>
  <linearGradient id="kraft" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6ac7a"/><stop offset="1" stop-color="#a87a4a"/></linearGradient>
  <radialGradient id="sun" cx="85%" cy="15%" r="80%"><stop offset="0" stop-color="#ffcf8a" stop-opacity="0.45"/><stop offset="1" stop-color="#ffcf8a" stop-opacity="0"/></radialGradient>`,
      `<rect width="100%" height="100%" fill="url(#wall)"/>${shelves}<rect width="100%" height="100%" fill="url(#sun)"/>`,
      0.6,
    ),
  );
}

// 4. Subscription box, top down, on a light oak floor.
{
  seed = 53;
  let planks = "";
  for (let i = 0; i < 9; i++) {
    const y = i * 120;
    planks += `<rect x="0" y="${y}" width="${W}" height="118" fill="${["#d9b88f", "#d2b086", "#ddbf98"][i % 3]}"/>`;
    for (let k = 0; k < 5; k++) planks += `<path d="M0 ${y + r(15, 105)} C 400 ${y + r(10, 110)}, 900 ${y + r(10, 110)}, ${W} ${y + r(15, 105)}" stroke="#b48d62" stroke-width="${r(1, 2.5).toFixed(1)}" fill="none" opacity="0.5"/>`;
    planks += `<rect x="0" y="${y + 116}" width="${W}" height="4" fill="#a98157" opacity="0.6"/>`;
  }
  let inside = "";
  for (let i = 0; i < 22; i++) inside += bean(r(560, 1050), r(640, 760), r(0.55, 0.7), r(0, 360), beanTones[i % 4]);
  writeFileSync(
    new URL("box.svg", OUT),
    wrap(
      `<linearGradient id="card" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c49a68"/><stop offset="1" stop-color="#a77d4d"/></linearGradient>
  <linearGradient id="inner" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6e4a2a"/><stop offset="1" stop-color="#8f6538"/></linearGradient>`,
      `${planks}
<rect x="470" y="200" width="700" height="620" rx="8" fill="#000" opacity="0.35" filter="url(#soft)"/>
<path d="M440 180 L1160 180 L1260 60 L340 60 Z" fill="#b98d5b"/>
<path d="M440 180 L340 300 L340 760 L440 860 Z" fill="#b3875a"/>
<path d="M1160 180 L1260 300 L1260 760 L1160 860 Z" fill="#a67c4e"/>
<rect x="440" y="180" width="720" height="680" fill="url(#card)"/>
<rect x="470" y="210" width="660" height="620" fill="url(#inner)"/>
<path d="M470 210 L600 330 L560 520 L470 600 Z" fill="#f4ede1" opacity="0.92"/>
<path d="M1130 210 L1000 300 L1060 500 L1130 560 Z" fill="#efe6d6" opacity="0.92"/>
<g transform="rotate(-8 680 440)">
  <rect x="560" y="260" width="230" height="330" rx="12" fill="#1f3a2e"/>
  <rect x="560" y="260" width="230" height="40" rx="8" fill="#16291f"/>
  <rect x="595" y="360" width="160" height="110" rx="8" fill="#f4ede1"/>
  <rect x="615" y="385" width="90" height="10" rx="5" fill="#1f3a2e"/>
  <rect x="615" y="408" width="60" height="7" rx="3" fill="#1f3a2e" opacity="0.6"/>
</g>
<g transform="rotate(7 930 430)">
  <rect x="820" y="250" width="230" height="330" rx="12" fill="#e8542a"/>
  <rect x="820" y="250" width="230" height="40" rx="8" fill="#c94420"/>
  <rect x="855" y="350" width="160" height="110" rx="8" fill="#f4ede1"/>
  <rect x="875" y="375" width="90" height="10" rx="5" fill="#e8542a"/>
  <rect x="875" y="398" width="60" height="7" rx="3" fill="#e8542a" opacity="0.6"/>
</g>
${inside}
<rect x="440" y="180" width="720" height="14" fill="#fff" opacity="0.12"/>`,
      0.45,
    ),
  );
}

console.log("wrote public/demo/{beans,cup,bags,box}.svg");
