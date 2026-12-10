import { readJson, writeText } from '../lib/io.mjs';
import { FONT_MONO, FONT_SANS, getTheme, renderTerminalHeader, smilFade, xmlEscape } from '../lib/svg-theme.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function generateHeatmap(themeName = 'dark') {
  const theme = getTheme(themeName);
  const heatPalette = theme.heatmap;
  const data = readJson('data/contributions.json', {
    total_contributions: 0,
    current_streak: 0,
    longest_streak: 0,
    contributions: [],
  });

  const contributions = data.contributions || [];
  const columns = [];
  let col = [];

  if (contributions.length > 0) {
    const firstDate = new Date(`${contributions[0].date}T00:00:00Z`);
    const firstDow = firstDate.getUTCDay();
    for (let i = 0; i < firstDow; i++) col.push(null);

    for (const day of contributions) {
      col.push(day);
      if (col.length === 7) {
        columns.push(col);
        col = [];
      }
    }
    if (col.length > 0) {
      while (col.length < 7) col.push(null);
      columns.push(col);
    }
  }

  const numCols = Math.max(1, columns.length);
  const padLeft = 46;
  const padRight = 22;
  const padTop = 66;
  const padBottom = 44;
  const W = 860;
  const availW = W - padLeft - padRight;
  const cellStep = Math.floor(availW / numCols);
  const rectGap = 3;
  const rectSize = Math.max(8, cellStep - rectGap);
  const gridH = 7 * (rectSize + rectGap) - rectGap;
  const H = padTop + gridH + padBottom;

  const svg = [];
  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  svg.push(renderTerminalHeader(W, H, './contributions.sh --heatmap', { rightBadge: `${data.total_contributions || 0} TOTAL` }, theme));

  let lastMonth = '';
  let lastLabelCol = -10;
  columns.forEach((c, cIdx) => {
    const firstDay = c.find(Boolean);
    if (!firstDay) return;
    const d = new Date(`${firstDay.date}T00:00:00Z`);
    const mName = MONTHS[d.getUTCMonth()];
    if (mName !== lastMonth && cIdx - lastLabelCol >= 3) {
      const xPos = padLeft + cIdx * (rectSize + rectGap);
      svg.push(`  <text x="${xPos}" y="${padTop - 8}" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" fill="${theme.muted}">${mName}</text>`);
      lastMonth = mName;
      lastLabelCol = cIdx;
    }
  });

  [
    ['Mon', 1],
    ['Wed', 3],
    ['Fri', 5],
  ].forEach(([label, rowIdx]) => {
    const yPos = padTop + rowIdx * (rectSize + rectGap) + rectSize - 2;
    svg.push(`  <text x="16" y="${yPos}" font-family="${FONT_MONO}" font-size="9" fill="${theme.muted}">${label}</text>`);
  });

  columns.forEach((c, cIdx) => {
    const xPos = padLeft + cIdx * (rectSize + rectGap);
    c.forEach((day, rIdx) => {
      if (!day) return;
      const yPos = padTop + rIdx * (rectSize + rectGap);
      const level = day.level || 0;
      const count = day.count || 0;
      const color = level === 4 && count >= 10 ? heatPalette[5] : heatPalette[level] || heatPalette[0];
      const delay = ((cIdx + rIdx) * 0.011).toFixed(3);
      const title = count > 0 ? `${count} contributions on ${day.date}` : `No contributions on ${day.date}`;

      svg.push(`  <rect x="${xPos}" y="${yPos}" width="${rectSize}" height="${rectSize}" rx="3" fill="${color}" opacity="0">`);
      svg.push(`    <title>${xmlEscape(title)}</title>`);
      svg.push(`    ${smilFade(delay, 0.25)}`);
      svg.push(`  </rect>`);
    });
  });

  const footerY = H - 16;
  const summary = `${(data.total_contributions || 0).toLocaleString()} contributions in the last year  •  Current Streak: ${data.current_streak || 0}d  •  Longest: ${data.longest_streak || 0}d`;
  svg.push(`  <text x="20" y="${footerY}" font-family="${FONT_SANS}" font-size="11" font-weight="600" fill="${theme.subtext}">${xmlEscape(summary)}</text>`);

  const legendX = W - padRight - heatPalette.length * (rectSize + rectGap) - 74;
  svg.push(`  <text x="${legendX}" y="${footerY}" font-family="${FONT_MONO}" font-size="9.5" fill="${theme.muted}">Less</text>`);
  heatPalette.forEach((color, idx) => {
    const lx = legendX + 30 + idx * (rectSize + rectGap);
    svg.push(`  <rect x="${lx}" y="${footerY - rectSize + 1}" width="${rectSize}" height="${rectSize}" rx="3" fill="${color}" />`);
  });
  const moreX = legendX + 34 + heatPalette.length * (rectSize + rectGap);
  svg.push(`  <text x="${moreX}" y="${footerY}" font-family="${FONT_MONO}" font-size="9.5" fill="${theme.muted}">More</text>`);

  svg.push(`</svg>`);
  writeText(`assets/${themeName}/contrib-heatmap.svg`, svg.join('\n') + '\n');
  console.log(`Generated assets/${themeName}/contrib-heatmap.svg`);
}

if (process.argv[1]?.endsWith('render-heatmap.mjs')) {
  generateHeatmap(process.argv[2] || 'dark');
}
