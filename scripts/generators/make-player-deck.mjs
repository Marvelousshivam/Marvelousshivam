import { loadProfileConfig, readJson, writeText } from '../lib/io.mjs';
import {
  FONT_MONO,
  FONT_SANS,
  FONT_SERIF,
  getAvatarDataUri,
  getTheme,
  hoverStyleBlock,
  iconPath,
  polarFourierMorphKeys,
  renderTerminalHeader,
  smilFade,
  stripEmoji,
  xmlEscape,
} from '../lib/svg-theme.mjs';

export function generatePlayerDeck(themeName = 'dark') {
  const theme = getTheme(themeName);
  const cfg = loadProfileConfig();
  const activity = readJson('data/activity.json', {});
  const track = activity.latest_track || {
    type: 'Build',
    repo: `${cfg.username}/OurTube`,
    shortRepo: 'OurTube',
    branch: 'main',
    sha: 'm3-v2',
    summary: 'Crafting Material 3 Expressive experiences',
    date: new Date().toISOString().slice(0, 10),
  };

  const W = 860;
  const H = 198;
  const cx = 100;
  const cy = 118;
  const morphValues = polarFourierMorphKeys(cx, cy, 52);

  const rawTitle = stripEmoji(track.summary || `Updated ${track.shortRepo}`);
  const title = rawTitle.length > 52 ? `${rawTitle.slice(0, 49)}...` : rawTitle;
  const repoLabel = `${track.shortRepo}  •  ${track.branch || 'main'}${track.sha ? `  (${track.sha})` : ''}`;

  // 34 equalizer bars for editorial sonic scrubber
  const barHeights = [
    10, 16, 22, 14, 26, 18, 12, 28, 20, 14, 24, 30, 16, 22, 12, 25, 19, 14, 27, 21, 15, 23, 17, 11, 24, 18, 13, 21,
    15, 20, 12, 16, 10, 14,
  ];
  const playedCount = 22;

  const svg = [];
  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  svg.push(hoverStyleBlock());
  svg.push(
    renderTerminalHeader(
      W,
      H,
      'ourtube-deck --now-building',
      {
        rightBadge: 'LIVE SYNC',
        hoverBadge: 'ALWAYS LISTENING',
      },
      theme
    )
  );

  // Morphing 72-point Polar Fourier artwork disc on left
  const avatarUri = getAvatarDataUri();
  svg.push(`  <g opacity="0">`);
  if (avatarUri) {
    svg.push(`    <defs>`);
    svg.push(`      <clipPath id="morph-art-clip">`);
    svg.push(`        <path>`);
    svg.push(`          <animate attributeName="d" values="${morphValues}" dur="14s" repeatCount="indefinite" />`);
    svg.push(`        </path>`);
    svg.push(`      </clipPath>`);
    svg.push(`    </defs>`);
    svg.push(`    <image href="${avatarUri}" x="${cx - 58}" y="${cy - 58}" width="116" height="116" preserveAspectRatio="xMidYMid slice" clip-path="url(#morph-art-clip)" />`);
    svg.push(`    <path fill="none" stroke="${theme.rose}" stroke-width="2">`);
    svg.push(`      <animate attributeName="d" values="${morphValues}" dur="14s" repeatCount="indefinite" />`);
    svg.push(`    </path>`);
  } else {
    svg.push(`    <path fill="${theme.roseContainer}" stroke="${theme.rose}" stroke-width="1.8">`);
    svg.push(`      <animate attributeName="d" values="${morphValues}" dur="14s" repeatCount="indefinite" />`);
    svg.push(`    </path>`);
    svg.push(`    <circle cx="${cx}" cy="${cy}" r="31" fill="${theme.bgMid}" stroke="${theme.gold}" stroke-opacity="0.75" stroke-width="1.4" />`);
    svg.push(`    <text x="${cx}" y="${cy + 9}" text-anchor="middle" font-family="${FONT_SERIF}" font-style="italic" font-size="24" font-weight="700" fill="${theme.rose}">${xmlEscape(cfg.initials)}</text>`);
  }
  // Subtle pulsing live ring
  svg.push(`    <circle cx="${cx + 42}" cy="${cy - 40}" r="5" fill="${theme.mint}">`);
  svg.push(`      <animate attributeName="opacity" values="1;0.35;1" dur="2.2s" repeatCount="indefinite" />`);
  svg.push(`    </circle>`);
  svg.push(`    ${smilFade(0.1, 0.5)}`);
  svg.push(`  </g>`);

  // Right Editorial Info Deck
  svg.push(`  <g transform="translate(186, 58)" opacity="0">`);
  // Top status + repo pill
  svg.push(`    <rect x="0" y="0" width="128" height="22" rx="11" fill="${theme.goldContainer}" stroke="${theme.borderSoft}" stroke-width="1" />`);
  svg.push(`    ${iconPath('music', 10, 4.5, 13, theme.gold)}`);
  svg.push(`    <text x="28" y="14.5" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${theme.gold}">NOW BUILDING</text>`);

  svg.push(`    <rect x="138" y="0" width="290" height="22" rx="11" fill="${theme.surfacePill}" stroke="${theme.border}" stroke-width="1" />`);
  svg.push(`    ${iconPath('commit', 148, 4.5, 13, theme.lavender)}`);
  svg.push(`    <text x="166" y="14.5" font-family="${FONT_MONO}" font-size="10" font-weight="600" fill="${theme.subtext}">${xmlEscape(repoLabel)}</text>`);

  // Date tag right-aligned
  svg.push(`    <text x="646" y="14.5" text-anchor="end" font-family="${FONT_MONO}" font-size="10" font-weight="600" fill="${theme.muted}">${xmlEscape(track.date || '')}</text>`);

  // Track Title (Commit Headline) — swaps gently on :hover easter egg
  svg.push(`    <text x="0" y="54" class="hover-hide" font-family="${FONT_SANS}" font-size="20" font-weight="800" fill="${theme.text}">${xmlEscape(title)}</text>`);
  svg.push(`    <text x="0" y="54" class="hover-show" font-family="${FONT_SERIF}" font-style="italic" font-size="20" font-weight="700" fill="${theme.rose}">"Always listening to music while vibecoding apps."</text>`);

  // Subtitle
  svg.push(`    <text x="0" y="76" font-family="${FONT_SANS}" font-size="12" fill="${theme.muted}">Synced from <tspan fill="${theme.lavender}" font-weight="600">${xmlEscape(track.repo)}</tspan> via GitHub Events API</text>`);

  // Animated Sonic Scrubber Bars
  svg.push(`    <g transform="translate(0, 92)">`);
  svg.push(`      <rect x="0" y="0" width="646" height="36" rx="18" fill="${theme.surfaceAlt}" stroke="${theme.border}" stroke-width="1" />`);
  svg.push(`      <circle cx="20" cy="18" r="11" fill="${theme.rose}" />`);
  svg.push(`      ${iconPath('play', 14.5, 12.5, 11, theme.pillDarkText)}`);
  barHeights.forEach((h, i) => {
    const bx = 46 + i * 15.5;
    const minH = Math.max(5, Math.round(h * 0.42));
    const yBase = 18 - h / 2;
    const yMin = 18 - minH / 2;
    const dur = (0.9 + (i % 5) * 0.18).toFixed(2);
    const barCol = i < playedCount ? (i % 2 === 0 ? theme.rose : theme.gold) : theme.borderSoft;
    svg.push(`      <rect x="${bx}" y="${yBase.toFixed(1)}" width="4.5" height="${h}" rx="2.25" fill="${barCol}">`);
    if (i < playedCount) {
      svg.push(`        <animate attributeName="height" values="${minH};${h};${minH}" dur="${dur}s" repeatCount="indefinite" />`);
      svg.push(`        <animate attributeName="y" values="${yMin.toFixed(1)};${yBase.toFixed(1)};${yMin.toFixed(1)}" dur="${dur}s" repeatCount="indefinite" />`);
    }
    svg.push(`      </rect>`);
  });
  svg.push(`      <text x="630" y="21.5" text-anchor="end" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="${theme.gold}">LIVE</text>`);
  svg.push(`    </g>`);
  svg.push(`    ${smilFade(0.2, 0.5)}`);
  svg.push(`  </g>`);

  svg.push(`</svg>`);
  writeText(`assets/${themeName}/player-deck.svg`, svg.join('\n') + '\n');
  console.log(`Generated assets/${themeName}/player-deck.svg`);
}

if (process.argv[1]?.endsWith('make-player-deck.mjs')) {
  generatePlayerDeck(process.argv[2] || 'dark');
}
