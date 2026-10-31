/**
 * Justine De SALONIST — illustrative art generator
 * -------------------------------------------------
 * This project ships NO stock photography of real people. Until the salon supplies
 * licensed portfolio photographs, the site uses original, locally generated SVG artwork
 * that is CLEARLY LABELLED as illustrative.
 *
 * Run again with:  node tools/generate-art.mjs
 * (Requires Node 18+. No dependencies, no network access.)
 *
 * Output: assets/images/*.svg
 *
 * To replace a file with a real salon photograph, simply drop a .jpg/.webp with the same
 * base name into assets/images/ and update the matching entry in js/data.js (or use the
 * admin dashboard). See README.md -> "Replacing illustrative artwork".
 */

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'assets', 'images');
mkdirSync(OUT, { recursive: true });

/* ------------------------------------------------------------------ *
 * Deterministic pseudo random
 * ------------------------------------------------------------------ */
function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const n = (v) => Math.round(v * 100) / 100;

/* ------------------------------------------------------------------ *
 * Palettes — editorial, African-beauty inspired
 * ------------------------------------------------------------------ */
const PALETTES = {
  plum:        { a: '#33152A', b: '#120A12', strand: '#F5DCE7', accent: '#C0506B', warm: '#8E3A57' },
  burgundy:    { a: '#3E1322', b: '#170A10', strand: '#FFE3D0', accent: '#E08A9C', warm: '#9B2740' },
  ochre:       { a: '#4C3013', b: '#1B1108', strand: '#FFE1AE', accent: '#E0A45C', warm: '#8A5A18' },
  terracotta:  { a: '#4A1F14', b: '#1A0D08', strand: '#FFD8C2', accent: '#E0794F', warm: '#93401F' },
  teal:        { a: '#0F2E2C', b: '#07130F', strand: '#CFF3EA', accent: '#4FC3A6', warm: '#1B6A5C' },
  indigo:      { a: '#1A2144', b: '#0A0D1A', strand: '#D5DCFF', accent: '#7C8CE0', warm: '#2C3A7A' },
  charcoal:    { a: '#2E2A26', b: '#121110', strand: '#F2E0BE', accent: '#D9B678', warm: '#5A4A2E' },
  ivory:       { a: '#F7F0E7', b: '#E4D8C9', strand: '#3A322C', accent: '#7B2337', warm: '#B79C7B', light: true },
  sand:        { a: '#F2E4D2', b: '#DCC6A8', strand: '#2C2620', accent: '#96551F', warm: '#B08250', light: true }
};

/* ------------------------------------------------------------------ *
 * Shared SVG fragments
 * ------------------------------------------------------------------ */
function defs(p, seed, opts = {}) {
  const r = rng(seed);
  const rays = [];
  for (let i = 0; i < 5; i++) {
    rays.push(
      `<radialGradient id="g${i}" cx="${n(20 + r() * 60)}%" cy="${n(15 + r() * 60)}%" r="${n(45 + r() * 40)}%">` +
      `<stop offset="0%" stop-color="${i % 2 ? p.accent : p.strand}" stop-opacity="${n(0.16 + r() * 0.14)}"/>` +
      `<stop offset="100%" stop-color="${p.b}" stop-opacity="0"/></radialGradient>`
    );
  }
  return `<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="0.6" y2="1">
    <stop offset="0%" stop-color="${p.a}"/><stop offset="100%" stop-color="${p.b}"/>
  </linearGradient>
  <linearGradient id="sh" x1="0" y1="0" x2="1" y2="0.4">
    <stop offset="0%" stop-color="${p.strand}" stop-opacity="0.95"/>
    <stop offset="45%" stop-color="${p.accent}" stop-opacity="0.75"/>
    <stop offset="100%" stop-color="${p.b}" stop-opacity="0.25"/>
  </linearGradient>
  <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="${p.strand}" stop-opacity="0.55"/>
    <stop offset="60%" stop-color="${p.accent}" stop-opacity="0.18"/>
    <stop offset="100%" stop-color="${p.b}" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="vig" cx="50%" cy="42%" r="72%">
    <stop offset="55%" stop-color="#000" stop-opacity="0"/>
    <stop offset="100%" stop-color="#000" stop-opacity="${opts.vignette ?? 0.45}"/>
  </radialGradient>
  ${rays.join('')}
  <filter id="soft"><feGaussianBlur stdDeviation="${opts.blur ?? 26}"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="${seed % 500}"/>
    <feColorMatrix type="saturate" values="0"/>
    <feComponentTransfer><feFuncA type="linear" slope="${opts.grain ?? 0.07}"/></feComponentTransfer>
  </filter>
</defs>`;
}

