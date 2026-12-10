import { loadProfileConfig, writeText } from '../lib/io.mjs';
import {
  FONT_SANS,
  getTheme,
  iconPath,
  renderTerminalHeader,
  resolveColor,
  smilFade,
  xmlEscape,
} from '../lib/svg-theme.mjs';

export function generateSkills(themeName = 'dark') {
  const theme = getTheme(themeName);
  const cfg = loadProfileConfig();
  const skills = cfg.skills || [];

  const W = 860;
  const cols = 4;
  const badgeW = 192;
  const badgeH = 46;
  const gapX = 16;
  const gapY = 14;
  const padX = 22;
  const padTop = 58;
  const rows = Math.ceil(skills.length / cols);
  const H = padTop + rows * (badgeH + gapY) + 16;

  const svg = [];
  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  svg.push(renderTerminalHeader(W, H, 'tech-stack --m3-tokens', { rightBadge: `${skills.length} TOOLS` }, theme));

  skills.forEach((skill, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = padX + col * (badgeW + gapX);
    const y = padTop + row * (badgeH + gapY);
    const delay = (0.05 + i * 0.045).toFixed(2);
    const accent = resolveColor(skill.accent, theme);

    svg.push(`  <g opacity="0">`);
    svg.push(`    <rect x="${x}" y="${y}" width="${badgeW}" height="${badgeH}" rx="14" fill="${theme.surfaceAlt}" stroke="${accent}" stroke-opacity="0.32" stroke-width="1" />`);
    svg.push(`    <rect x="${x + 1}" y="${y + 11}" width="3.5" height="${badgeH - 22}" rx="1.75" fill="${accent}" fill-opacity="0.9" />`);
    svg.push(`    <circle cx="${x + 25}" cy="${y + 23}" r="12" fill="${accent}" fill-opacity="0.14" />`);
    svg.push(`    ${iconPath(skill.icon, x + 17.5, y + 15.5, 15, accent)}`);
    svg.push(`    <text x="${x + 46}" y="${y + 27.5}" font-family="${FONT_SANS}" font-size="13" font-weight="600" fill="${theme.text}">${xmlEscape(skill.label)}</text>`);
    svg.push(`    ${smilFade(delay, 0.4)}`);
    svg.push(`  </g>`);
  });

  svg.push(`</svg>`);
  writeText(`assets/${themeName}/skills.svg`, svg.join('\n') + '\n');
  console.log(`Generated assets/${themeName}/skills.svg`);
}

if (process.argv[1]?.endsWith('make-skills.mjs')) {
  generateSkills(process.argv[2] || 'dark');
}
