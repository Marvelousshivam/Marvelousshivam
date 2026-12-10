import fs from 'node:fs';
import { loadProfileConfig, resolveRoot, writeText } from '../lib/io.mjs';
import {
  FONT_MONO,
  FONT_SERIF,
  getTheme,
  polarFourierPath,
  renderTerminalHeader,
  smilFade,
  xmlEscape,
} from '../lib/svg-theme.mjs';

const RAMP = ' .`:-=+*cs#%@';

function pgmToAscii(pgmBuffer, targetWidth = 74, charAspectRatio = 0.47) {
  let offset = 0;
  const readToken = () => {
    while (offset < pgmBuffer.length) {
      const b = pgmBuffer[offset];
      if (b === 35) {
        while (offset < pgmBuffer.length && pgmBuffer[offset] !== 10) offset++;
      } else if (b <= 32) {
        offset++;
      } else {
        break;
      }
    }
    const start = offset;
    while (offset < pgmBuffer.length && pgmBuffer[offset] > 32) offset++;
    return pgmBuffer.slice(start, offset).toString('ascii');
  };

  const magic = readToken();
  if (magic !== 'P5') throw new Error('Only P5 binary PGM supported natively without external deps.');
  const w = Number.parseInt(readToken(), 10);
  const h = Number.parseInt(readToken(), 10);
  readToken();
  offset++;
  const pixels = pgmBuffer.subarray(offset);

  const targetHeight = Math.max(12, Math.min(36, Math.round((targetWidth * charAspectRatio) / (w / h))));
  const rows = [];
  for (let y = 0; y < targetHeight; y++) {
    const sy = Math.min(h - 1, Math.floor((y / targetHeight) * h));
    let line = '';
    for (let x = 0; x < targetWidth; x++) {
      const sx = Math.min(w - 1, Math.floor((x / targetWidth) * w));
      const val = pixels[sy * w + sx] ?? 255;
      const idx = Math.floor(((255 - val) / 255) * (RAMP.length - 1));
      line += RAMP[idx];
    }
    rows.push(line);
  }
  return rows;
}

