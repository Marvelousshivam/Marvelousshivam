import crypto from 'node:crypto';
import { readJson, writeText } from '../lib/io.mjs';
import { FONT_MONO, FONT_SANS, getTheme, renderTerminalHeader } from '../lib/svg-theme.mjs';

export function generateInvaders(themeName = 'dark') {
  const theme = getTheme(themeName);
  const data = readJson('data/contributions.json', {
    total_contributions: 0,
    current_streak: 0,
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
  const numRows = 7;

  const W = 860;
  const CELL = 11;
  const GAP = 3;
  const COL_STEP = CELL + GAP;
  const ROW_STEP = CELL + GAP;
  const GRID_W = numCols * COL_STEP - GAP;
  const GRID_OX = Math.floor((W - GRID_W) / 2);
  const GRID_OY = 56;
  const SHIP_ROW_Y = GRID_OY + numRows * ROW_STEP + 24;
  const HUD_Y = SHIP_ROW_Y + 30;
  const H = HUD_Y + 24;

  const DESTROY_STEP = 0.28;
  const DESTROY_DUR = numCols * DESTROY_STEP;
  const PAUSE = 0.8;
  const BUILD_STEP = 0.14;

  const SHIP_W = 30;
  const SHIP_H = 12;
  const SHIP_Y = SHIP_ROW_Y - SHIP_H / 2;
  const SHIP_X0 = GRID_OX;
  const SHIP_X1 = GRID_OX + GRID_W - SHIP_W;

  const explColor = theme.gold;
  const shipColor = theme.lavender;
  const bulletColor = theme.rose;

  const svg = [];
  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  svg.push(
    renderTerminalHeader(
      W,
      H,
      `commit-invaders --arcade --commits=${data.total_contributions || 0}`,
      { rightBadge: 'ARCADE SMIL' },
      theme
    )
  );

  // Subtle starfield inside arcade viewport
  for (let i = 0; i < 42; i++) {
    const hHex = crypto.createHash('md5').update(`star-${i}`).digest('hex');
    const sx = (Number.parseInt(hHex.slice(0, 4), 16) % (W - 36)) + 18;
    const sy = (Number.parseInt(hHex.slice(4, 8), 16) % (H - 64)) + 48;
    const sr = [0.8, 1.0, 1.3][i % 3];
    const so = [0.16, 0.26, 0.36][i % 3];
    svg.push(`  <circle cx="${sx}" cy="${sy}" r="${sr}" fill="${theme.muted}" opacity="${so}" />`);
  }

  // Alien grid columns
  columns.forEach((c, ci) => {
    const destroyIdx = numCols - 1 - ci;
    const tDestroy = (destroyIdx * DESTROY_STEP).toFixed(3);
    const tDisappear = (destroyIdx * DESTROY_STEP + 0.18).toFixed(3);
    const tRebuild = (DESTROY_DUR + PAUSE + ci * BUILD_STEP).toFixed(3);
    const colX = GRID_OX + ci * COL_STEP;

    c.forEach((day, ri) => {
      if (!day) return;
      const cx = colX;
      const cy = GRID_OY + ri * ROW_STEP;
      const level = day.level || 0;

      if (level === 0) {
        svg.push(`  <rect x="${cx}" y="${cy}" width="${CELL}" height="${CELL}" rx="2.5" fill="${theme.invaderEmpty}" />`);
        return;
      }

      const color = theme.heatmap[level] || theme.rose;
      const glow = theme.invaderGlow[level - 1] || theme.rose;

      svg.push(`  <rect x="${cx}" y="${cy}" width="${CELL}" height="${CELL}" rx="2.5" fill="${color}" opacity="0">`);
      svg.push(`    <animate attributeName="opacity" from="0" to="1" dur="0.05s" begin="0s" fill="freeze" />`);
      svg.push(`    <animate attributeName="fill" values="${color};${glow};${explColor};${color}" dur="0.2s" begin="${tDestroy}s" fill="freeze" />`);
      svg.push(`    <animate attributeName="opacity" from="1" to="0" dur="0.15s" begin="${tDisappear}s" fill="freeze" />`);
      svg.push(`    <animate attributeName="opacity" from="0" to="1" dur="0.1s" begin="${tRebuild}s" fill="freeze" />`);
      svg.push(`    <animate attributeName="fill" from="${explColor}" to="${color}" dur="0.1s" begin="${tRebuild}s" fill="freeze" />`);
      svg.push(`  </rect>`);

      if (level === 4) {
        const midX = cx + Math.floor(CELL / 2);
        svg.push(`  <line x1="${midX}" y1="${cy}" x2="${midX}" y2="${cy - 3}" stroke="${glow}" stroke-width="1.2" opacity="0">`);
        svg.push(`    <animate attributeName="opacity" from="0" to="0.85" dur="0.05s" begin="0s" fill="freeze" />`);
        svg.push(`    <animate attributeName="opacity" from="0.85" to="0" dur="0.15s" begin="${tDisappear}s" fill="freeze" />`);
        svg.push(`    <animate attributeName="opacity" from="0" to="0.85" dur="0.1s" begin="${tRebuild}s" fill="freeze" />`);
        svg.push(`  </line>`);
      }
    });
  });

  // Explosion sparks
  for (let ci = 0; ci < numCols; ci++) {
    const destroyIdx = numCols - 1 - ci;
    const tDestroy = (destroyIdx * DESTROY_STEP).toFixed(3);
    const ex = GRID_OX + ci * COL_STEP + Math.floor(CELL / 2);
    const ey = GRID_OY + Math.floor((numRows * ROW_STEP) / 2);

    [
      [-4, -6],
      [0, -8],
      [4, -5],
    ].forEach(([ox, oy]) => {
      svg.push(`  <circle cx="${ex + ox}" cy="${ey + oy}" r="2" fill="${explColor}" opacity="0">`);
      svg.push(`    <animate attributeName="opacity" values="0;1;0" dur="0.35s" begin="${tDestroy}s" fill="freeze" />`);
      svg.push(`    <animate attributeName="cy" from="${ey + oy}" to="${ey + oy - 10}" dur="0.35s" begin="${tDestroy}s" fill="freeze" />`);
      svg.push(`  </circle>`);
    });
  }

  // Sweeping M3 Starfighter
  const sweepDur = 6.0;
  svg.push(`  <rect y="${SHIP_Y + 4}" width="${SHIP_W}" height="${SHIP_H - 4}" rx="3" fill="${shipColor}" x="${SHIP_X0}">`);
  svg.push(`    <animate attributeName="x" values="${SHIP_X0};${SHIP_X1};${SHIP_X0}" dur="${sweepDur}s" repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" keyTimes="0;0.5;1" />`);
  svg.push(`  </rect>`);
  svg.push(`  <rect y="${SHIP_Y}" width="4" height="6" rx="1.5" fill="${theme.gold}" x="${SHIP_X0 + 13}">`);
  svg.push(`    <animate attributeName="x" values="${SHIP_X0 + 13};${SHIP_X1 + 13};${SHIP_X0 + 13}" dur="${sweepDur}s" repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" keyTimes="0;0.5;1" />`);
  svg.push(`  </rect>`);
  svg.push(`  <rect y="${SHIP_Y + SHIP_H + 2}" width="10" height="4" rx="2" fill="${theme.rose}" x="${SHIP_X0 + 10}">`);
  svg.push(`    <animate attributeName="opacity" values="0.35;0.9;0.35" dur="0.4s" repeatCount="indefinite" />`);
  svg.push(`    <animate attributeName="x" values="${SHIP_X0 + 10};${SHIP_X1 + 10};${SHIP_X0 + 10}" dur="${sweepDur}s" repeatCount="indefinite" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" keyTimes="0;0.5;1" />`);
  svg.push(`  </rect>`);

  // Plasma bolts
  const bulletY0 = SHIP_ROW_Y - SHIP_H - 4;
  const bulletY1 = GRID_OY + numRows * ROW_STEP;
  const travelDur = 0.2;
  for (let ci = 0; ci < numCols; ci++) {
    const destroyIdx = numCols - 1 - ci;
    const tFire = Math.max(0, destroyIdx * DESTROY_STEP - travelDur).toFixed(3);
    const bx = GRID_OX + ci * COL_STEP + Math.floor(CELL / 2) - 1;
    svg.push(`  <rect x="${bx}" y="${bulletY0}" width="2.5" height="7" rx="1" fill="${bulletColor}" opacity="0">`);
    svg.push(`    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.05;0.9;1" dur="${travelDur}s" begin="${tFire}s" fill="freeze" />`);
    svg.push(`    <animate attributeName="y" from="${bulletY0}" to="${bulletY1 - 24}" dur="${travelDur}s" begin="${tFire}s" fill="freeze" />`);
    svg.push(`  </rect>`);
  }

  // Ground line & HUD
  svg.push(`  <line x1="${GRID_OX}" y1="${SHIP_ROW_Y + 10}" x2="${GRID_OX + GRID_W}" y2="${SHIP_ROW_Y + 10}" stroke="${theme.border}" stroke-width="1" />`);
  svg.push(`  <text x="${GRID_OX}" y="${HUD_Y}" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="${theme.mint}">SCORE <tspan fill="${theme.gold}">${String(data.total_contributions || 0).padStart(5, '0')}</tspan></text>`);
  svg.push(`  <text x="${W / 2}" y="${HUD_Y}" text-anchor="middle" font-family="${FONT_SANS}" font-size="11" font-weight="600" fill="${theme.muted}">STREAK: ${data.current_streak || 0}d  •  ${numCols} WEEKS</text>`);
  svg.push(`  <text x="${GRID_OX + GRID_W}" y="${HUD_Y}" text-anchor="end" font-family="${FONT_MONO}" font-size="11" font-weight="700" fill="${theme.rose}">LIVES: III</text>`);

  svg.push(`</svg>`);
  writeText(`assets/${themeName}/commit-invaders.svg`, svg.join('\n') + '\n');
  console.log(`Generated assets/${themeName}/commit-invaders.svg`);
}

if (process.argv[1]?.endsWith('make-invaders.mjs')) {
  generateInvaders(process.argv[2] || 'dark');
}
