import { readJson, writeText } from '../lib/io.mjs';
import { FONT_MONO, FONT_SANS, getTheme, renderTerminalHeader, smilFade, xmlEscape } from '../lib/svg-theme.mjs';

function getFaceShades(level, count, theme) {
  if (theme.mode === 'dark') {
    if (level === 0) return { top: '#2E2329', left: '#241B20', right: '#1B1418' };
    if (level === 4 && count >= 10) return { top: '#FFE082', left: '#E9C16C', right: '#B08A38' };
    const map = {
      1: { top: '#783B55', left: '#52283B', right: '#3A1B29' },
      2: { top: '#B5557D', left: '#8E3E61', right: '#662A44' },
      3: { top: '#F48CB2', left: '#D96D96', right: '#A84B6E' },
      4: { top: '#FFD1E0', left: '#FFB1C8', right: '#D47B98' },
    };
    return map[level] || map[1];
  }

  if (level === 0) return { top: '#F5E8ED', left: '#EAD8DF', right: '#DEC8D1' };
  if (level === 4 && count >= 10) return { top: '#F0B642', left: '#C98300', right: '#946200' };
  const map = {
    1: { top: '#F9D6E2', left: '#EEB5C9', right: '#D994AD' },
    2: { top: '#F29FBD', left: '#DC7AA0', right: '#BA587F' },
    3: { top: '#E06492', left: '#C24675', right: '#9E2E59' },
    4: { top: '#C7386B', left: '#B02A5B', right: '#861B42' },
  };
  return map[level] || map[1];
}

export function generateSkyline3d(themeName = 'dark') {
  const theme = getTheme(themeName);
  const data = readJson('data/contributions.json', {
    total_contributions: 0,
    best_day: { date: '', count: 0 },
    contributions: [],
  });

  const days = data.contributions || [];
  const columns = [];
  let col = [];

  if (days.length > 0) {
    const firstDate = new Date(`${days[0].date}T00:00:00Z`);
    const firstDow = firstDate.getUTCDay();
    for (let i = 0; i < firstDow; i++) col.push(null);
    for (const day of days) {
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
  const tileW = 10.0;
  const tileH = 4.4;
  const originX = 128;
  const originY = 104;
  const W = 720;
  const H = 398;

  const svg = [];
  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  svg.push(
    renderTerminalHeader(
      W,
      H,
      './3d_skyline.sh --isometric',
      { rightBadge: `PEAK: ${data.best_day?.count || 0}/DAY` },
      theme
    )
  );

  // Painter's algorithm: draw back-to-front by c then r
  for (let c = 0; c < numCols; c++) {
    for (let r = 0; r < 7; r++) {
      const day = columns[c]?.[r];
      if (!day) continue;

      const count = day.count || 0;
      const level = day.level || 0;
      const bh = count === 0 ? 3 : 6 + Math.min(54, Math.round(Math.sqrt(count) * 11.5));

      const x = originX + (c - r) * tileW;
      const y = originY + (c + r) * tileH;
      const yt = y - bh;
      const shades = getFaceShades(level, count, theme);
      const delay = Math.min(1.1, (c * 0.014 + r * 0.015)).toFixed(3);

      const topPts = `${x.toFixed(1)},${(yt - tileH).toFixed(1)} ${(x + tileW).toFixed(1)},${yt.toFixed(1)} ${x.toFixed(1)},${(yt + tileH).toFixed(1)} ${(x - tileW).toFixed(1)},${yt.toFixed(1)}`;
      const leftPts = `${(x - tileW).toFixed(1)},${yt.toFixed(1)} ${x.toFixed(1)},${(yt + tileH).toFixed(1)} ${x.toFixed(1)},${(y + tileH).toFixed(1)} ${(x - tileW).toFixed(1)},${y.toFixed(1)}`;
      const rightPts = `${(x + tileW).toFixed(1)},${yt.toFixed(1)} ${x.toFixed(1)},${(yt + tileH).toFixed(1)} ${x.toFixed(1)},${(y + tileH).toFixed(1)} ${(x + tileW).toFixed(1)},${y.toFixed(1)}`;

      const title = count > 0 ? `${count} contributions on ${day.date}` : `No contributions on ${day.date}`;
      svg.push(`  <g opacity="0">`);
      svg.push(`    <title>${xmlEscape(title)}</title>`);
      svg.push(`    <polygon points="${leftPts}" fill="${shades.left}" />`);
      svg.push(`    <polygon points="${rightPts}" fill="${shades.right}" />`);
      svg.push(`    <polygon points="${topPts}" fill="${shades.top}" />`);
      svg.push(`    ${smilFade(delay, 0.3)}`);
      svg.push(`  </g>`);
    }
  }

  // Bottom HUD summary
  const bestLabel = data.best_day?.date ? `Best Day: ${data.best_day.count} (${data.best_day.date})` : '3D Isometric View';
  svg.push(`  <text x="24" y="${H - 18}" font-family="${FONT_SANS}" font-size="12" font-weight="600" fill="${theme.subtext}">${xmlEscape(`${(data.total_contributions || 0).toLocaleString()} total contributions  •  ${bestLabel}`)}</text>`);
  svg.push(`  <text x="${W - 24}" y="${H - 18}" text-anchor="end" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="${theme.gold}">M3 ISOMETRIC</text>`);

  svg.push(`</svg>`);
  writeText(`assets/${themeName}/skyline-3d.svg`, svg.join('\n') + '\n');
  console.log(`Generated assets/${themeName}/skyline-3d.svg`);
}

if (process.argv[1]?.endsWith('make-skyline-3d.mjs')) {
  generateSkyline3d(process.argv[2] || 'dark');
}
