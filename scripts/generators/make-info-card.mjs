import { loadProfileConfig, writeText } from '../lib/io.mjs';
import {
  FONT_MONO,
  FONT_SANS,
  getAvatarDataUri,
  getTheme,
  hoverStyleBlock,
  iconPath,
  polarFourierPath,
  renderClippedAvatar,
  renderTerminalHeader,
  resolveColor,
  smilFade,
  xmlEscape,
} from '../lib/svg-theme.mjs';

export function generateInfoCard(themeName = 'dark') {
  const theme = getTheme(themeName);
  const cfg = loadProfileConfig();
  const rows = cfg.neofetch || [];

  const W = 440;
  const H = 460;
  const lineH = 27;
  const spacerH = 11;

  let y = 68;
  const yPositions = rows.map((row) => {
    const cur = y;
    y += row.spacer ? spacerH : lineH;
    return cur;
  });

  const svg = [];
  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  svg.push(hoverStyleBlock());
  svg.push(
    renderTerminalHeader(
      W,
      H,
      `${cfg.username.toLowerCase()}@term`,
      { rightBadge: 'NEOFETCH', hoverBadge: 'UPTIME: 24/7' },
      theme
    )
  );

  let animIdx = 0;
  rows.forEach((row, idx) => {
    if (row.spacer) return;
    const rowY = yPositions[idx];
    const delay = (0.08 + animIdx * 0.05).toFixed(2);
    animIdx += 1;

    const kCol = resolveColor(row.keyColor, theme);
    const vCol = resolveColor(row.valColor, theme);
    const isPromptRow = row.key === cfg.username.toLowerCase();

    if (row.icon) {
      svg.push(`  <g opacity="0">`);
      svg.push(`    ${iconPath(row.icon, 20, rowY - 11, 13.5, kCol)}`);
      svg.push(`    ${smilFade(delay, 0.35)}`);
      svg.push(`  </g>`);
    }

    if (row.key) {
      svg.push(`  <text x="40" y="${rowY}" font-family="${isPromptRow ? FONT_MONO : FONT_SANS}" font-size="12.5" font-weight="700" fill="${kCol}" opacity="0">${xmlEscape(row.key)}`);
      svg.push(`    ${smilFade(delay, 0.35)}`);
      svg.push(`  </text>`);
    }

    if (row.key && !isPromptRow) {
      svg.push(`  <text x="116" y="${rowY}" font-family="${FONT_MONO}" font-size="12.5" fill="${theme.borderSoft}" opacity="0">:`);
      svg.push(`    ${smilFade(delay, 0.35)}`);
      svg.push(`  </text>`);
    }

    const valX = isPromptRow ? 162 : 129;
    svg.push(`  <text x="${valX}" y="${rowY}" font-family="${isPromptRow ? FONT_MONO : FONT_SANS}" font-size="12.5" fill="${vCol}" opacity="0">${xmlEscape(row.value)}`);
    svg.push(`    ${smilFade(delay, 0.35)}`);
    svg.push(`  </text>`);
  });

  const avatarUri = getAvatarDataUri();
  if (avatarUri) {
    const ax = 376;
    const ay = 108;
    const idRing = polarFourierPath(ax, ay, 41, { a1: 0.08, a2: 0.02, lobes: 12 });
    svg.push(`  <g opacity="0">`);
    svg.push(`    <g>`);
    svg.push(`      <path d="${idRing}" fill="${theme.surfaceAlt}" stroke="${theme.rose}" stroke-opacity="0.55" stroke-width="1.4" stroke-dasharray="4 3" />`);
    svg.push(`      <animateTransform attributeName="transform" type="rotate" from="0 ${ax} ${ay}" to="360 ${ax} ${ay}" dur="48s" repeatCount="indefinite" />`);
    svg.push(`    </g>`);
    svg.push(renderClippedAvatar({ clipId: 'id-card-avatar', cx: ax, cy: ay, r: 32, dataUri: avatarUri, borderColor: theme.gold, borderWidth: 1.6 }));
    svg.push(`    <rect x="${ax - 26}" y="${ay + 38}" width="52" height="17" rx="8.5" fill="${theme.roseContainer}" stroke="${theme.roseBorder}" stroke-width="1" />`);
    svg.push(`    <text x="${ax}" y="${ay + 49.5}" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.5" font-weight="700" fill="${theme.rose}">ID #001</text>`);
    svg.push(`    ${smilFade(0.2, 0.5)}`);
    svg.push(`  </g>`);
  }

  const swatches = [theme.rose, theme.gold, theme.lavender, theme.mint, theme.peach, theme.subtext];
  svg.push(`  <g transform="translate(40, 424)" opacity="0">`);
  swatches.forEach((hex, idx) => {
    svg.push(`    <rect x="${idx * 34}" y="0" width="26" height="14" rx="7" fill="${hex}" />`);
  });
  svg.push(`    <text x="216" y="11" class="hover-show" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="${theme.gold}">HCT M3 EXPRESSIVE</text>`);
  svg.push(`    ${smilFade(0.85, 0.45)}`);
  svg.push(`  </g>`);

  svg.push(`</svg>`);
  writeText(`assets/${themeName}/info-card.svg`, svg.join('\n') + '\n');
  console.log(`Generated assets/${themeName}/info-card.svg`);
}

if (process.argv[1]?.endsWith('make-info-card.mjs')) {
  generateInfoCard(process.argv[2] || 'dark');
}
