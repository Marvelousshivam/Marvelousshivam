import { readJson, writeText } from '../lib/io.mjs';
import {
  FONT_MONO,
  FONT_SANS,
  getLangColors,
  getTheme,
  iconPath,
  renderTerminalHeader,
  smilFade,
  wordWrap,
  xmlEscape,
} from '../lib/svg-theme.mjs';

export function generateRepoShowcase(themeName = 'dark') {
  const theme = getTheme(themeName);
  const langColors = getLangColors(theme);
  const repoStats = readJson('data/repo_stats.json', {});
  const featured = (repoStats.featured_repos || []).slice(0, 6);
  const rowsCount = Math.max(1, Math.ceil(featured.length / 2));

  const W = 860;
  const cw = 398;
  const ch = 136;
  const gapX = 20;
  const gapY = 18;
  const px = 22;
  const py = 58;
  const H = py + rowsCount * ch + (rowsCount - 1) * gapY + 22;

  const svg = [];
  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  svg.push(renderTerminalHeader(W, H, './showcase_projects.sh --featured', { rightBadge: `TOP ${featured.length}` }, theme));

  featured.forEach((repo, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = px + col * (cw + gapX);
    const y = py + row * (ch + gapY);
    const delay = (0.08 + i * 0.09).toFixed(2);

    const name = repo.name || 'repo';
    const desc = repo.description || 'No description provided.';
    const lang = repo.language || 'Other';
    const stars = repo.stars ?? 0;
    const forks = repo.forks ?? 0;
    const color = langColors[lang] || theme.rose;
    const [d1, d2] = wordWrap(desc, 54);

    svg.push(`  <g opacity="0">`);
    svg.push(`    <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="16" fill="${theme.surfaceAlt}" stroke="${theme.borderSoft}" stroke-width="1" />`);
    svg.push(`    <rect x="${x + 14}" y="${y + 1}" width="${cw - 28}" height="2.5" rx="1.25" fill="${color}" fill-opacity="0.88" />`);
    svg.push(`    ${iconPath('folder', x + 16, y + 16, 15, color)}`);
    svg.push(`    <text x="${x + 38}" y="${y + 28}" font-family="${FONT_SANS}" font-size="14" font-weight="700" fill="${theme.text}">${xmlEscape(name)}</text>`);

    if (repo.collab) {
      svg.push(`    <rect x="${x + cw - 76}" y="${y + 14}" width="60" height="20" rx="10" fill="${theme.lavenderContainer}" stroke="${theme.lavenderBorder}" stroke-width="1" />`);
      svg.push(`    <text x="${x + cw - 46}" y="${y + 27.5}" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${theme.lavender}">COLLAB</text>`);
    } else {
      svg.push(`    <rect x="${x + cw - 76}" y="${y + 14}" width="60" height="20" rx="10" fill="${theme.roseContainer}" stroke="${theme.roseBorder}" stroke-width="1" />`);
      svg.push(`    <text x="${x + cw - 46}" y="${y + 27.5}" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${theme.rose}">AUTHOR</text>`);
    }

    svg.push(`    <text x="${x + 16}" y="${y + 54}" font-family="${FONT_SANS}" font-size="11.8" fill="${theme.subtext}">${xmlEscape(d1)}</text>`);
    if (d2) {
      svg.push(`    <text x="${x + 16}" y="${y + 72}" font-family="${FONT_SANS}" font-size="11.8" fill="${theme.subtext}">${xmlEscape(d2)}</text>`);
    }

    svg.push(`    <line x1="${x + 16}" y1="${y + ch - 36}" x2="${x + cw - 16}" y2="${y + ch - 36}" stroke="${theme.border}" stroke-width="1" />`);
    svg.push(`    <circle cx="${x + 22}" cy="${y + ch - 18}" r="4.5" fill="${color}" />`);
    svg.push(`    <text x="${x + 34}" y="${y + ch - 14}" font-family="${FONT_SANS}" font-size="11.5" font-weight="600" fill="${theme.subtext}">${xmlEscape(lang)}</text>`);

    svg.push(`    ${iconPath('star', x + cw - 118, y + ch - 25, 13, theme.gold)}`);
    svg.push(`    <text x="${x + cw - 101}" y="${y + ch - 14}" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="${theme.gold}">${stars}</text>`);

    svg.push(`    ${iconPath('fork', x + cw - 66, y + ch - 25, 13, theme.muted)}`);
    svg.push(`    <text x="${x + cw - 49}" y="${y + ch - 14}" font-family="${FONT_MONO}" font-size="11" font-weight="600" fill="${theme.muted}">${forks}</text>`);

    svg.push(`    ${smilFade(delay, 0.45)}`);
    svg.push(`  </g>`);
  });

  svg.push(`</svg>`);
  writeText(`assets/${themeName}/repo-showcase.svg`, svg.join('\n') + '\n');
  console.log(`Generated assets/${themeName}/repo-showcase.svg`);
}

if (process.argv[1]?.endsWith('render-repos.mjs')) {
  generateRepoShowcase(process.argv[2] || 'dark');
}
