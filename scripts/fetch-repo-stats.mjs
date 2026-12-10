import { fetchWithHeaders, loadProfileConfig, writeJson } from './lib/io.mjs';

function mapRepo(raw, { collab = false } = {}) {
  return {
    fullName: raw.full_name,
    name: raw.name,
    owner: raw.owner?.login ?? raw.full_name?.split('/')[0] ?? '',
    description: raw.description || '',
    stars: raw.stargazers_count ?? 0,
    forks: raw.forks_count ?? 0,
    language: raw.language || 'Other',
    html_url: raw.html_url,
    homepage: raw.homepage || '',
    fork: Boolean(raw.fork),
    collab,
    updated_at: raw.updated_at || '',
  };
}

export async function fetchRepoStats(cfg) {
  const { username, featuredRepos = [] } = cfg;
  console.log(`Fetching GitHub profile & repositories for '${username}'...`);

  const [userRes, reposRes] = await Promise.all([
    fetchWithHeaders(`https://api.github.com/users/${username}`, { accept: 'application/vnd.github+json' }),
    fetchWithHeaders(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`, {
      accept: 'application/vnd.github+json',
    }),
  ]);

  const userJson = await userRes.json();
  const rawRepos = await reposRes.json();

  const ownedRepos = rawRepos
    .filter((r) => !r.fork || (r.stargazers_count ?? 0) >= 5)
    .map((r) => mapRepo(r, { collab: false }))
    .sort((a, b) => b.stars - a.stars || b.updated_at.localeCompare(a.updated_at));

  const ownedByFullName = new Map(rawRepos.map((r) => [r.full_name.toLowerCase(), r]));

  const featured = [];
  for (const entry of featuredRepos) {
    const key = entry.fullName.toLowerCase();
    let mapped = null;
    const localMatch = ownedByFullName.get(key);

    if (localMatch && !entry.collab) {
      mapped = mapRepo(localMatch, { collab: false });
    } else {
      try {
        const res = await fetchWithHeaders(`https://api.github.com/repos/${entry.fullName}`, {
          accept: 'application/vnd.github+json',
        });
        const upstream = await res.json();
        mapped = mapRepo(upstream, { collab: Boolean(entry.collab) });
      } catch (err) {
        console.warn(`Warning: could not fetch ${entry.fullName}: ${err.message}`);
        const [owner, name] = entry.fullName.split('/');
        mapped = {
          fullName: entry.fullName,
          name,
          owner,
          description: entry.fallbackDesc || '',
          stars: 0,
          forks: 0,
          language: 'TypeScript',
          html_url: `https://github.com/${entry.fullName}`,
          homepage: '',
          fork: false,
          collab: Boolean(entry.collab),
          updated_at: '',
        };
      }
    }

    if (!mapped.description && entry.fallbackDesc) {
      mapped.description = entry.fallbackDesc;
    }
    featured.push(mapped);
  }

  const output = {
    username,
    last_updated: new Date().toISOString(),
    user: {
      name: userJson.name || cfg.displayName,
      followers: userJson.followers ?? 0,
      following: userJson.following ?? 0,
      public_repos: userJson.public_repos ?? ownedRepos.length,
    },
    owned_repos: ownedRepos,
    featured_repos: featured,
  };

  writeJson('data/repo_stats.json', output);
  console.log(
    `Saved data/repo_stats.json — ${ownedRepos.length} owned repos, ${featured.length} featured showcase repos.`
  );
  return output;
}

if (process.argv[1]?.endsWith('fetch-repo-stats.mjs')) {
  const cfg = loadProfileConfig();
  await fetchRepoStats(cfg);
}
