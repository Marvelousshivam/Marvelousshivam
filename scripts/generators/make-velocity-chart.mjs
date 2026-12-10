import { readJson, writeText } from '../lib/io.mjs';
import {
  FONT_MONO,
  FONT_SANS,
  getTheme,
  renderTerminalHeader,
  smilFade,
  xmlEscape,
} from '../lib/svg-theme.mjs';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function catmullRomPath(points, minY, maxY) {
  if (points.length < 2) return '';
  const clampY = (val) => Math.max(minY, Math.min(maxY, val));
  const parts = [`M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`];
  const tension = 1 / 6;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const c1x = p1.x + (p2.x - p0.x) * tension;
    const c1y = clampY(p1.y + (p2.y - p0.y) * tension);
    const c2x = p2.x - (p3.x - p1.x) * tension;
    const c2y = clampY(p2.y - (p3.y - p1.y) * tension);
    parts.push(
      `C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
    );
  }
  return parts.join(' ');
}

export function generateVelocityChart(themeName = 'dark') {
  const theme = getTheme(themeName);
  const data = readJson('data/contributions.json', { contributions: [] });
  const days = data.contributions || [];

  const monthlyMap = new Map();
  for (const d of days) {
    const key = d.date.slice(0, 7); // YYYY-MM
    monthlyMap.set(key, (monthlyMap.get(key) || 0) + (d.count || 0));
  }

  const months = [...monthlyMap.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-12)
    .map(([ym, count]) => {
      const mIdx = Number.parseInt(ym.slice(5, 7), 10) - 1;
      return { ym, label: MONTH_NAMES[mIdx] || ym, count };
    });

  if (months.length === 0) {
    months.push({ ym: '2026-12', label: 'Dec', count: 0 });
  }

  const maxCount = Math.max(10, ...months.map((m) => m.count));
  const peak = months.reduce((best, cur) => (cur.count > best.count ? cur : best), months[0]);

  const W = 860;
  const H = 228;
  const chartL = 56;
  const chartR = W - 36;
  const chartT = 68;
  const chartB = H - 36;
  const chartW = chartR - chartL;
  const chartH = chartB - chartT;

  const pts = months.map((m, i) => {
    const x = months.length === 1 ? chartL + chartW / 2 : chartL + (i / (months.length - 1)) * chartW;
    const y = chartB - (m.count / maxCount) * chartH;
    return { ...m, x, y };
  });

  const linePath = catmullRomPath(pts, chartT, chartB);
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(2)} ${chartB} L ${pts[0].x.toFixed(2)} ${chartB} Z`;

  const svg = [];
  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  svg.push(
    renderTerminalHeader(
      W,
      H,
      'git log --velocity --horizon-wave',
      { rightBadge: `PEAK: ${peak.label} (${peak.count})` },
      theme
    )
  );
  svg.push(`  <defs>`);
  svg.push(`    <linearGradient id="vel-stroke" x1="0%" y1="0%" x2="100%" y2="0%">`);
  svg.push(`      <stop offset="0%" stop-color="${theme.lavender}" />`);
  svg.push(`      <stop offset="50%" stop-color="${theme.rose}" />`);
  svg.push(`      <stop offset="100%" stop-color="${theme.gold}" />`);
  svg.push(`    </linearGradient>`);
  svg.push(`    <linearGradient id="vel-area" x1="0%" y1="0%" x2="0%" y2="100%">`);
  svg.push(`      <stop offset="0%" stop-color="${theme.rose}" stop-opacity="0.34" />`);
  svg.push(`      <stop offset="100%" stop-color="${theme.rose}" stop-opacity="0.02" />`);
  svg.push(`    </linearGradient>`);
  svg.push(`  </defs>`);

  // Horizontal dashed gridlines & Y ticks
  [0, 0.5, 1].forEach((frac) => {
    const gy = chartB - frac * chartH;
    const val = Math.round(frac * maxCount);
    svg.push(`  <line x1="${chartL}" y1="${gy.toFixed(1)}" x2="${chartR}" y2="${gy.toFixed(1)}" stroke="${theme.border}" stroke-dasharray="4 4" stroke-width="1" />`);
    svg.push(`  <text x="${chartL - 10}" y="${(gy + 3.5).toFixed(1)}" text-anchor="end" font-family="${FONT_MONO}" font-size="9.5" fill="${theme.muted}">${val}</text>`);
  });

  // Area fill + spline curve
  svg.push(`  <path d="${areaPath}" fill="url(#vel-area)" opacity="0">`);
  svg.push(`    ${smilFade(0.2, 0.7)}`);
  svg.push(`  </path>`);
  svg.push(`  <path d="${linePath}" fill="none" stroke="url(#vel-stroke)" stroke-width="3" stroke-linecap="round" stroke-dasharray="1400" stroke-dashoffset="1400">`);
  svg.push(`    <animate attributeName="stroke-dashoffset" from="1400" to="0" dur="1.2s" begin="0.1s" fill="freeze" calcMode="spline" keySplines="0.16 1 0.3 1" keyTimes="0;1" />`);
  svg.push(`  </path>`);

  // Data nodes & month labels
  pts.forEach((p, idx) => {
    const isPeak = p.ym === peak.ym;
    const delay = (0.25 + idx * 0.06).toFixed(2);
    const dotCol = isPeak ? theme.gold : theme.rose;

    svg.push(`  <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isPeak ? 5.5 : 3.8}" fill="${dotCol}" stroke="${theme.surface}" stroke-width="1.5" opacity="0">`);
    svg.push(`    <title>${xmlEscape(`${p.label}: ${p.count} contributions`)}</title>`);
    svg.push(`    ${smilFade(delay, 0.35)}`);
    svg.push(`  </circle>`);

    if (isPeak) {
      svg.push(`  <text x="${p.x.toFixed(1)}" y="${(p.y - 11).toFixed(1)}" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="700" fill="${theme.gold}" opacity="0">${p.count}`);
      svg.push(`    ${smilFade(delay, 0.4)}`);
      svg.push(`  </text>`);
    }

    svg.push(`  <text x="${p.x.toFixed(1)}" y="${chartB + 18}" text-anchor="middle" font-family="${FONT_SANS}" font-size="10.5" font-weight="${isPeak ? 700 : 500}" fill="${isPeak ? theme.text : theme.muted}">${xmlEscape(p.label)}</text>`);
  });

  svg.push(`</svg>`);
  writeText(`assets/${themeName}/velocity-chart.svg`, svg.join('\n') + '\n');
  console.log(`Generated assets/${themeName}/velocity-chart.svg`);
}

if (process.argv[1]?.endsWith('make-velocity-chart.mjs')) {
  generateVelocityChart(process.argv[2] || 'dark');
}
