import fs from 'node:fs';
import { resolveRoot } from './lib/io.mjs';
import { generateAsciiPortrait } from './generators/make-ascii.mjs';
import { generateBadges } from './generators/make-badges.mjs';
import { generateBanner } from './generators/make-banner.mjs';
import { generateDivider } from './generators/make-divider.mjs';
import { generateInfoCard } from './generators/make-info-card.mjs';
import { generateInvaders } from './generators/make-invaders.mjs';
import { generateLangChart } from './generators/make-lang-chart.mjs';
import { generateMatrix } from './generators/make-matrix.mjs';
import { generatePlayerDeck } from './generators/make-player-deck.mjs';
import { generateSkills } from './generators/make-skills.mjs';
import { generateSkyline3d } from './generators/make-skyline-3d.mjs';
import { generateStatsCard } from './generators/make-stats-card.mjs';
import { generateVelocityChart } from './generators/make-velocity-chart.mjs';
import { generateHeatmap } from './generators/render-heatmap.mjs';
import { generateRepoShowcase } from './generators/render-repos.mjs';

const tasks = [
  ['banner', generateBanner],
  ['sonic-divider', generateDivider],
  ['badges', generateBadges],
  ['avi-ascii', generateAsciiPortrait],
  ['info-card', generateInfoCard],
  ['player-deck', generatePlayerDeck],
  ['skills', generateSkills],
  ['stats-card', generateStatsCard],
  ['lang-chart', generateLangChart],
  ['velocity-chart', generateVelocityChart],
  ['matrix-rain', generateMatrix],
  ['contrib-heatmap', generateHeatmap],
  ['commit-invaders', generateInvaders],
  ['skyline-3d', generateSkyline3d],
  ['repo-showcase', generateRepoShowcase],
];

// Clean up legacy v1 top-level SVGs if present
for (const dir of ['assets', 'assets/badges']) {
  const fullDir = resolveRoot(dir);
  if (!fs.existsSync(fullDir)) continue;
  for (const entry of fs.readdirSync(fullDir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.svg')) {
      fs.unlinkSync(resolveRoot(dir, entry.name));
    }
  }
}

for (const themeName of ['dark', 'light']) {
  console.log(`\n--- Building ${themeName} theme ---`);
  for (const [name, fn] of tasks) {
    console.log(`Building ${themeName}/${name}...`);
    fn(themeName);
  }
}

console.log('\nAll dual-theme SVGs generated successfully.');
