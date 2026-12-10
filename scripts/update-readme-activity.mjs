import fs from 'node:fs';
import { readJson, resolveRoot, writeText } from './lib/io.mjs';

const START_MARKER = '<!--START_SECTION:activity-->';
const END_MARKER = '<!--END_SECTION:activity-->';

function escapeMd(text) {
  return String(text ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ')
    .trim();
}

export function updateReadmeActivity() {
  const readmePath = resolveRoot('README.md');
  if (!fs.existsSync(readmePath)) {
    throw new Error('README.md not found.');
  }

  const content = fs.readFileSync(readmePath, 'utf8');
  const startIdx = content.indexOf(START_MARKER);
  const endIdx = content.indexOf(END_MARKER);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
    console.log('Activity markers not found in README.md; skipping activity injection.');
    return;
  }

  const activity = readJson('data/activity.json', { recent_events: [] });
  const events = activity.recent_events || [];

  const lines = [
    START_MARKER,
    '',
    '| Date | Action | Repository | Summary |',
    '| :--- | :---: | :--- | :--- |',
  ];

  if (events.length === 0) {
    lines.push('| — | `Idle` | — | No recent public events cached yet |');
  } else {
    for (const ev of events) {
      const summary = escapeMd(ev.summary).slice(0, 72);
      const refTag = ev.sha ? ` (\`${ev.sha}\`)` : '';
      lines.push(
        `| \`${ev.date}\` | \`${ev.type}\` | **[${ev.repo}](${ev.repoUrl})** | ${summary}${refTag} |`
      );
    }
  }

  lines.push('', END_MARKER);

  const updated =
    content.slice(0, startIdx) + lines.join('\n') + content.slice(endIdx + END_MARKER.length);

  writeText('README.md', updated);
  console.log(`Updated README.md activity feed (${events.length} rows).`);
}

if (process.argv[1]?.endsWith('update-readme-activity.mjs')) {
  updateReadmeActivity();
}
