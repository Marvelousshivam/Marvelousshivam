import fs from 'node:fs';
import { resolveRoot } from './io.mjs';

export function getAvatarDataUri(relPath = 'config/avatar-thumb.jpg') {
  const fullPath = resolveRoot(relPath);
  if (!fs.existsSync(fullPath)) return null;
  const b64 = fs.readFileSync(fullPath).toString('base64');
  return `data:image/jpeg;base64,${b64}`;
}

export function renderClippedAvatar({ clipId, cx, cy, r, dataUri, borderColor, borderWidth = 1.6 }) {
  const d = r * 2;
  return [
    `  <defs>`,
    `    <clipPath id="${clipId}">`,
    `      <circle cx="${cx}" cy="${cy}" r="${r}" />`,
    `    </clipPath>`,
    `  </defs>`,
    `  <image href="${dataUri}" x="${cx - r}" y="${cy - r}" width="${d}" height="${d}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})" />`,
    `  <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${borderColor}" stroke-width="${borderWidth}" />`,
  ].join('\n');
}

export const THEMES = {
  dark: {
    mode: 'dark',
    bg: '#171016',
    bgMid: '#22171E',
    bgWarm: '#1E1814',
    surface: '#21181E',
    surfaceAlt: '#241D22',
    surfaceBar: '#281E25',
    surfacePill: '#31242B',
    border: '#3D2E37',
    borderSoft: '#4D3944',
    rose: '#FFB1C8',
    roseDeep: '#F497B6',
    roseContainer: '#462234',
    roseBorder: '#6E3752',
    pillDarkText: '#3B091E',
    pillLightText: '#FFD8E4',
    gold: '#E9C16C',
    goldContainer: '#33291F',
    lavender: '#D0BCFF',
    lavenderContainer: '#2B2238',
    lavenderBorder: '#514266',
    mint: '#96F2D7',
    mintContainer: '#1F302B',
    peach: '#FFB4AB',
    text: '#F9EEF2',
    subtext: '#C9B8C0',
    muted: '#A6959E',
    track: '#2D2329',
    mistOpacity: 0.12,
    heatmap: ['#281E24', '#52283B', '#8E3E61', '#D96D96', '#FFB1C8', '#E9C16C'],
    matrixTrail: '#3C202E',
    matrixHlTrail: '#4D3C1D',
    matrixHead: '#FFE4EC',
    matrixHlHead: '#FFF3D1',
    invaderEmpty: '#241B20',
    invaderGlow: ['#8E3E61', '#D96D96', '#FFB1C8', '#FFE082'],
  },
  light: {
    mode: 'light',
    bg: '#FFF8F9',
    bgMid: '#FDF0F4',
    bgWarm: '#F8F2EC',
    surface: '#FFFFFF',
    surfaceAlt: '#FFFFFF',
    surfaceBar: '#F8EBF0',
    surfacePill: '#F5E4EB',
    border: '#E6D0D9',
    borderSoft: '#D6BCC7',
    rose: '#B02A5B',
    roseDeep: '#8E1E47',
    roseContainer: '#FFD8E4',
    roseBorder: '#F2B5C8',
    pillDarkText: '#FFFFFF',
    pillLightText: '#5C1130',
    gold: '#946200',
    goldContainer: '#FBEFD6',
    lavender: '#5E3FB8',
    lavenderContainer: '#EDE7FF',
    lavenderBorder: '#CFC0F5',
    mint: '#0D7359',
    mintContainer: '#DFF7EE',
    peach: '#BA3B2E',
    text: '#2B1822',
    subtext: '#5A444F',
    muted: '#7E6773',
    track: '#EFE2E7',
    mistOpacity: 0.16,
    heatmap: ['#EFE2E7', '#F7C6D7', '#EE92B2', '#D95685', '#B02A5B', '#C98300'],
    matrixTrail: '#EAD6DE',
    matrixHlTrail: '#EDE0C2',
    matrixHead: '#8E1E47',
    matrixHlHead: '#704900',
    invaderEmpty: '#EFE4E8',
    invaderGlow: ['#EE92B2', '#D95685', '#B02A5B', '#C98300'],
  },
};