/** Background glow stack */
function glow(seed) {
  const r = rng(seed + 7);
  let s = '';
  for (let i = 0; i < 5; i++) {
    s += `<ellipse cx="${n(r() * 1200)}" cy="${n(r() * 1500)}" rx="${n(260 + r() * 420)}" ry="${n(200 + r() * 380)}" fill="url(#g${i})" filter="url(#soft)"/>`;
  }
  return s;
}

/** Editorial frame + optional label */
function frame(w, h, label, p, seed) {
  const lum = p.light ? 'rgba(40,32,26,' : 'rgba(255,255,255,';
  return `${label ? `
  <g opacity="0.85">
    <line x1="${n(w * 0.06)}" y1="${n(h - 74)}" x2="${n(w * 0.06 + 42)}" y2="${n(h - 74)}" stroke="${lum}0.5)" stroke-width="2"/>
    <text x="${n(w * 0.06 + 56)}" y="${n(h - 66)}" font-family="Inter, Segoe UI, sans-serif" font-size="22" letter-spacing="3.4" fill="${lum}0.62)">${label}</text>
  </g>` : ''}
  <text x="${n(w * 0.06)}" y="${n(h * 0.115)}" font-family="Georgia, Times New Roman, serif" font-size="${n(w * 0.036)}" letter-spacing="${n(w * 0.012)}" fill="${lum}0.30)">JUSTINE DE SALONIST</text>
  <rect x="0" y="0" width="${w}" height="${h}" fill="url(#vig)"/>`;
}