export function generateAsciiPortrait(themeName = 'dark', customPgmPath = null) {
  const theme = getTheme(themeName);
  const cfg = loadProfileConfig();
  const W = 370;
  const H = 490;

  const pgmCandidate = customPgmPath || resolveRoot('config/source-prepped.pgm');
  if (fs.existsSync(pgmCandidate)) {
    const rows = pgmToAscii(fs.readFileSync(pgmCandidate));
    const charW = 4.4;
    const charH = 9.2;
    const padX = 22;
    const padY = 62;
    const startDelay = 0.15;
    const rowDur = 0.05;

    const svg = [];
    svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
    svg.push(renderTerminalHeader(W, H, `${cfg.username.toLowerCase()}@avatar: ~`, { rightBadge: 'ASCII PORTRAIT' }, theme));
    svg.push(`  <defs>`);
    rows.forEach((row, i) => {
      const y = padY + i * charH;
      const rowW = Math.max(0, row.trimEnd().length * charW);
      const delay = (startDelay + i * rowDur).toFixed(3);
      svg.push(`    <clipPath id="ascii-clip-${i}">`);
      svg.push(`      <rect x="${padX}" y="${(y - 7.5).toFixed(1)}" width="0" height="10">`);
      svg.push(`        <animate attributeName="width" from="0" to="${rowW.toFixed(1)}" dur="${rowDur}s" begin="${delay}s" fill="freeze" />`);
      svg.push(`      </rect>`);
      svg.push(`    </clipPath>`);
    });
    svg.push(`  </defs>`);

    rows.forEach((row, i) => {
      const y = padY + i * charH;
      const trimmedLen = row.trimEnd().length;
      const rowW = Math.max(0, trimmedLen * charW);
      const delay = (startDelay + i * rowDur).toFixed(3);

      svg.push(`  <text x="${padX}" y="${y.toFixed(1)}" font-family="${FONT_MONO}" font-size="7.2" fill="${theme.text}" xml:space="preserve" clip-path="url(#ascii-clip-${i})">${xmlEscape(row)}</text>`);
      if (rowW > 0) {
        svg.push(`  <rect x="${padX}" y="${(y - 7).toFixed(1)}" width="4" height="8" fill="${theme.rose}" opacity="0">`);
        svg.push(`    <animate attributeName="x" from="${padX}" to="${(padX + rowW).toFixed(1)}" dur="${rowDur}s" begin="${delay}s" fill="freeze" />`);
        svg.push(`    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.9;1" dur="${rowDur}s" begin="${delay}s" fill="freeze" />`);
        svg.push(`  </rect>`);
      }
    });

    // Bottom M3 subject badge
    svg.push(`  <rect x="20" y="406" width="${W - 40}" height="64" rx="14" fill="${theme.surfaceAlt}" stroke="${theme.border}" stroke-width="1" />`);
    svg.push(`  <text x="34" y="429" font-family="${FONT_MONO}" font-size="10.5" fill="${theme.muted}" opacity="0">&gt; subject:<tspan fill="${theme.rose}" font-weight="700"> ${xmlEscape(cfg.displayName)}</tspan>${smilFade(1.2, 0.35)}</text>`);
    svg.push(`  <text x="34" y="451" font-family="${FONT_MONO}" font-size="10.5" fill="${theme.muted}" opacity="0">&gt; render:<tspan fill="${theme.gold}" font-weight="600"> 74x${rows.length} SMIL ASCII</tspan>${smilFade(1.35, 0.35)}</text>`);

    svg.push(`</svg>`);
    writeText(`assets/${themeName}/avi-ascii.svg`, svg.join('\n') + '\n');
    console.log(`Generated assets/${themeName}/avi-ascii.svg from PGM portrait`);
    return;
  }

  // Fallback M3 Expressive Die-Cut Monogram Portrait Placeholder
  const cx = W / 2;
  const cy = 215;
  const cookieOuter = polarFourierPath(cx, cy, 114, { a1: 0.08, a2: 0.025, lobes: 12 });
  const burstMid = polarFourierPath(cx, cy, 92, { a1: 0.1, a2: 0.03, lobes: 8 });
  const puffyInner = polarFourierPath(cx, cy, 70, { a1: 0.06, a2: 0.02, lobes: 6 });

  const eqBars = [12, 20, 28, 16, 32, 22, 14, 26, 18, 24, 15, 20, 12];
  const terminalLines = [
    { prompt: 'status', val: 'awaiting local portrait', col: theme.gold },
    { prompt: 'shape', val: '72-pt Polar Fourier M3', col: theme.rose },
    { prompt: 'handle', val: `@${cfg.username}`, col: theme.mint },
  ];

  const svg = [];
  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  svg.push(renderTerminalHeader(W, H, `${cfg.username.toLowerCase()}@avatar: ~`, { rightBadge: 'M3 DIE-CUT' }, theme));

  const glyphCols = 22;
  const glyphChars = '.:-=+*#%@';
  for (let c = 0; c < glyphCols; c++) {
    const gx = 20 + c * 16;
    const ch = glyphChars[(c * 3 + 2) % glyphChars.length];
    svg.push(`  <text x="${gx}" y="68" font-family="${FONT_MONO}" font-size="10" fill="${theme.borderSoft}" opacity="0.55">${ch}  ${glyphChars[(c + 5) % glyphChars.length]}</text>`);
    svg.push(`  <text x="${gx}" y="352" font-family="${FONT_MONO}" font-size="10" fill="${theme.borderSoft}" opacity="0.55">${glyphChars[(c + 1) % glyphChars.length]}  ${ch}</text>`);
  }

  svg.push(`  <g opacity="0">`);
  svg.push(`    <g>`);
  svg.push(`      <path d="${cookieOuter}" fill="${theme.surfaceAlt}" stroke="${theme.rose}" stroke-opacity="0.45" stroke-width="1.6" stroke-dasharray="6 4" />`);
  svg.push(`      <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="46s" repeatCount="indefinite" />`);
  svg.push(`    </g>`);
  svg.push(`    <g>`);
  svg.push(`      <path d="${burstMid}" fill="${theme.roseContainer}" fill-opacity="0.48" stroke="${theme.gold}" stroke-opacity="0.7" stroke-width="1.6" />`);
  svg.push(`      <animateTransform attributeName="transform" type="rotate" from="360 ${cx} ${cy}" to="0 ${cx} ${cy}" dur="60s" repeatCount="indefinite" />`);
  svg.push(`    </g>`);
  svg.push(`    <path d="${puffyInner}" fill="${theme.bgMid}" stroke="${theme.lavender}" stroke-opacity="0.7" stroke-width="1.5" />`);
  svg.push(`    <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-family="${FONT_SERIF}" font-style="italic" font-size="52" font-weight="700" fill="${theme.rose}">${xmlEscape(cfg.initials)}</text>`);
  svg.push(`    ${smilFade(0.15, 0.65)}`);
  svg.push(`  </g>`);

  svg.push(`  <g transform="translate(88, 344)" opacity="0">`);
  eqBars.forEach((h, i) => {
    const bx = i * 15;
    const minH = Math.max(6, Math.round(h * 0.4));
    const yBase = 16 - h / 2;
    const yMin = 16 - minH / 2;
    const dur = (1.0 + (i % 4) * 0.22).toFixed(2);
    const col = i % 3 === 0 ? theme.rose : i % 3 === 1 ? theme.gold : theme.lavender;
    svg.push(`    <rect x="${bx}" y="${yBase.toFixed(1)}" width="4.5" height="${h}" rx="2.2" fill="${col}" opacity="0.88">`);
    svg.push(`      <animate attributeName="height" values="${minH};${h};${minH}" dur="${dur}s" repeatCount="indefinite" />`);
    svg.push(`      <animate attributeName="y" values="${yMin.toFixed(1)};${yBase.toFixed(1)};${yMin.toFixed(1)}" dur="${dur}s" repeatCount="indefinite" />`);
    svg.push(`    </rect>`);
  });
  svg.push(`    ${smilFade(0.4, 0.5)}`);
  svg.push(`  </g>`);

  svg.push(`  <rect x="22" y="392" width="${W - 44}" height="76" rx="14" fill="${theme.surfaceAlt}" stroke="${theme.border}" stroke-width="1" />`);
  terminalLines.forEach((line, idx) => {
    const ly = 414 + idx * 20;
    const delay = (0.5 + idx * 0.12).toFixed(2);
    svg.push(`  <text x="36" y="${ly}" font-family="${FONT_MONO}" font-size="11" fill="${theme.muted}" opacity="0">&gt; ${xmlEscape(line.prompt)}:<tspan fill="${line.col}" font-weight="600"> ${xmlEscape(line.val)}</tspan>`);
    svg.push(`    ${smilFade(delay, 0.35)}`);
    svg.push(`  </text>`);
  });

  svg.push(`</svg>`);
  writeText(`assets/${themeName}/avi-ascii.svg`, svg.join('\n') + '\n');
  console.log(`Generated assets/${themeName}/avi-ascii.svg`);
}

if (process.argv[1]?.endsWith('make-ascii.mjs')) {
  generateAsciiPortrait(process.argv[2] || 'dark', process.argv[3] || null);
}