export const PALETTE = THEMES.dark;

export function getTheme(mode = 'dark') {
  return THEMES[mode] || THEMES.dark;
}

export const FONT_SANS =
  "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
export const FONT_SERIF = "'Playfair Display', Georgia, 'Times New Roman', serif";
export const FONT_MONO = "'JetBrains Mono', SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace";

export function getLangColors(theme) {
  return {
    TypeScript: theme.lavender,
    JavaScript: theme.gold,
    Kotlin: theme.rose,
    Python: theme.mint,
    Astro: theme.mode === 'dark' ? '#FF7E5F' : '#C94828',
    Java: theme.mode === 'dark' ? '#F59E6C' : '#B8541D',
    Dart: theme.mode === 'dark' ? '#7DD3FC' : '#0E7490',
    HTML: theme.peach,
    CSS: theme.mode === 'dark' ? '#C4B5FD' : '#6D28D9',
    Shell: theme.mint,
    Other: theme.muted,
  };
}

export const ICONS = {
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  cpu: 'M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18',
  zap: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
  terminal: 'M4 17l6-6-6-6M12 19h8',
  code: 'M16 18l6-6-6-6M8 6l-6 6 6 6',
  layers: 'M12 2l10 6.5-10 6.5L2 8.5zM2 15.5l10 6.5 10-6.5M2 11l10 6.5L22 11',
  globe: 'M2 12a10 10 0 1 0 20 0A10 10 0 0 0 2 12zM12 2a14.5 14.5 0 0 1 0 20A14.5 14.5 0 0 1 12 2zM2 12h20',
  arrow: 'M5 12h14M12 5l7 7-7 7',
  star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z',
  fork: 'M6 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm6 18a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm6-18a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 9v3a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V9',
  folder: 'M2 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6z',
  chart: 'M12 20V10M18 20V4M6 20v-4',
  flame: 'M12 2c1.5 3.5 5 5.5 5 10a5 5 0 1 1-10 0c0-2.5 1.5-4.5 3-6 0 2 1.5 3 2 3 0-3 0-5 0-7z',
  trophy: 'M6 9H4a2 2 0 0 1-2-2V5h4M18 9h2a2 2 0 0 0 2-2V5h-4M6 4h12v6a6 6 0 0 1-12 0V4zM9 20h6M12 16v4',
  ts: 'M3 3h18v18H3zM13 17v-4h2.5M13 13h5M7 9h4v2H9v4h2v2H7',
  react: 'M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M12 4c4 0 8 3 8 8s-4 8-8 8-8-3-8-8 4-8 8-8zM4 12h16',
  nextjs: 'M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zM9 16V8l7 9V8',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
  kotlin: 'M4 4h16L12 12l8 8H4z',
  android: 'M4 16v-2a8 8 0 0 1 16 0v2M9 7L7 4M15 7l2-3M8 16h8',
  python: 'M12 2c-3 0-5 1.5-5 4v2h10V6c0-2.5-2-4-5-4zM7 8H5c-2 0-3 1-3 3v2c0 2 1 3 3 3h2v-4h10v4h2c2 0 3-1 3-3v-2c0-2-1-3-3-3h-2',
  wind: 'M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8a2 2 0 1 1-2 2',
  shader: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 15V6a6 6 0 0 1 0 12z',
  palette: 'M12 2a10 10 0 0 0 0 20 2 2 0 0 0 2-2v-1a2 2 0 0 1 2-2h1a5 5 0 0 0 5-5A10 10 0 0 0 12 2z',
  database: 'M4 6a8 3 0 1 0 16 0A8 3 0 0 0 4 6zM4 6v6a8 3 0 0 0 16 0V6M4 12v6a8 3 0 0 0 16 0v-6',
  triangle: 'M12 4L3 20h18L12 4z',
  git: 'M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 9a9 9 0 0 1-9 9',
  mail: 'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6',
  linkedin: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  message: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z',
  music: 'M9 18V5l12-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  play: 'M6 4l14 8-14 8V4z',
  commit: 'M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M2 12h6M16 12h6',
};

export function resolveColor(token, theme = THEMES.dark) {
  return theme[token] || token || theme.text;
}