function shell(w, h, p, seed, body, opts = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-hidden="true">
${defs(p, seed, opts)}
<rect width="${w}" height="${h}" fill="url(#bg)"/>
${glow(seed)}
${body}
<rect width="${w}" height="${h}" filter="url(#grain)" opacity="${opts.grainOpacity ?? 0.55}"/>
${frame(w, h, opts.label, p, seed)}
</svg>`;
}

/* ------------------------------------------------------------------ *
 * Style renderers (all accept a seed so every image is unique)
 * ------------------------------------------------------------------ */

/** Cornrows — clean rows of parallel partings that follow the head shape */
function cornrows(p, seed, w = 1200, h = 1500) {
  const r = rng(seed);
  let out = '';
  const rows = 11;
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    const x0 = w * (0.16 + t * 0.68);
    const bow = (t - 0.5) * w * 0.5 + (r() - 0.5) * 22;
    const x1 = x0 + bow * 0.55 + (r() - 0.5) * 18;
    const x2 = x0 + bow * 1.05;
    const sw = 7 + r() * 11;
    out += `<path d="M${n(x0)} ${n(h * 0.10)} C ${n(x0 - bow * 0.35)} ${n(h * 0.42)}, ${n(x1)} ${n(h * 0.66)}, ${n(x2)} ${n(h * 1.02)}" fill="none" stroke="url(#sh)" stroke-width="${n(sw)}" stroke-linecap="round" opacity="${n(0.35 + r() * 0.5)}"/>`;
    out += `<path d="M${n(x0 - 4)} ${n(h * 0.10)} C ${n(x0 - bow * 0.35 - 4)} ${n(h * 0.42)}, ${n(x1 - 4)} ${n(h * 0.66)}, ${n(x2 - 4)} ${n(h * 1.02)}" fill="none" stroke="${p.strand}" stroke-width="${n(1.2 + r())}" opacity="${n(0.10 + r() * 0.16)}"/>`;
  }
  // crown partings
  for (let i = 0; i < 6; i++) {
    const y = h * (0.12 + i * 0.055);
    out += `<path d="M${n(w * 0.1)} ${n(y)} Q ${n(w * 0.5)} ${n(y - 46 - r() * 30)}, ${n(w * 0.92)} ${n(y + 8)}" fill="none" stroke="${p.strand}" stroke-width="1.6" opacity="${n(0.08 + r() * 0.14)}"/>`;
  }
  return out;
}

/** Stitch lines — dense, precisely stitched rows with beaded stitch marks */
function stitchLines(p, seed, w = 1200, h = 1500) {
  const r = rng(seed);
  let out = '';
  const rows = 22;
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    const x = w * (0.09 + t * 0.82);
    const sw = 3 + r() * 6;
    const d = `M${n(x)} ${n(h * 0.08)} C ${n(x + (r() - 0.5) * 26)} ${n(h * 0.4)}, ${n(x + (r() - 0.5) * 30)} ${n(h * 0.72)}, ${n(x + (r() - 0.5) * 40)} ${n(h * 1.02)}`;
    out += `<path d="${d}" fill="none" stroke="url(#sh)" stroke-width="${n(sw)}" stroke-linecap="round" opacity="${n(0.3 + r() * 0.45)}"/>`;
    out += `<path d="${d}" fill="none" stroke="${p.strand}" stroke-width="${n(1.6)}" stroke-dasharray="9 13" opacity="${n(0.25 + r() * 0.35)}"/>`;
  }
  for (let i = 0; i < 4; i++) {
    const y = h * (0.16 + i * 0.2);
    out += `<path d="M${n(w * 0.08)} ${n(y)} Q ${n(w * 0.5)} ${n(y - 60)}, ${n(w * 0.94)} ${n(y + 6)}" fill="none" stroke="${p.strand}" stroke-width="2.4" stroke-dasharray="14 10" opacity="0.22"/>`;
  }
  return out;
}

/** Sasha locks / loc-inspired ropes — twisted strands with loc bodies */
function sasha(p, seed, w = 1200, h = 1500) {
  const r = rng(seed);
  let out = '';
  const ropes = 13;
  for (let i = 0; i < ropes; i++) {
    const t = i / (ropes - 1);
    const x = w * (0.13 + t * 0.74);
    const sw = 12 + r() * 16;
    const drift = (r() - 0.5) * 90;
    out += `<path d="M${n(x)} ${n(h * 0.07)} C ${n(x + drift)} ${n(h * 0.36)}, ${n(x - drift * 0.6)} ${n(h * 0.7)}, ${n(x + drift * 0.4)} ${n(h * 1.02)}" fill="none" stroke="url(#sh)" stroke-width="${n(sw)}" stroke-linecap="round" opacity="${n(0.4 + r() * 0.45)}"/>`;
    // twist highlights along each rope
    for (let k = 0; k < 14; k++) {
      const y = h * (0.09 + k * 0.065);
      const cx = x + Math.sin(k * 1.1 + i) * 9;
      out += `<ellipse cx="${n(cx)}" cy="${n(y)}" rx="${n(sw * 0.42)}" ry="${n(sw * 0.16)}" fill="${p.strand}" opacity="${n(0.10 + r() * 0.18)}"/>`;
    }
    if (r() > 0.55) {
      out += `<circle cx="${n(x + drift * 0.4)}" cy="${n(h * 0.5 + r() * 200)}" r="${n(sw * 0.5)}" fill="${p.accent}" opacity="0.35"/>`;
    }
  }
  // metal/gold cuffs
  for (let i = 0; i < 3; i++) {
    const y = h * (0.3 + i * 0.22);
    out += `<rect x="${n(w * 0.14)}" y="${n(y)}" width="${n(w * 0.72)}" height="7" fill="${p.warm}" opacity="0.5"/>`;
  }
  return out;
}

/** Protective styles — bantu knots / twists cluster */
function protective(p, seed, w = 1200, h = 1500) {
  const r = rng(seed);
  let out = '';
  const cols = 5, rows = 6;
  for (let c = 0; c < cols; c++) {
    for (let k = 0; k < rows; k++) {
      const cx = w * (0.16 + c * 0.17) + (k % 2 ? w * 0.035 : 0) + (r() - 0.5) * 18;
      const cy = h * (0.11 + k * 0.15) + (r() - 0.5) * 20;
      const rad = 34 + r() * 30;
      out += `<g>
        <circle cx="${n(cx)}" cy="${n(cy)}" r="${n(rad)}" fill="url(#sh)" opacity="${n(0.34 + r() * 0.4)}"/>
        <circle cx="${n(cx - rad * 0.25)}" cy="${n(cy - rad * 0.28)}" r="${n(rad * 0.5)}" fill="${p.strand}" opacity="${n(0.1 + r() * 0.2)}"/>
        <circle cx="${n(cx)}" cy="${n(cy)}" r="${n(rad * 0.98)}" fill="none" stroke="${p.accent}" stroke-width="1.4" opacity="0.35"/>
        <path d="M${n(cx - rad * 0.5)} ${n(cy + rad * 0.75)} Q ${n(cx)} ${n(cy + rad * 1.5)}, ${n(cx + rad * 0.7)} ${n(cy + rad * 0.5)}" fill="none" stroke="${p.strand}" stroke-width="2.2" opacity="0.18"/>
      </g>`;
    }
  }
  return out;
}

/** Contemporary African styling — geometry, texture, short crops */
function contemporary(p, seed, w = 1200, h = 1500) {
  const r = rng(seed);
  let out = '';
  // angular hair mass
  for (let i = 0; i < 26; i++) {
    const x = w * (0.08 + r() * 0.84);
    const y = h * (0.06 + r() * 0.5);
    const len = 70 + r() * 240;
    const sw = 2 + r() * 9;
    out += `<path d="M${n(x)} ${n(y)} q ${n((r() - 0.5) * 60)} ${n(len * 0.6)}, ${n((r() - 0.5) * 80)} ${n(len)}" fill="none" stroke="url(#sh)" stroke-width="${n(sw)}" stroke-linecap="round" opacity="${n(0.3 + r() * 0.5)}"/>`;
  }
  // crisp shapes
  out += `<path d="M${n(w * 0.1)} ${n(h * 0.72)} Q ${n(w * 0.5)} ${n(h * 0.52)} ${n(w * 0.9)} ${n(h * 0.7)}" fill="none" stroke="${p.accent}" stroke-width="4" opacity="0.45"/>`;
  out += `<circle cx="${n(w * 0.5)}" cy="${n(h * 0.62)}" r="${n(w * 0.2)}" fill="none" stroke="${p.strand}" stroke-width="2" opacity="0.25"/>`;
  out += `<path d="M${n(w * 0.2)} ${n(h * 0.86)} L ${n(w * 0.8)} ${n(h * 0.86)}" stroke="${p.strand}" stroke-width="3" opacity="0.2"/>`;
  for (let i = 0; i < 5; i++) {
    out += `<rect x="${n(w * (0.16 + i * 0.15))}" y="${n(h * (0.9 + (i % 2) * 0.03))}" width="${n(w * 0.07)}" height="${n(h * 0.02)}" fill="${p.strand}" opacity="0.16"/>`;
  }
  return out;
}

/* ------------------------------------------------------------------ *
 * Hero artwork: stylised editorial figure silhouette + hair mass
 * ------------------------------------------------------------------ */
function heroFigure(p, seed, w = 1600, h = 1000, variant = 'long') {
  const r = rng(seed);
  const cx = w * 0.66;
  const headCY = h * 0.4;
  const headRX = h * 0.16;
  const headRY = h * 0.2;
  let hair = '';
  const HAIR_FILL = ' fill="#241823" opacity="0.98"';
  if (variant === 'long') {
    hair = `<path d="M${n(cx - headRX * 1.5)} ${n(headCY - headRY * 0.7)}
      C ${n(cx - headRX * 2.35)} ${n(headCY + headRY * 2.1)}, ${n(cx - headRX * 1.7)} ${n(h * 0.98)}, ${n(cx - headRX * 1.1)} ${n(h * 1.06)}
      L ${n(cx + headRX * 1.15)} ${n(h * 1.06)}
      C ${n(cx + headRX * 1.8)} ${n(h * 0.95)}, ${n(cx + headRX * 2.35)} ${n(headCY + headRY * 2.0)}, ${n(cx + headRX * 1.5)} ${n(headCY - headRY * 0.7)}
      C ${n(cx + headRX * 0.9)} ${n(headCY - headRY * 2.1)}, ${n(cx - headRX * 0.9)} ${n(headCY - headRY * 2.1)}, ${n(cx - headRX * 1.5)} ${n(headCY - headRY * 0.7)} Z"${HAIR_FILL}/>`;
  } else {
    hair = `<path d="M${n(cx - headRX * 1.32)} ${n(headCY - headRY * 0.35)}
      C ${n(cx - headRX * 1.65)} ${n(headCY + headRY * 0.9)}, ${n(cx - headRX * 1.25)} ${n(headCY + headRY * 1.35)}, ${n(cx - headRX * 0.7)} ${n(headCY + headRY * 1.2)}
      L ${n(cx + headRX * 0.7)} ${n(headCY + headRY * 1.2)}
      C ${n(cx + headRX * 1.3)} ${n(headCY + headRY * 1.35)}, ${n(cx + headRX * 1.68)} ${n(headCY + headRY * 0.8)}, ${n(cx + headRX * 1.32)} ${n(headCY - headRY * 0.35)}
      C ${n(cx + headRX * 0.95)} ${n(headCY - headRY * 1.95)}, ${n(cx - headRX * 0.95)} ${n(headCY - headRY * 1.95)}, ${n(cx - headRX * 1.32)} ${n(headCY - headRY * 0.35)} Z"${HAIR_FILL}/>`;
  }
  // braid strands flowing through the hair mass
  let strands = '';
  for (let i = 0; i < 18; i++) {
    const t = i / 17;
    const x = cx - headRX * 1.5 + t * headRX * 3;
    const sw = 3 + r() * 10;
    strands += `<path d="M${n(x)} ${n(headCY - headRY * 1.85)} C ${n(x + (r() - 0.5) * 55)} ${n(headCY)}, ${n(x + (r() - 0.5) * 70)} ${n(h * 0.78)}, ${n(x + (r() - 0.5) * 90)} ${n(h * 1.04)}" fill="none" stroke="url(#sh)" stroke-width="${n(sw)}" stroke-linecap="round" opacity="${n(0.25 + r() * 0.4)}"/>`;
  }
  return `
  <g>
    <!-- shoulders / bust -->
    <path d="M${n(cx - h * 0.5)} ${n(h * 1.06)} C ${n(cx - h * 0.42)} ${n(h * 0.72)}, ${n(cx - headRX * 1.3)} ${n(h * 0.62)}, ${n(cx)} ${n(h * 0.6)}
      C ${n(cx + headRX * 1.3)} ${n(h * 0.62)}, ${n(cx + h * 0.44)} ${n(h * 0.72)}, ${n(cx + h * 0.52)} ${n(h * 1.06)} Z"
      fill="#100C10" opacity="0.92"/>
    <!-- neck -->
    <rect x="${n(cx - headRX * 0.42)}" y="${n(headCY + headRY * 0.5)}" width="${n(headRX * 0.84)}" height="${n(headRY * 1.2)}" rx="${n(headRX * 0.3)}" fill="#170F14" opacity="0.95"/>
    <!-- head -->
    <ellipse cx="${n(cx)}" cy="${n(headCY)}" rx="${n(headRX)}" ry="${n(headRY)}" fill="#1C1219" opacity="0.96"/>
    <!-- hair mass -->
    <g>${hair}</g>
    ${strands}
    <!-- rim light -->
    <path d="M${n(cx + headRX * 0.98)} ${n(headCY - headRY * 1.6)} C ${n(cx + headRX * 1.5)} ${n(headCY - headRY * 0.3)}, ${n(cx + headRX * 1.35)} ${n(headCY + headRY * 0.8)}, ${n(cx + headRX * 0.85)} ${n(headCY + headRY * 1.35)}"
      fill="none" stroke="url(#rim)" stroke-width="${n(headRX * 0.22)}" stroke-linecap="round"/>
  </g>`;
}

