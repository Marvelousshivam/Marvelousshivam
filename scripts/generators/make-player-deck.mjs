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

  const W = 720;
  const H = 204;
  const cx = 86;
  const cy = 122;
  const morphValues = polarFourierMorphKeys(cx, cy, 48);

  const rawTitle = stripEmoji(track.summary || `Updated ${track.shortRepo}`);
  const title = rawTitle.length > 42 ? `${rawTitle.slice(0, 39)}...` : rawTitle;
  const repoLabel = `${track.shortRepo}  •  ${track.branch || 'main'}${track.sha ? ` (${track.sha})` : ''}`;

  const barHeights = [
    10, 16, 22, 14, 26, 18, 12, 28, 20, 14, 24, 28, 16, 22, 12, 25, 19, 14, 26, 20, 15, 22, 17, 11, 20, 14,
  ];
  const playedCount = 17;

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
    svg.push(`    <image href="${avatarUri}" x="${cx - 54}" y="${cy - 54}" width="108" height="108" preserveAspectRatio="xMidYMid slice" clip-path="url(#morph-art-clip)" />`);
    svg.push(`    <path fill="none" stroke="${theme.rose}" stroke-width="2">`);
    svg.push(`      <animate attributeName="d" values="${morphValues}" dur="14s" repeatCount="indefinite" />`);
    svg.push(`    </path>`);
  } else {
    svg.push(`    <path fill="${theme.roseContainer}" stroke="${theme.rose}" stroke-width="1.8">`);
    svg.push(`      <animate attributeName="d" values="${morphValues}" dur="14s" repeatCount="indefinite" />`);
    svg.push(`    </path>`);
    svg.push(`    <circle cx="${cx}" cy="${cy}" r="28" fill="${theme.bgMid}" stroke="${theme.gold}" stroke-opacity="0.75" stroke-width="1.4" />`);
    svg.push(`    <text x="${cx}" y="${cy + 9}" text-anchor="middle" font-family="${FONT_SERIF}" font-style="italic" font-size="22" font-weight="700" fill="${theme.rose}">${xmlEscape(cfg.initials)}</text>`);
  }
  svg.push(`    <circle cx="${cx + 38}" cy="${cy - 36}" r="5" fill="${theme.mint}">`);
  svg.push(`      <animate attributeName="opacity" values="1;0.35;1" dur="2.2s" repeatCount="indefinite" />`);
  svg.push(`    </circle>`);
  svg.push(`    ${smilFade(0.1, 0.5)}`);
  svg.push(`  </g>`);

  // Right Editorial Info Deck
  svg.push(`  <g transform="translate(160, 58)" opacity="0">`);
  svg.push(`    <rect x="0" y="0" width="124" height="24" rx="12" fill="${theme.goldContainer}" stroke="${theme.borderSoft}" stroke-width="1" />`);
  svg.push(`    ${iconPath('music', 10, 5.5, 13, theme.gold)}`);
  svg.push(`    <text x="27" y="15.5" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${theme.gold}">NOW BUILDING</text>`);

  svg.push(`    <rect x="134" y="0" width="278" height="24" rx="12" fill="${theme.surfacePill}" stroke="${theme.border}" stroke-width="1" />`);
  svg.push(`    ${iconPath('commit', 144, 5.5, 13, theme.lavender)}`);
  svg.push(`    <text x="162" y="15.5" font-family="${FONT_MONO}" font-size="10" font-weight="600" fill="${theme.subtext}">${xmlEscape(repoLabel)}</text>`);

  svg.push(`    <text x="534" y="15.5" text-anchor="end" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" fill="${theme.muted}">${xmlEscape(track.date || '')}</text>`);

  svg.push(`    <text x="0" y="56" class="hover-hide" font-family="${FONT_SANS}" font-size="19.5" font-weight="800" fill="${theme.text}">${xmlEscape(title)}</text>`);
  svg.push(`    <text x="0" y="56" class="hover-show" font-family="${FONT_SERIF}" font-style="italic" font-size="19" font-weight="700" fill="${theme.rose}">"Always listening to music while vibecoding."</text>`);

  svg.push(`    <text x="0" y="79" font-family="${FONT_SANS}" font-size="12.5" fill="${theme.muted}">Synced from <tspan fill="${theme.lavender}" font-weight="600">${xmlEscape(track.repo)}</tspan></text>`);

  svg.push(`    <g transform="translate(0, 96)">`);
  svg.push(`      <rect x="0" y="0" width="534" height="38" rx="19" fill="${theme.surfaceAlt}" stroke="${theme.border}" stroke-width="1" />`);
  svg.push(`      <circle cx="20" cy="19" r="11" fill="${theme.rose}" />`);
  svg.push(`      ${iconPath('play', 14.5, 13.5, 11, theme.pillDarkText)}`);
  barHeights.forEach((h, i) => {
    const bx = 46 + i * 16.8;
    const minH = Math.max(5, Math.round(h * 0.42));
    const yBase = 19 - h / 2;
    const yMin = 19 - minH / 2;
    const dur = (0.9 + (i % 5) * 0.18).toFixed(2);
    const barCol = i < playedCount ? (i % 2 === 0 ? theme.rose : theme.gold) : theme.borderSoft;
    svg.push(`      <rect x="${bx.toFixed(1)}" y="${yBase.toFixed(1)}" width="5.5" height="${h}" rx="2.75" fill="${barCol}">`);
    if (i < playedCount) {
      svg.push(`        <animate attributeName="height" values="${minH};${h};${minH}" dur="${dur}s" repeatCount="indefinite" />`);
      svg.push(`        <animate attributeName="y" values="${yMin.toFixed(1)};${yBase.toFixed(1)};${yMin.toFixed(1)}" dur="${dur}s" repeatCount="indefinite" />`);
    }
    svg.push(`      </rect>`);
  });
  svg.push(`      <text x="518" y="23" text-anchor="end" font-family="${FONT_MONO}" font-size="10.5" font-weight="700" fill="${theme.gold}">LIVE</text>`);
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
