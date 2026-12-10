import { writeText } from '../lib/io.mjs';
import { getTheme } from '../lib/svg-theme.mjs';

export function generateDivider(themeName = 'dark') {
  const theme = getTheme(themeName);
  const W = 720;
  const H = 34;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <defs>
    <linearGradient id="wave-gold" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${theme.gold}" stop-opacity="0" />
      <stop offset="25%" stop-color="${theme.rose}" stop-opacity="0.55" />
      <stop offset="50%" stop-color="${theme.gold}" stop-opacity="0.95" />
      <stop offset="75%" stop-color="${theme.lavender}" stop-opacity="0.55" />
      <stop offset="100%" stop-color="${theme.gold}" stop-opacity="0" />
    </linearGradient>
    <linearGradient id="wave-sub" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${theme.rose}" stop-opacity="0" />
      <stop offset="50%" stop-color="${theme.rose}" stop-opacity="0.32" />
      <stop offset="100%" stop-color="${theme.rose}" stop-opacity="0" />
    </linearGradient>
  </defs>
  <path d="M 0 17 Q 90 4, 180 17 T 360 17 T 540 17 T 720 17" fill="none" stroke="url(#wave-sub)" stroke-width="1.5">
    <animate attributeName="d" dur="6s" repeatCount="indefinite"
      values="M 0 17 Q 90 4, 180 17 T 360 17 T 540 17 T 720 17;
              M 0 17 Q 90 30, 180 17 T 360 17 T 540 17 T 720 17;
              M 0 17 Q 90 4, 180 17 T 360 17 T 540 17 T 720 17" />
  </path>
  <path d="M 0 17 Q 90 29, 180 17 T 360 17 T 540 17 T 720 17" fill="none" stroke="url(#wave-gold)" stroke-width="2">
    <animate attributeName="d" dur="6s" repeatCount="indefinite"
      values="M 0 17 Q 90 29, 180 17 T 360 17 T 540 17 T 720 17;
              M 0 17 Q 90 5, 180 17 T 360 17 T 540 17 T 720 17;
              M 0 17 Q 90 29, 180 17 T 360 17 T 540 17 T 720 17" />
  </path>
  <rect x="354" y="11" width="12" height="12" rx="3.5" transform="rotate(45 360 17)" fill="${theme.bgMid}" stroke="${theme.gold}" stroke-width="1.8" />
  <circle cx="255" cy="17" r="2.5" fill="${theme.rose}" opacity="0.85" />
  <circle cx="465" cy="17" r="2.5" fill="${theme.lavender}" opacity="0.85" />
</svg>`;

  writeText(`assets/${themeName}/sonic-divider.svg`, svg + '\n');
  console.log(`Generated assets/${themeName}/sonic-divider.svg`);
}

if (process.argv[1]?.endsWith('make-divider.mjs')) {
  generateDivider(process.argv[2] || 'dark');
}
