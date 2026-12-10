import { fetchWithHeaders, loadProfileConfig, writeJson } from './lib/io.mjs';

const INTERESTING_TYPES = new Set([
  'PushEvent',
  'PullRequestEvent',
  'CreateEvent',
  'ReleaseEvent',
  'ForkEvent',
  'WatchEvent',
  'IssuesEvent',
]);

function formatShortDate(iso) {
  if (!iso) return '';
  return iso.slice(0, 10);
}

function summarizeEvent(ev, commitMsgMap) {
  const repo = ev.repo?.name || '';
  const shortRepo = repo.split('/')[1] || repo;
  const repoUrl = `https://github.com/${repo}`;
  const date = formatShortDate(ev.created_at);

  switch (ev.type) {
    case 'PushEvent': {
      const ref = (ev.payload?.ref || 'refs/heads/main').replace('refs/heads/', '');
      const sha = (ev.payload?.head || '').slice(0, 7);
      const inlineMsg = ev.payload?.commits?.[0]?.message?.split('\n')[0];
      const fetchedMsg = sha ? commitMsgMap.get(`${repo}@${ev.payload.head}`) : '';
      const msg = inlineMsg || fetchedMsg || `Pushed to ${ref}`;
      return {
        type: 'Push',
        repo,
        shortRepo,
        repoUrl,
        branch: ref,
        sha,
        summary: msg,
        date,
        created_at: ev.created_at,
      };
    }
    case 'PullRequestEvent': {
      const action = ev.payload?.action || 'updated';
      const num = ev.payload?.number ?? '';
      const title = ev.payload?.pull_request?.title || `PR #${num}`;
      return {
        type: 'PR',
        repo,
        shortRepo,
        repoUrl,
        branch: ev.payload?.pull_request?.head?.ref || 'pr',
        sha: `#${num}`,
        summary: `${action} PR #${num}: ${title}`,
        date,
        created_at: ev.created_at,
      };
    }
    case 'CreateEvent': {
      const refType = ev.payload?.ref_type || 'branch';
      const refName = ev.payload?.ref || shortRepo;
      return {
        type: 'Create',
        repo,
        shortRepo,
        repoUrl,
        branch: refName,
        sha: '',
        summary: `Created ${refType} ${refName}`,
        date,
        created_at: ev.created_at,
      };
    }
    case 'ReleaseEvent': {
      const tag = ev.payload?.release?.tag_name || 'release';
      return {
        type: 'Release',
        repo,
        shortRepo,
        repoUrl,
        branch: tag,
        sha: '',
        summary: `Published release ${tag}`,
        date,
        created_at: ev.created_at,
      };
    }
    case 'ForkEvent': {
      return {
        type: 'Fork',
        repo,
        shortRepo,
        repoUrl,
        branch: 'main',
        sha: '',
        summary: `Forked ${repo}`,
        date,
        created_at: ev.created_at,
      };
    }
    case 'WatchEvent': {
      return {
        type: 'Star',
        repo,
        shortRepo,
        repoUrl,
        branch: 'main',
        sha: '',
        summary: `Starred ${repo}`,
        date,
        created_at: ev.created_at,
      };
    }
    default: {
      return {
        type: ev.type.replace('Event', ''),
        repo,
        shortRepo,
        repoUrl,
        branch: 'main',
        sha: '',
        summary: `Activity on ${shortRepo}`,
        date,
        created_at: ev.created_at,
      };
    }
  }
}

export async function fetchActivity(username) {
  const url = `https://api.github.com/users/${username}/events/public?per_page=30`;
  console.log(`Fetching public events from ${url}...`);
  const res = await fetchWithHeaders(url, { accept: 'application/vnd.github+json' });
  const events = await res.json();

  const filtered = (Array.isArray(events) ? events : []).filter((e) => INTERESTING_TYPES.has(e.type));

  // Resolve commit message for up to 3 most recent PushEvents where commits[] is omitted
  const commitMsgMap = new Map();
  const pushToResolve = filtered
    .filter((e) => e.type === 'PushEvent' && !e.payload?.commits?.length && e.payload?.head)
    .slice(0, 3);

  for (const ev of pushToResolve) {
    const repo = ev.repo?.name;
    const head = ev.payload?.head;
    if (!repo || !head) continue;
    try {
      const cRes = await fetchWithHeaders(`https://api.github.com/repos/${repo}/commits/${head}`, {
        accept: 'application/vnd.github+json',
      });
      const cJson = await cRes.json();
      const firstLine = cJson?.commit?.message?.split('\n')[0]?.trim();
      if (firstLine) {
        commitMsgMap.set(`${repo}@${head}`, firstLine);
      }
    } catch {
      // Ignore transient/deleted-repo lookup errors
    }
  }

  const recent = filtered.slice(0, 8).map((ev) => summarizeEvent(ev, commitMsgMap));
  const latestPush = recent.find((item) => item.type === 'Push') || recent[0] || {
    type: 'Build',
    repo: `${username}/OurTube`,
    shortRepo: 'OurTube',
    repoUrl: `https://github.com/${username}/OurTube`,
    branch: 'main',
    sha: 'm3-v2',
    summary: 'Crafting Material 3 Expressive experiences',
    date: new Date().toISOString().slice(0, 10),
    created_at: new Date().toISOString(),
  };

  const output = {
    username,
    last_updated: new Date().toISOString(),
    latest_track: latestPush,
    recent_events: recent,
  };

  writeJson('data/activity.json', output);
  console.log(`Saved data/activity.json — ${recent.length} recent events | Latest: ${latestPush.shortRepo}`);
  return output;
}

if (process.argv[1]?.endsWith('fetch-activity.mjs')) {
  const cfg = loadProfileConfig();
  await fetchActivity(cfg.username);
}
