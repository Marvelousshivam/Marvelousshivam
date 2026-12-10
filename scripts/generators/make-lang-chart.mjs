import { readJson, writeText } from '../lib/io.mjs';
import {
  FONT_MONO,
  FONT_SANS,
  getLangColors,
  getTheme,
  renderTerminalHeader,
  smilFade,
  xmlEscape,
} from '../lib/svg-theme.mjs';

export function generateLangChart(themeName = 'dark') {
  const theme = getTheme(themeName);
  const langColors = getLangColors(theme);
  const repoStats = readJson('data/repo_stats.json', {});
  const owned = repoStats.owned_repos || [];

  const counts = new Map();
  for (const r of owned) {
    const lang = r.language && r.language !== 'Other' ? r.language : null;
    if (!lang) continue;
    const weight = (r.stars || 0) + (r.forks || 0) * 2 + 1;
    counts.set(lang, (counts.get(lang) || 0) + weight);
  }

  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const total = top.reduce((acc, [, v]) => acc + v, 0) || 1;

  const W = 860;
  const barH = 22;
  const barMaxW = 550;
  const labelX = 28;
  const barX = 195;
  const rowGap = 33;
  const chartTop = 58;
  const H = chartTop + Math.max(1, top.length) * rowGap + 18;

  const svg = [];
  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  svg.push(renderTerminalHeader(W, H, 'git log --language-breakdown --weighted', { rightBadge: `TOP ${top.length}` }, theme));

  top.forEach(([lang, score], i) => {
    const pct = score / total;
    const filledW = Math.max(8, Math.round(pct * barMaxW * 10) / 10);
    const color = langColors[lang] || theme.subtext;
    const y = chartTop + i * rowGap;
    const delay = (0.1 + i * 0.09).toFixed(2);

    svg.push(`  <text x="${labelX}" y="${y + 16}" font-family="${FONT_SANS}" font-size="13" font-weight="600" fill="${theme.text}" opacity="0">${xmlEscape(lang)}`);
    svg.push(`    ${smilFade(delay, 0.35)}`);
    svg.push(`  </text>`);

    svg.push(`  <circle cx="${barX - 16}" cy="${y + 12}" r="4.5" fill="${color}" opacity="0">`);
    svg.push(`    ${smilFade(delay, 0.35)}`);
    svg.push(`  </circle>`);

    svg.push(`  <rect x="${barX}" y="${y + 2}" width="${barMaxW}" height="${barH}" rx="${barH / 2}" fill="${theme.track}" stroke="${theme.border}" stroke-width="1" />`);
    svg.push(`  <rect x="${barX}" y="${y + 2}" width="0" height="${barH}" rx="${barH / 2}" fill="${color}">`);
    svg.push(`    <animate attributeName="width" from="0" to="${filledW}" dur="0.85s" begin="${delay}s" fill="freeze" calcMode="spline" keySplines="0.16 1 0.3 1" keyTimes="0;1" />`);
    svg.push(`  </rect>`);

    svg.push(`  <text x="${barX + barMaxW + 14}" y="${y + 17}" font-family="${FONT_MONO}" font-size="12" font-weight="700" fill="${color}" opacity="0">${(pct * 100).toFixed(1)}%`);
    svg.push(`    ${smilFade((Number(delay) + 0.35).toFixed(2), 0.45)}`);
    svg.push(`  </text>`);
  });

  svg.push(`</svg>`);
  writeText(`assets/${themeName}/lang-chart.svg`, svg.join('\n') + '\n');
  console.log(`Generated assets/${themeName}/lang-chart.svg`);
}

if (process.argv[1]?.endsWith('make-lang-chart.mjs')) {
  generateLangChart(process.argv[2] || 'dark');
}