/* ------------------------------------------------------------------ *
 * Build the file set
 * ------------------------------------------------------------------ */
const labelFor = (s) => `ILLUSTRATIVE ARTWORK — ${s}`;

const files = [];

/* Hero — homepage (wide) */
files.push({
  name: 'hero-hairstyling.svg',
  svg: shell(1600, 1000, PALETTES.plum, 101, heroFigure(PALETTES.plum, 101, 1600, 1000, 'long'), {
    vignette: 0.6, grain: 0.05, blur: 34, label: ''
  })
});

/* Hero — inner pages (wide but calmer) */
files.push({
  name: 'pattern-hero-inner.svg',
  svg: shell(1600, 700, PALETTES.charcoal, 202, contemporary(PALETTES.charcoal, 202, 1600, 700), {
    vignette: 0.55, blur: 40, label: ''
  })
});

/* Services (5 categories) — portrait */
files.push({ name: 'service-cornrows.svg', svg: shell(1200, 1500, PALETTES.burgundy, 311, cornrows(PALETTES.burgundy, 311), { label: labelFor('CORNROWS') }) });
files.push({ name: 'service-stitch-lines.svg', svg: shell(1200, 1500, PALETTES.ochre, 312, stitchLines(PALETTES.ochre, 312), { label: labelFor('STITCH LINES') }) });
files.push({ name: 'service-sasha-locks.svg', svg: shell(1200, 1500, PALETTES.teal, 313, sasha(PALETTES.teal, 313), { label: labelFor('SASHA LOCKS') }) });
files.push({ name: 'service-protective.svg', svg: shell(1200, 1500, PALETTES.indigo, 314, protective(PALETTES.indigo, 314), { label: labelFor('PROTECTIVE STYLES') }) });
files.push({ name: 'service-contemporary.svg', svg: shell(1200, 1500, PALETTES.terracotta, 315, contemporary(PALETTES.terracotta, 315), { label: labelFor('CONTEMPORARY AFRICAN') }) });

