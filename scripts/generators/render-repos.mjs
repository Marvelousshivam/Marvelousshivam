import { readJson, writeText } from '../lib/io.mjs';
import {
  FONT_MONO,
  FONT_SANS,
  getLangColors,
  getTheme,
  iconPath,
  renderTerminalHeader,
  smilFade,
  stripEmoji,
  xmlEscape,
} from '../lib/svg-theme.mjs';

function truncateLine(text, maxLen = 78) {
  const clean = stripEmoji(text);
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen - 3).lastIndexOf(' ');
  return `${clean.slice(0, cut > 30 ? cut : maxLen - 3).trim()}...`;
}

export function generateRepoShowcase(themeName = 'dark') {
  const theme = getTheme(themeName);
  const langColors = getLangColors(theme);
  const repoStats = readJson('data/repo_stats.json', {});
  const featured = (repoStats.featured_repos || []).slice(0, 6);

  const W = 720;
  const cw = 676;
  const ch = 88;
  const gapY = 12;
  const px = 22;
  const py = 56;
  const H = py + featured.length * ch + Math.max(0, featured.length - 1) * gapY + 20;

  const svg = [];
  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  svg.push(renderTerminalHeader(W, H, './showcase_projects.sh --featured', { rightBadge: `TOP ${featured.length}` }, theme));

  featured.forEach((repo, i) => {
    const x = px;
    const y = py + i * (ch + gapY);
    const delay = (0.06 + i * 0.08).toFixed(2);

    const name = repo.name || 'repo';
    const desc = truncateLine(repo.description || 'No description provided.', 78);
    const lang = repo.language || 'Other';
    const stars = repo.stars ?? 0;
    const forks = repo.forks ?? 0;
    const color = langColors[lang] || theme.rose;

    svg.push(`  <g opacity="0">`);
    svg.push(`    <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="15" fill="${theme.surfaceAlt}" stroke="${theme.borderSoft}" stroke-width="1" />`);
    svg.push(`    <rect x="${x + 1}" y="${y + 14}" width="3.5" height="${ch - 28}" rx="1.75" fill="${color}" fill-opacity="0.9" />`);
    svg.push(`    ${iconPath('folder', x + 18, y + 15, 16, color)}`);
    svg.push(`    <text x="${x + 42}" y="${y + 28}" font-family="${FONT_SANS}" font-size="15.5" font-weight="800" fill="${theme.text}">${xmlEscape(name)}</text>`);

    if (repo.collab) {
      svg.push(`    <rect x="${x + cw - 82}" y="${y + 13}" width="66" height="22" rx="11" fill="${theme.lavenderContainer}" stroke="${theme.lavenderBorder}" stroke-width="1" />`);
      svg.push(`    <text x="${x + cw - 49}" y="${y + 27.5}" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${theme.lavender}">COLLAB</text>`);
    } else {
      svg.push(`    <rect x="${x + cw - 82}" y="${y + 13}" width="66" height="22" rx="11" fill="${theme.roseContainer}" stroke="${theme.roseBorder}" stroke-width="1" />`);
      svg.push(`    <text x="${x + cw - 49}" y="${y + 27.5}" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" font-weight="700" fill="${theme.rose}">AUTHOR</text>`);
    }

    svg.push(`    <text x="${x + 18}" y="${y + 51}" font-family="${FONT_SANS}" font-size="12.5" fill="${theme.subtext}">${xmlEscape(desc)}</text>`);

    svg.push(`    <circle cx="${x + 23}" cy="${y + 71}" r="4.5" fill="${color}" />`);
    svg.push(`    <text x="${x + 35}" y="${y + 75}" font-family="${FONT_SANS}" font-size="12" font-weight="600" fill="${theme.subtext}">${xmlEscape(lang)}</text>`);

    svg.push(`    ${iconPath('star', x + cw - 126, y + 64, 14, theme.gold)}`);
    svg.push(`    <text x="${x + cw - 108}" y="${y + 75}" font-family="${FONT_MONO}" font-size="12" font-weight="700" fill="${theme.gold}">${stars}</text>`);

    svg.push(`    ${iconPath('fork', x + cw - 68, y + 64, 14, theme.muted)}`);
    svg.push(`    <text x="${x + cw - 50}" y="${y + 75}" font-family="${FONT_MONO}" font-size="12" font-weight="600" fill="${theme.muted}">${forks}</text>`);

    svg.push(`    ${smilFade(delay, 0.4)}`);
    svg.push(`  </g>`);
  });

  svg.push(`</svg>`);
  writeText(`assets/${themeName}/repo-showcase.svg`, svg.join('\n') + '\n');
  console.log(`Generated assets/${themeName}/repo-showcase.svg`);
}

if (process.argv[1]?.endsWith('render-repos.mjs')) {
  generateRepoShowcase(process.argv[2] || 'dark');
}
