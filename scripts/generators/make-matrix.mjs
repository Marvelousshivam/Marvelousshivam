import crypto from 'node:crypto';
import { loadProfileConfig, readJson, writeText } from '../lib/io.mjs';
import { FONT_MONO, FONT_SANS, getTheme, xmlEscape } from '../lib/svg-theme.mjs';

const MATRIX_CHARS = '0123456789ABCDEFabcdef{}[]()*#@!?%$;:=+-|~.';

function deterministicChars(seed, count) {
  let state = Number.parseInt(crypto.createHash('md5').update(String(seed)).digest('hex').slice(0, 8), 16) >>> 0;
  const out = [];
  for (let i = 0; i < count; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    out.push(MATRIX_CHARS[state % MATRIX_CHARS.length]);
  }
  return out;
}

export function generateMatrix(themeName = 'dark') {
  const theme = getTheme(themeName);
  const cfg = loadProfileConfig();
  const repoStats = readJson('data/repo_stats.json', {});

  const candidates = [
    ...(repoStats.featured_repos || []),
    ...(repoStats.owned_repos || []),
  ];
  const seen = new Set();
  const repoNames = [];
  for (const r of candidates) {
    const clean = (r.name || '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 10);
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      repoNames.push(clean);
    }
    if (repoNames.length >= 10) break;
  }
  if (repoNames.length === 0) {
    repoNames.push('OURTUBE', 'NETPHLIXX', 'SCREEN-X', 'MIND-MINT', 'ORION', 'ONBOARD');
  }

  const W = 860;
  const H = 240;
  const charW = 10;
  const charH = 14;
  const numCols = Math.floor(W / charW);
  const numRows = Math.floor(H / charH) + 6;

  const highlightCols = new Map();
  const step = Math.floor(numCols / (repoNames.length + 1));
  repoNames.forEach((name, idx) => {
    highlightCols.set(step * (idx + 1), name);
  });

  const svg = [];
  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  svg.push(`  <defs>`);
  svg.push(`    <linearGradient id="mx-fade-top" x1="0" y1="0" x2="0" y2="1">`);
  svg.push(`      <stop offset="0%" stop-color="${theme.bg}" stop-opacity="1" />`);
  svg.push(`      <stop offset="32%" stop-color="${theme.bg}" stop-opacity="0" />`);
  svg.push(`    </linearGradient>`);
  svg.push(`    <linearGradient id="mx-fade-bot" x1="0" y1="0" x2="0" y2="1">`);
  svg.push(`      <stop offset="68%" stop-color="${theme.bg}" stop-opacity="0" />`);
  svg.push(`      <stop offset="100%" stop-color="${theme.bg}" stop-opacity="1" />`);
  svg.push(`    </linearGradient>`);
  svg.push(`  </defs>`);
  svg.push(`  <rect width="${W}" height="${H}" rx="20" fill="${theme.bg}" />`);

  for (let ci = 0; ci < numCols; ci++) {
    const x = ci * charW + 1;
    const seedVal = Number.parseInt(crypto.createHash('md5').update(String(ci * 31337)).digest('hex').slice(0, 8), 16) >>> 0;
    const dur = (2.6 + (seedVal % 1000) / 260).toFixed(2);
    const delay = ((seedVal % 2000) / 1000).toFixed(2);
    const isHl = highlightCols.has(ci);
    const repoLabel = highlightCols.get(ci) || '';
    const chars = deterministicChars(ci, numRows);

    const trailCol = isHl ? theme.matrixHlTrail : theme.matrixTrail;
    const leadCol = isHl ? theme.gold : theme.rose;
    const headCol = isHl ? theme.matrixHlHead : theme.matrixHead;
    const trailH = numRows * charH;

    svg.push(`  <text x="${x}" y="0" font-family="${FONT_MONO}" font-size="11.5" fill="${trailCol}" dominant-baseline="hanging" xml:space="preserve">`);
    chars.slice(0, -3).forEach((ch) => {
      svg.push(`    <tspan x="${x}" dy="${charH}">${xmlEscape(ch)}</tspan>`);
    });
    svg.push(`    <animate attributeName="y" from="-${trailH}" to="${H + charH}" dur="${dur}s" begin="${delay}s" repeatCount="indefinite" />`);
    svg.push(`  </text>`);

    svg.push(`  <text x="${x}" y="0" font-family="${FONT_MONO}" font-size="11.5" fill="${leadCol}" dominant-baseline="hanging" xml:space="preserve">`);
    chars.slice(-3).forEach((ch) => {
      svg.push(`    <tspan x="${x}" dy="${charH}">${xmlEscape(ch)}</tspan>`);
    });
    svg.push(`    <animate attributeName="y" from="-${trailH - (numRows - 3) * charH}" to="${H + charH}" dur="${dur}s" begin="${delay}s" repeatCount="indefinite" />`);
    svg.push(`  </text>`);

    svg.push(`  <text x="${x}" y="0" font-family="${FONT_MONO}" font-size="11.5" fill="${headCol}" font-weight="700" dominant-baseline="hanging">${xmlEscape(chars[0])}`);
    svg.push(`    <animate attributeName="y" from="-${charH}" to="${H + charH}" dur="${dur}s" begin="${delay}s" repeatCount="indefinite" />`);
    svg.push(`  </text>`);

    if (isHl && repoLabel) {
      const nameY = Math.floor(H / 2 - (repoLabel.length * charH) / 2);
      svg.push(`  <text x="${x}" y="${nameY}" font-family="${FONT_MONO}" font-size="11.5" fill="${theme.gold}" font-weight="700" xml:space="preserve">`);
      for (const ch of repoLabel) {
        svg.push(`    <tspan x="${x}" dy="${charH}">${xmlEscape(ch)}</tspan>`);
      }
      svg.push(`  </text>`);
    }
  }

  svg.push(`  <rect width="${W}" height="${H}" rx="20" fill="url(#mx-fade-top)" />`);
  svg.push(`  <rect width="${W}" height="${H}" rx="20" fill="url(#mx-fade-bot)" />`);

  const label = cfg.username.toUpperCase();
  const boxW = 420;
  const boxH = 74;
  const boxX = (W - boxW) / 2;
  const boxY = (H - boxH) / 2;

  svg.push(`  <rect x="${boxX}" y="${boxY}" width="${boxW}" height="${boxH}" rx="22" fill="${theme.bgMid}" fill-opacity="0.92" stroke="${theme.borderSoft}" stroke-width="1.2" />`);
  svg.push(`  <text x="${W / 2}" y="${boxY + 38}" text-anchor="middle" font-family="${FONT_SANS}" font-size="27" font-weight="800" letter-spacing="4" fill="${theme.rose}">${xmlEscape(label)}</text>`);
  svg.push(`  <text x="${W / 2}" y="${boxY + 58}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" letter-spacing="1.6" fill="${theme.gold}">${xmlEscape(cfg.matrixSubtitle)}</text>`);
  svg.push(`  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="none" stroke="${theme.border}" stroke-width="1.5" />`);

  svg.push(`</svg>`);
  writeText(`assets/${themeName}/matrix-rain.svg`, svg.join('\n') + '\n');
  console.log(`Generated assets/${themeName}/matrix-rain.svg`);
}

if (process.argv[1]?.endsWith('make-matrix.mjs')) {
  generateMatrix(process.argv[2] || 'dark');
}
