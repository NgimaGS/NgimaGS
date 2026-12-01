// Builds every live card from the GitHub GraphQL API: seasonal header, activity, mountain range,
// fox status and project cards. Run in CI: GITHUB_TOKEN=... node scripts/build-stats.mjs dist
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { themes } from './theme.mjs';
import { heroScene, seasonFor } from './scene.mjs';
import { ridgeCard } from './live-cards.mjs';
import { profileCard, activityHeader, activityRow } from './profile-cards.mjs';
import { PROFILE, PROJECTS } from './content.mjs';

const LOGIN = process.env.PROFILE_LOGIN || 'NgimaGS';
const OUT_DIR = process.argv[2] || 'dist';
const TOKEN = process.env.GITHUB_TOKEN;
if (!TOKEN) throw new Error('GITHUB_TOKEN is required');

const PROJECT_FIELDS = 'name description url stargazerCount pushedAt primaryLanguage { name color }';
const QUERY = `query($login: String!) {
  ${PROJECTS.map((name, i) => `p${i}: repository(owner: $login, name: ${JSON.stringify(name)}) { ${PROJECT_FIELDS} }`).join('\n  ')}
  user(login: $login) {
    repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, first: 100) {
      totalCount
      nodes {
        stargazerCount
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } }
      }
    }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { contributionCount date } }
      }
    }
  }
}`;

async function fetchData() {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-cards' },
    body: JSON.stringify({ query: QUERY, variables: { login: LOGIN } }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GraphQL error: ${res.status} ${JSON.stringify(json.errors ?? '')}`);
  return json.data;
}

function summarize(user) {
  const cal = user.contributionsCollection.contributionCalendar;
  const days = cal.weeks.flatMap((w) => w.contributionDays);
  const weekly = cal.weeks.map((w) => w.contributionDays.reduce((s, d) => s + d.contributionCount, 0));

  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.contributionCount > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // Today with no contributions yet doesn't break the streak.
  let i = days.length - 1;
  if (i >= 0 && days[i].contributionCount === 0) i -= 1;
  let current = 0;
  while (i >= 0 && days[i].contributionCount > 0) {
    current += 1;
    i -= 1;
  }

  const repos = user.repositories;
  const stars = repos.nodes.reduce((s, r) => s + r.stargazerCount, 0);
  const langMap = new Map();
  for (const r of repos.nodes) {
    for (const e of r.languages.edges) {
      const prev = langMap.get(e.node.name) ?? { size: 0, color: e.node.color };
      langMap.set(e.node.name, { size: prev.size + e.size, color: prev.color ?? '#8b949e' });
    }
  }
  const total = [...langMap.values()].reduce((s, l) => s + l.size, 0);
  const sorted = [...langMap.entries()].sort((a, b) => b[1].size - a[1].size);
  const langs = sorted.slice(0, 5).map(([name, l]) => ({ name, color: l.color, pct: l.size / total }));
  const rest = sorted.slice(5).reduce((s, [, l]) => s + l.size, 0);
  if (rest > 0) langs.push({ name: 'Other', color: null, pct: rest / total });

  const today = days.length ? days[days.length - 1].contributionCount : 0;
  const lastActive = days.map((d) => d.contributionCount > 0).lastIndexOf(true);
  const daysSinceActive = lastActive < 0 ? null : days.length - 1 - lastActive;
  const twoWeeks = days.slice(-14).reduce((sum, d) => sum + d.contributionCount, 0);
  const peak = Math.max(0, ...weekly);
  return { total: cal.totalContributions, weekly, current, longest, repos: repos.totalCount, stars, langs, today, daysSinceActive, twoWeeks, peak };
}

const data = await fetchData();
const stats = summarize(data.user);
const projects = PROJECTS.map((_, i) => data[`p${i}`]).filter(Boolean);
const now = new Date();
const season = seasonFor(now);
mkdirSync(OUT_DIR, { recursive: true });
for (const t of Object.values(themes)) {
  const out = (name, content) => writeFileSync(join(OUT_DIR, `${name}-${t.name}.svg`), content);
  out('hero', heroScene(t, PROFILE, season));
  out('profile', profileCard(t, stats));
  out('activity-header', activityHeader(t, stats.twoWeeks));
  projects.forEach((p, i) => out(`activity-${i + 1}`, activityRow(t, p, i)));
  out('ridge', ridgeCard(t, stats.weekly));
}
console.log(`live cards written: season=${season}, ${stats.total} contributions, today=${stats.today}, ${projects.length} projects`);
