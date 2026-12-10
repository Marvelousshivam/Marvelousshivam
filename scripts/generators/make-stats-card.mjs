import { loadProfileConfig, readJson, writeText } from '../lib/io.mjs';
import {
  FONT_SANS,
  getTheme,
  iconPath,
  renderTerminalHeader,
  smilFade,
  xmlEscape,
} from '../lib/svg-theme.mjs';

export function generateStatsCard(themeName = 'dark') {
  const theme = getTheme(themeName);
  const cfg = loadProfileConfig();
  const contrib = readJson('data/contributions.json', {});
  const repoStats = readJson('data/repo_stats.json', {});
  const owned = repoStats.owned_repos || [];

  const totalStars = owned.reduce((acc, r) => acc + (r.stars || 0), 0);
  const totalForks = owned.reduce((acc, r) => acc + (r.forks || 0), 0);
  const totalRepos = repoStats.user?.public_repos ?? owned.length;
  const totalCommits = contrib.total_contributions ?? 0;
  const streak = contrib.current_streak ?? 0;
  const longest = contrib.longest_streak ?? 0;

  const W = 860;
  const H = 186;
  const bw = Math.floor((W - 36 - 5 * 10) / 6);
  const bh = 96;
  const by = 58;
  const bxStart = 18;

  const blocks = [
    { icon: 'star',   label: 'Total Stars',    val: `${totalStars}`,                    color: theme.gold,     delay: '0.10' },
    { icon: 'fork',   label: 'Total Forks',    val: `${totalForks}`,                    color: theme.mint,     delay: '0.18' },
    { icon: 'folder', label: 'Public Repos',   val: `${totalRepos}`,                    color: theme.lavender, delay: '0.26' },
    { icon: 'chart',  label: 'Contributions',  val: `${totalCommits.toLocaleString()}`, color: theme.rose,     delay: '0.34' },
    { icon: 'flame',  label: 'Current Streak', val: `${streak}d`,                       color: theme.peach,    delay: '0.42' },
    { icon: 'trophy', label: 'Longest Streak', val: `${longest}d`,                      color: theme.gold,     delay: '0.50' },
  ];

  const svg = [];
  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`);
  svg.push(renderTerminalHeader(W, H, `gh api stats --user=${cfg.username.toLowerCase()}`, { rightBadge: 'LIVE DATA' }, theme));

  blocks.forEach((b, i) => {
    const bx = bxStart + i * (bw + 10);
    svg.push(`  <g opacity="0">`);
    svg.push(`    <rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="16" fill="${theme.surfaceAlt}" stroke="${theme.borderSoft}" stroke-width="1" />`);
    svg.push(`    <rect x="${bx + 14}" y="${by + 1}" width="${bw - 28}" height="3" rx="1.5" fill="${b.color}" fill-opacity="0.88" />`);
    svg.push(`    ${iconPath(b.icon, bx + 14, by + 15, 15, b.color)}`);
    svg.push(`    <text x="${bx + bw / 2}" y="${by + 60}" text-anchor="middle" font-family="${FONT_SANS}" font-size="25" font-weight="800" fill="${theme.text}">${xmlEscape(b.val)}</text>`);
    svg.push(`    <text x="${bx + bw / 2}" y="${by + 80}" text-anchor="middle" font-family="${FONT_SANS}" font-size="11" font-weight="600" fill="${theme.muted}">${xmlEscape(b.label)}</text>`);
    svg.push(`    ${smilFade(b.delay, 0.45)}`);
    svg.push(`  </g>`);
  });

  svg.push(`</svg>`);
  writeText(`assets/${themeName}/stats-card.svg`, svg.join('\n') + '\n');
  console.log(`Generated assets/${themeName}/stats-card.svg`);
}

if (process.argv[1]?.endsWith('make-stats-card.mjs')) {
  generateStatsCard(process.argv[2] || 'dark');
}