export function xmlEscape(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function stripEmoji(text) {
  return String(text ?? '')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function wordWrap(text, maxLen = 54) {
  const clean = stripEmoji(text);
  if (clean.length <= maxLen) return [clean, ''];
  let cut = clean.slice(0, maxLen).lastIndexOf(' ');
  if (cut < 18) cut = maxLen;
  const line1 = clean.slice(0, cut).trim();
  let rest = clean.slice(cut).trim();
  if (rest.length > maxLen) {
    let cut2 = rest.slice(0, maxLen - 3).lastIndexOf(' ');
    if (cut2 < 12) cut2 = maxLen - 3;
    rest = `${rest.slice(0, cut2).trim()}...`;
  }
  return [line1, rest];
}

export function iconPath(key, ox, oy, size = 14, color = '#C9B8C0') {
  const d = ICONS[key] || ICONS.sparkle;
  const scale = (size / 24).toFixed(4);
  return `<path d="${d}" stroke="${color}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" transform="translate(${ox},${oy}) scale(${scale})" />`;
}

export function smilFade(delay = 0, dur = 0.45, targetOpacity = 1) {
  return `<animate attributeName="opacity" from="0" to="${targetOpacity}" dur="${dur}s" begin="${delay}s" fill="freeze" />`;
}

export function hoverStyleBlock() {
  return `  <style>
    .hover-hide { opacity: 1; transition: opacity 0.25s ease; }
    .hover-show { opacity: 0; transition: opacity 0.25s ease; }
    svg:hover .hover-hide { opacity: 0; }
    svg:hover .hover-show { opacity: 1; }
  </style>`;
}

/**
 * Computes a smooth closed cubic-bezier SVG path from a polar Fourier curve:
 * r(theta) = R * (1 + a1*cos(n*theta) + a2*cos(2*n*theta))
 */
export function polarFourierPath(cx, cy, R, { a1 = 0.08, a2 = 0.025, lobes = 12, points = 72 } = {}) {
  const pts = [];
  for (let i = 0; i < points; i++) {
    const theta = (i / points) * Math.PI * 2;
    const r = R * (1 + a1 * Math.cos(lobes * theta) + a2 * Math.cos(2 * lobes * theta));
    pts.push({
      x: cx + r * Math.cos(theta),
      y: cy + r * Math.sin(theta),
    });
  }

  const parts = [`M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`];
  const tension = 1 / 6;
  for (let i = 0; i < points; i++) {
    const p0 = pts[(i - 1 + points) % points];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % points];
    const p3 = pts[(i + 2) % points];

    const c1x = p1.x + (p2.x - p0.x) * tension;
    const c1y = p1.y + (p2.y - p0.y) * tension;
    const c2x = p2.x - (p3.x - p1.x) * tension;
    const c2y = p2.y - (p3.y - p1.y) * tension;

    parts.push(
      `C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
    );
  }
  parts.push('Z');
  return parts.join(' ');
}

/**
 * Returns 5 semicolon-joined 72-pt Fourier paths (Cookie12 -> SoftBurst -> Sunny8 -> Puffy6 -> Cookie12)
 * for smooth SMIL <animate attributeName="d" values="..." /> morphing.
 */
export function polarFourierMorphKeys(cx, cy, R) {
  const cookie12 = polarFourierPath(cx, cy, R, { a1: 0.085, a2: 0.02, lobes: 12 });
  const softBurst = polarFourierPath(cx, cy, R, { a1: 0.11, a2: 0.03, lobes: 8 });
  const sunny8 = polarFourierPath(cx, cy, R, { a1: 0.09, a2: -0.025, lobes: 10 });
  const puffy6 = polarFourierPath(cx, cy, R, { a1: 0.075, a2: 0.02, lobes: 6 });
  return [cookie12, softBurst, sunny8, puffy6, cookie12].join(';');
}

export function renderTerminalHeader(
  width,
  height,
  commandTitle,
  { radius = 18, rightBadge = '', hoverBadge = '' } = {},
  theme = THEMES.dark
) {
  const lines = [];
  lines.push(`  <defs>`);
  lines.push(`    <linearGradient id="m3-canvas" x1="0%" y1="0%" x2="100%" y2="100%">`);
  lines.push(`      <stop offset="0%" stop-color="${theme.bg}" />`);
  lines.push(`      <stop offset="52%" stop-color="${theme.bgMid}" />`);
  lines.push(`      <stop offset="100%" stop-color="${theme.bgWarm}" />`);
  lines.push(`    </linearGradient>`);
  lines.push(`    <radialGradient id="mist-rose" cx="15%" cy="20%" r="55%">`);
  lines.push(`      <stop offset="0%" stop-color="${theme.rose}" stop-opacity="${theme.mistOpacity}" />`);
  lines.push(`      <stop offset="100%" stop-color="${theme.bg}" stop-opacity="0" />`);
  lines.push(`    </radialGradient>`);
  lines.push(`    <radialGradient id="mist-gold" cx="88%" cy="80%" r="50%">`);
  lines.push(`      <stop offset="0%" stop-color="${theme.gold}" stop-opacity="${theme.mistOpacity}" />`);
  lines.push(`      <stop offset="100%" stop-color="${theme.bgWarm}" stop-opacity="0" />`);
  lines.push(`    </radialGradient>`);
  lines.push(`  </defs>`);
  lines.push(
    `  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="${radius}" fill="url(#m3-canvas)" stroke="${theme.border}" stroke-width="1.5" />`
  );
  lines.push(`  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="${radius}" fill="url(#mist-rose)" />`);
  lines.push(`  <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="${radius}" fill="url(#mist-gold)" />`);
  lines.push(`  <rect x="1" y="1" width="${width - 2}" height="38" rx="${radius}" fill="${theme.surfaceBar}" />`);
  lines.push(`  <rect x="1" y="24" width="${width - 2}" height="15" fill="${theme.surfaceBar}" />`);
  lines.push(`  <line x1="1" y1="39" x2="${width - 1}" y2="39" stroke="${theme.border}" stroke-width="1" />`);
  lines.push(`  <circle cx="22" cy="19" r="5" fill="${theme.rose}" fill-opacity="0.9" />`);
  lines.push(`  <circle cx="40" cy="19" r="5" fill="${theme.gold}" fill-opacity="0.9" />`);
  lines.push(`  <circle cx="58" cy="19" r="5" fill="${theme.mint}" fill-opacity="0.9" />`);
  lines.push(
    `  <text x="80" y="23" font-family="${FONT_MONO}" font-size="11.5" font-weight="600" fill="${theme.subtext}">${xmlEscape(commandTitle)}</text>`
  );
  if (rightBadge) {
    const badgeW = Math.max(118, rightBadge.length * 7.5 + 24);
    const bx = width - badgeW - 16;
    if (hoverBadge) {
      lines.push(`  <g class="hover-hide">`);
      lines.push(`    <rect x="${bx}" y="9" width="${badgeW}" height="20" rx="10" fill="${theme.roseContainer}" stroke="${theme.roseBorder}" stroke-width="1" />`);
      lines.push(`    <text x="${bx + badgeW / 2}" y="22.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${theme.rose}">${xmlEscape(rightBadge)}</text>`);
      lines.push(`  </g>`);
      const hW = Math.max(badgeW, hoverBadge.length * 7.5 + 24);
      const hBx = width - hW - 16;
      lines.push(`  <g class="hover-show">`);
      lines.push(`    <rect x="${hBx}" y="9" width="${hW}" height="20" rx="10" fill="${theme.goldContainer}" stroke="${theme.borderSoft}" stroke-width="1" />`);
      lines.push(`    <text x="${hBx + hW / 2}" y="22.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${theme.gold}">${xmlEscape(hoverBadge)}</text>`);
      lines.push(`  </g>`);
    } else {
      lines.push(
        `  <rect x="${bx}" y="9" width="${badgeW}" height="20" rx="10" fill="${theme.roseContainer}" stroke="${theme.roseBorder}" stroke-width="1" />`
      );
      lines.push(
        `  <text x="${bx + badgeW / 2}" y="22.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${theme.rose}">${xmlEscape(rightBadge)}</text>`
      );
    }
  }
  return lines.join('\n');
}
