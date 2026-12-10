import { fetchWithHeaders, loadProfileConfig, writeJson } from './lib/io.mjs';

function parseAttr(tag, attr) {
  const re = new RegExp(`${attr}="([^"]*)"`, 'i');
  const match = tag.match(re);
  return match ? match[1] : null;
}

function parseTooltipCount(text, level) {
  if (!text) {
    const fallbackCounts = [0, 1, 3, 6, 10];
    return fallbackCounts[level] ?? 0;
  }
  if (text.startsWith('No contributions')) return 0;
  const match = text.match(/^([\d,]+)\s+contribution/i);
  if (match) return Number.parseInt(match[1].replace(/,/g, ''), 10);
  return level > 0 ? 1 : 0;
}

export async function fetchContributions(username) {
  const url = `https://github.com/users/${username}/contributions`;
  console.log(`Fetching contributions from ${url}...`);
  const res = await fetchWithHeaders(url, { accept: 'text/html' });
  const html = await res.text();

  const tooltips = new Map();
  for (const match of html.matchAll(/<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/gi)) {
    const targetId = parseAttr(match[1], 'for');
    if (targetId) {
      tooltips.set(targetId, match[2].replace(/<[^>]+>/g, '').trim());
    }
  }

  let dayTags = [...html.matchAll(/<td\b[^>]*ContributionCalendar-day[^>]*>/gi)].map((m) => m[0]);
  if (dayTags.length === 0) {
    dayTags = [...html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/gi)].map((m) => m[0]);
  }
  if (dayTags.length === 0) {
    throw new Error('Could not find contribution day cells in GitHub HTML.');
  }

  const days = [];
  for (const tag of dayTags) {
    const date = parseAttr(tag, 'data-date');
    if (!date) continue;
    const levelRaw = Number.parseInt(parseAttr(tag, 'data-level') ?? '0', 10);
    const level = Number.isNaN(levelRaw) ? 0 : Math.max(0, Math.min(4, levelRaw));
    const id = parseAttr(tag, 'id');
    const count = parseTooltipCount(id ? tooltips.get(id) : '', level);
    days.push({ date, count, level });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));

  let total = 0;
  let running = 0;
  let longest = 0;
  const streaks = [];
  let bestDay = { date: '', count: 0 };

  for (const day of days) {
    total += day.count;
    running = day.count > 0 ? running + 1 : 0;
    streaks.push(running);
    if (running > longest) longest = running;
    if (day.count > bestDay.count) {
      bestDay = { date: day.date, count: day.count };
    }
  }

  let currentStreak = 0;
  if (days.length >= 2) {
    if (days[days.length - 1].count > 0) {
      currentStreak = streaks[streaks.length - 1];
    } else if (days[days.length - 2].count > 0) {
      currentStreak = streaks[streaks.length - 2];
    }
  } else if (days.length === 1) {
    currentStreak = days[0].count > 0 ? 1 : 0;
  }

  const output = {
    username,
    last_updated: new Date().toISOString(),
    total_contributions: total,
    current_streak: currentStreak,
    longest_streak: longest,
    best_day: bestDay,
    contributions: days,
  };

  writeJson('data/contributions.json', output);
  console.log(
    `Saved data/contributions.json — Total: ${total} | Current Streak: ${currentStreak}d | Longest Streak: ${longest}d`
  );
  return output;
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('fetch-contributions.mjs')) {
  const cfg = loadProfileConfig();
  await fetchContributions(cfg.username);
}