/* Gallery — 12 mixed pieces */
const galleryPlan = [
  ['gallery-01.svg', PALETTES.plum, cornrows, 401],
  ['gallery-02.svg', PALETTES.ochre, stitchLines, 402],
  ['gallery-03.svg', PALETTES.teal, sasha, 403],
  ['gallery-04.svg', PALETTES.indigo, protective, 404],
  ['gallery-05.svg', PALETTES.terracotta, contemporary, 405],
  ['gallery-06.svg', PALETTES.burgundy, stitchLines, 406],
  ['gallery-07.svg', PALETTES.charcoal, sasha, 407],
  ['gallery-08.svg', PALETTES.ivory, cornrows, 408],
  ['gallery-09.svg', PALETTES.sand, protective, 409],
  ['gallery-10.svg', PALETTES.ivory, contemporary, 410],
  ['gallery-11.svg', PALETTES.plum, sasha, 411],
  ['gallery-12.svg', PALETTES.burgundy, cornrows, 412]
];
for (const [name, pal, render, seed] of galleryPlan) {
  files.push({ name, svg: shell(1200, 1500, pal, seed, render(pal, seed), { label: labelFor('SAMPLE PORTFOLIO') }) });
}

/* Branches — landscape */
files.push({
  name: 'branch-kehancha.svg',
  svg: shell(1400, 900, PALETTES.terracotta, 501, cornrows(PALETTES.terracotta, 501, 1400, 900) + contemporary(PALETTES.terracotta, 502, 1400, 900), {
    label: '', vignette: 0.5
  })
});
files.push({
  name: 'branch-kurutiyange.svg',
  svg: shell(1400, 900, PALETTES.indigo, 503, stitchLines(PALETTES.indigo, 503, 1400, 900) + sasha(PALETTES.indigo, 504, 1400, 900), {
    label: '', vignette: 0.5
  })
});

