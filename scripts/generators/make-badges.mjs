import { loadProfileConfig, writeText } from '../lib/io.mjs';
import { FONT_SANS, getTheme, iconPath, resolveColor, xmlEscape } from '../lib/svg-theme.mjs';

const SOCIAL_ICONS = {
  portfolio: 'globe',
  ourtube: 'sparkle',
  linkedin: 'linkedin',
  email: 'mail',
  discord: 'message',
  telegram: 'send',
};

export function generateBadges(themeName = 'dark') {
  const theme = getTheme(themeName);
  const cfg = loadProfileConfig();
  const socials = cfg.socials || [];

  socials.forEach((item) => {
    const label = item.label || item.id;
    const accent = resolveColor(item.accent, theme);
    const width = Math.max(96, 44 + label.length * 7.5);
    const height = 30;
    const iconKey = SOCIAL_ICONS[item.id] || 'sparkle';

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <rect x="0.75" y="0.75" width="${width - 1.5}" height="${height - 1.5}" rx="15" fill="${theme.surfacePill}" stroke="${accent}" stroke-opacity="0.48" stroke-width="1.2" />
  ${iconPath(iconKey, 12, 8.5, 13, accent)}
  <text x="32" y="19" font-family="${FONT_SANS}" font-size="12" font-weight="700" fill="${theme.text}">${xmlEscape(label)}</text>
</svg>`;

    writeText(`assets/badges/${themeName}/badge-${item.id}.svg`, svg + '\n');
  });

  console.log(`Generated ${socials.length} M3 pill badges in assets/badges/${themeName}/`);
}

if (process.argv[1]?.endsWith('make-badges.mjs')) {
  generateBadges(process.argv[2] || 'dark');
}
