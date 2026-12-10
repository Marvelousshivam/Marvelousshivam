import { loadProfileConfig, readJson, writeText } from '../lib/io.mjs';
import {
  FONT_MONO,
  FONT_SANS,
  FONT_SERIF,
  getAvatarDataUri,
  getTheme,
  hoverStyleBlock,
  iconPath,
  polarFourierPath,
  renderClippedAvatar,
  smilFade,
  xmlEscape,
} from '../lib/svg-theme.mjs';

export function generateBanner(themeName = 'dark') {
  const theme = getTheme(themeName);
  const cfg = loadProfileConfig();
  const contrib = readJson('data/contributions.json', {});
  const repoStats = readJson('data/repo_stats.json', {});

  const owned = repoStats.owned_repos || [];
  const totalStars = owned.reduce((acc, r) => acc + (r.stars || 0), 0);
  const totalRepos = repoStats.user?.public_repos ?? owned.length;
  const totalContrib = contrib.total_contributions ?? 0;

  const W = 860;
  const H = 245;

  const particles = [
    [62, 30, 1.4, theme.rose, 3.6],
    [145, 58, 1.8, theme.gold, 4.4],
    [248, 26, 1.2, theme.lavender, 3.9],
    [358, 46, 1.6, theme.mint, 4.8],
    [475, 22, 1.3, theme.rose, 4.1],
    [588, 42, 1.5, theme.gold, 3.5],
    [672, 28, 1.2, theme.lavender, 4.5],
    [88, 198, 1.4, theme.mint, 4.2],
    [225, 214, 1.6, theme.rose, 3.8],
    [390, 218, 1.2, theme.gold, 4.7],
    [548, 206, 1.5, theme.lavender, 4.0],
    [795, 36, 1.4, theme.gold, 3.7],
    [822, 204, 1.6, theme.rose, 4.3],
  ];

  const cx = 735;
  const cy = 122;
  const outerScallop = polarFourierPath(cx, cy, 76, { a1: 0.085, a2: 0.02, lobes: 12 });
  const innerBurst = polarFourierPath(cx, cy, 58, { a1: 0.11, a2: 0.03, lobes: 8 });
  const eqHeights = [10, 18, 24, 14, 28, 20, 12, 26, 16, 22, 14, 19];

  const svg = [];
  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  svg.push(hoverStyleBlock());
  svg.push(`  <defs>`);
  svg.push(`    <linearGradient id="banner-bg" x1="0%" y1="0%" x2="100%" y2="100%">`);
  svg.push(`      <stop offset="0%" stop-color="${theme.bg}" />`);
  svg.push(`      <stop offset="48%" stop-color="${theme.bgMid}" />`);
  svg.push(`      <stop offset="100%" stop-color="${theme.bgWarm}" />`);
  svg.push(`    </linearGradient>`);
  svg.push(`    <radialGradient id="banner-rose" cx="20%" cy="28%" r="55%">`);
  svg.push(`      <stop offset="0%" stop-color="${theme.rose}" stop-opacity="0.18" />`);
  svg.push(`      <stop offset="100%" stop-color="${theme.bg}" stop-opacity="0" />`);
  svg.push(`    </radialGradient>`);
  svg.push(`    <radialGradient id="banner-gold" cx="82%" cy="54%" r="50%">`);
  svg.push(`      <stop offset="0%" stop-color="${theme.gold}" stop-opacity="0.16" />`);
  svg.push(`      <stop offset="100%" stop-color="${theme.bgWarm}" stop-opacity="0" />`);
  svg.push(`    </radialGradient>`);
  svg.push(`    <linearGradient id="rose-pill" x1="0%" y1="0%" x2="100%" y2="0%">`);
  svg.push(`      <stop offset="0%" stop-color="${theme.rose}" />`);
  svg.push(`      <stop offset="100%" stop-color="${theme.roseDeep}" />`);
  svg.push(`    </linearGradient>`);
  svg.push(`  </defs>`);

  svg.push(`  <rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="28" fill="url(#banner-bg)" stroke="${theme.border}" stroke-width="1.5" />`);
  svg.push(`  <rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="28" fill="url(#banner-rose)" />`);
  svg.push(`  <rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="28" fill="url(#banner-gold)" />`);

  for (let gy = 30; gy < H; gy += 42) {
    svg.push(`  <line x1="560" y1="${gy}" x2="${W - 18}" y2="${gy}" stroke="${theme.border}" stroke-opacity="0.45" stroke-width="0.6" />`);
  }
  for (let gx = 580; gx < W; gx += 42) {
    svg.push(`  <line x1="${gx}" y1="18" x2="${gx}" y2="${H - 18}" stroke="${theme.border}" stroke-opacity="0.45" stroke-width="0.6" />`);
  }

  particles.forEach(([px, py, r, col, dur], idx) => {
    const begin = (idx * 0.22).toFixed(2);
    svg.push(`  <circle cx="${px}" cy="${py}" r="${r}" fill="${col}" opacity="0">`);
    svg.push(`    <animate attributeName="opacity" values="0;0.7;0" dur="${dur}s" begin="${begin}s" repeatCount="indefinite" />`);
    svg.push(`  </circle>`);
  });

  // Top M3 pill badge with :hover easter egg
  svg.push(`  <g transform="translate(42, 26)" opacity="0">`);
  svg.push(`    <g class="hover-hide">`);
  svg.push(`      <rect x="0" y="0" width="302" height="28" rx="14" fill="${theme.roseContainer}" stroke="${theme.roseBorder}" stroke-width="1" />`);
  svg.push(`      ${iconPath('sparkle', 10, 6, 15, theme.rose)}`);
  svg.push(`      <text x="32" y="18" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${theme.pillLightText}" letter-spacing="1.1">${xmlEscape(cfg.pillHeader)}</text>`);
  svg.push(`    </g>`);
  const hoverText = `VIBECODING MODE  •  ${(cfg.location || 'India').toUpperCase()}`;
  const hoverW = Math.max(330, Math.round(hoverText.length * 7.6 + 52));
  svg.push(`    <g class="hover-show">`);
  svg.push(`      <rect x="0" y="0" width="${hoverW}" height="28" rx="14" fill="${theme.goldContainer}" stroke="${theme.borderSoft}" stroke-width="1" />`);
  svg.push(`      ${iconPath('zap', 10, 6, 15, theme.gold)}`);
  svg.push(`      <text x="32" y="18" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${theme.gold}" letter-spacing="1.0">${xmlEscape(hoverText)}</text>`);
  svg.push(`    </g>`);
  svg.push(`    ${smilFade(0.1, 0.45)}`);
  svg.push(`  </g>`);

  // Editorial Name
  svg.push(`  <text x="42" y="106" font-family="${FONT_SANS}" font-size="48" font-weight="800" fill="${theme.text}" letter-spacing="-1.2" opacity="0">${xmlEscape(cfg.firstName)} <tspan font-family="${FONT_SERIF}" font-size="44" font-style="italic" font-weight="600" letter-spacing="0" fill="${theme.gold}">${xmlEscape(cfg.lastName)}</tspan>`);
  svg.push(`    ${smilFade(0.25, 0.6)}`);
  svg.push(`    <animate attributeName="x" from="34" to="42" dur="0.6s" begin="0.25s" fill="freeze" />`);
  svg.push(`  </text>`);

  svg.push(`  <text x="44" y="136" font-family="${FONT_SANS}" font-size="13.5" font-weight="500" fill="${theme.subtext}" opacity="0">${xmlEscape(cfg.tagline)}`);
  svg.push(`    ${smilFade(0.55, 0.6)}`);
  svg.push(`  </text>`);

  const pills = [
    { label: `${totalStars} Stars`, bg: 'url(#rose-pill)', textCol: theme.pillDarkText, stroke: 'none', icon: 'star', w: 108, x: 42 },
    { label: `${totalRepos} Repos`, bg: theme.surfacePill, textCol: theme.gold, stroke: theme.borderSoft, icon: 'folder', w: 112, x: 162 },
    { label: `${totalContrib.toLocaleString()} Contribs`, bg: theme.lavenderContainer, textCol: theme.lavender, stroke: theme.lavenderBorder, icon: 'chart', w: 138, x: 286 },
  ];

  pills.forEach((p, idx) => {
    const delay = (0.75 + idx * 0.1).toFixed(2);
    svg.push(`  <g opacity="0">`);
    svg.push(`    <rect x="${p.x}" y="164" width="${p.w}" height="34" rx="17" fill="${p.bg}" stroke="${p.stroke}" stroke-width="1" />`);
    svg.push(`    ${iconPath(p.icon, p.x + 12, 173, 14, p.textCol)}`);
    svg.push(`    <text x="${p.x + 32}" y="185" font-family="${FONT_SANS}" font-size="12" font-weight="700" fill="${p.textCol}">${xmlEscape(p.label)}</text>`);
    svg.push(`    ${smilFade(delay, 0.45)}`);
    svg.push(`  </g>`);
  });

  // Mini sonic equalizer
  svg.push(`  <g transform="translate(446, 162)" opacity="0">`);
  svg.push(`    <rect x="0" y="0" width="150" height="38" rx="19" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1" />`);
  eqHeights.forEach((h, i) => {
    const bx = 16 + i * 10;
    const minH = Math.max(6, Math.round(h * 0.45));
    const yBase = 19 - h / 2;
    const yMin = 19 - minH / 2;
    const dur = (0.95 + (i % 5) * 0.18).toFixed(2);
    const barCol = i % 3 === 0 ? theme.rose : i % 3 === 1 ? theme.gold : theme.lavender;
    svg.push(`    <rect x="${bx}" y="${yBase.toFixed(1)}" width="4" height="${h}" rx="2" fill="${barCol}" opacity="0.9">`);
    svg.push(`      <animate attributeName="height" values="${minH};${h};${minH}" dur="${dur}s" repeatCount="indefinite" />`);
    svg.push(`      <animate attributeName="y" values="${yMin.toFixed(1)};${yBase.toFixed(1)};${yMin.toFixed(1)}" dur="${dur}s" repeatCount="indefinite" />`);
    svg.push(`    </rect>`);
  });
  svg.push(`    ${smilFade(1.0, 0.5)}`);
  svg.push(`  </g>`);

  // Right-side rotating 72-pt die-cut medallion
  const avatarUri = getAvatarDataUri();
  svg.push(`  <g opacity="0">`);
  svg.push(`    <g>`);
  svg.push(`      <path d="${outerScallop}" fill="${theme.surface}" stroke="${theme.rose}" stroke-opacity="0.55" stroke-width="1.8" stroke-dasharray="6 4" />`);
  svg.push(`      <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="42s" repeatCount="indefinite" />`);
  svg.push(`    </g>`);
  svg.push(`    <g>`);
  svg.push(`      <path d="${innerBurst}" fill="${theme.roseContainer}" fill-opacity="0.55" stroke="${theme.gold}" stroke-opacity="0.75" stroke-width="1.8" />`);
  svg.push(`      <animateTransform attributeName="transform" type="rotate" from="360 ${cx} ${cy}" to="0 ${cx} ${cy}" dur="58s" repeatCount="indefinite" />`);
  svg.push(`    </g>`);
  if (avatarUri) {
    svg.push(renderClippedAvatar({ clipId: 'banner-avatar', cx, cy, r: 42, dataUri: avatarUri, borderColor: theme.rose, borderWidth: 1.8 }));
  } else {
    svg.push(`    <circle cx="${cx}" cy="${cy}" r="38" fill="${theme.bgMid}" stroke="${theme.borderSoft}" stroke-width="1.5" />`);
    svg.push(`    <text x="${cx}" y="${cy + 11}" text-anchor="middle" font-family="${FONT_SERIF}" font-style="italic" font-size="32" font-weight="700" fill="${theme.rose}">${xmlEscape(cfg.initials)}</text>`);
  }
  svg.push(`    ${smilFade(0.45, 0.7)}`);
  svg.push(`  </g>`);

  svg.push(`</svg>`);
  writeText(`assets/${themeName}/banner.svg`, svg.join('\n') + '\n');
  console.log(`Generated assets/${themeName}/banner.svg`);
}

if (process.argv[1]?.endsWith('make-banner.mjs')) {
  generateBanner(process.argv[2] || 'dark');
}