/* About — studio / craft */
files.push({
  name: 'about-studio.svg',
  svg: shell(1400, 1000, PALETTES.charcoal, 601, sasha(PALETTES.charcoal, 601, 1400, 1000) + protective(PALETTES.charcoal, 602, 1400, 800), {
    label: '', vignette: 0.5
  })
});

/* Booking page banner */
files.push({
  name: 'booking-banner.svg',
  svg: shell(1600, 600, PALETTES.burgundy, 701, cornrows(PALETTES.burgundy, 701, 1600, 600), { label: '', vignette: 0.5 })
});

/* Open Graph / share image */
files.push({
  name: 'og-image.svg',
  svg: shell(1200, 630, PALETTES.plum, 801, heroFigure(PALETTES.plum, 801, 1200, 630, 'short') + cornrows(PALETTES.plum, 802, 1200, 630), {
    vignette: 0.55, blur: 30, label: ''
  })
});

for (const f of files) {
  writeFileSync(join(OUT, f.name), f.svg.replace(/\n\s+/g, '\n').trim() + '\n', 'utf8');
}

/* Favicon + mark (brand monogram, not illustrative) */
writeFileSync(join(OUT, '..', 'icons', 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
<rect width="64" height="64" rx="14" fill="#7B2337"/>
<path d="M24 14v26c0 6-3.6 9.4-9 9.4-1.6 0-3-.3-4.4-1l1.9-5.2c.8.4 1.6.6 2.4.6 2 0 3.1-1.2 3.1-3.6V14z" fill="#F8F4EE"/>
<path d="M36 14c6.6 0 11 3.3 11 8 0 3.6-2.3 6.2-6 7.3 4.3 1 6.8 3.8 6.8 7.7 0 5.4-4.7 9-12 9-4.2 0-8-1-11-2.6l2.3-5.2c2.5 1.4 5.4 2.1 8.4 2.1 4 0 6.3-1.5 6.3-4 0-2.4-2.2-3.7-6.6-3.7h-2.9v-5.1h2.7c3.9 0 6-1.3 6-3.6 0-2.3-2-3.6-5.4-3.6-2.7 0-5.3.7-7.6 2l-2.2-5.1C31.1 14.8 33.4 14 36 14z" fill="#E6C79C"/>
</svg>
`, 'utf8');

console.log(`Generated ${files.length} illustrative SVG images in assets/images`);
