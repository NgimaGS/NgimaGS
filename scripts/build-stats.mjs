// Builds every live card from the GitHub GraphQL API: seasonal header, activity, mountain range,
// fox status and project cards. Run in CI: GITHUB_TOKEN=... node scripts/build-stats.mjs dist
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { W, themes, esc, svg, delay, card, titleBar, textWidth } from './theme.mjs';
import { heroScene, seasonFor } from './scene.mjs';
import { ridgeCard, foxStatusCard, projectCard } from './live-cards.mjs';
import { PROFILE, PROJECTS } from './content.mjs';

const LOGIN = process.env.PROFILE_LOGIN || 'NgimaGS';
const OUT_DIR = process.argv[2] || 'dist';
const TOKEN = process.env.GITHUB_TOKEN;
if (!TOKEN) throw new Error('GITHUB_TOKEN is required');

const PROJECT_FIELDS = 'name description url stargazerCount primaryLanguage { name color }';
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
  return { total: cal.totalContributions, weekly, current, longest, repos: repos.totalCount, stars, langs, today };
}

const fmt = (n) => n.toLocaleString('en-US');

function render(t, s, updated) {
  const x0 = 28;
  const inner = W - 2 * x0;
  const parts = [];

  // Stat tiles
  const tiles = [
    ['Contributions', fmt(s.total), 'past year'],
    ['Current streak', fmt(s.current), s.current === 1 ? 'day' : 'days'],
    ['Longest streak', fmt(s.longest), s.longest === 1 ? 'day' : 'days'],
    s.stars > 0 ? ['Stars earned', fmt(s.stars), `${fmt(s.repos)} repos`] : ['Public repos', fmt(s.repos), ''],
  ];
  const tileGap = 12;
  const tileW = (inner - tileGap * 3) / 4;
  tiles.forEach(([label, value, unit], i) => {
    const x = x0 + i * (tileW + tileGap);
    const vw = textWidth(value, 28);
    parts.push(`<g class="fade" ${delay(0.1 + i * 0.08)}>
  <rect x="${x + 0.5}" y="60.5" width="${tileW - 1}" height="79" rx="10" fill="${t.panel}" stroke="${t.border}"/>
  <text x="${x + 16}" y="84" class="mono" font-size="11" fill="${t.muted}" letter-spacing="1.1">${esc(label.toUpperCase())}</text>
  <text x="${x + 16}" y="122" class="sans" font-size="28" font-weight="700" fill="${t.text}">${esc(value)}</text>
  <text x="${x + 22 + vw}" y="122" class="sans" font-size="13" fill="${t.muted}">${esc(unit)}</text>
</g>`);
  });

  // Weekly contributions bars (single series: one hue, no legend; the label names it)
  const top = 192;
  const base = 262;
  const plotH = base - top;
  const gap = 2;
  const n = s.weekly.length;
  const barW = (inner - gap * (n - 1)) / n;
  const peak = Math.max(1, ...s.weekly);
  parts.push(`<text x="${x0}" y="172" class="sans fade" font-size="13" font-weight="600" fill="${t.text}" ${delay(0.4)}>Contributions per week</text>
<text x="${W - x0}" y="172" class="mono fade" font-size="11.5" fill="${t.muted}" text-anchor="end" ${delay(0.4)}>last 12 months · peak ${fmt(peak)}/week</text>
<line x1="${x0}" y1="${top + 0.5}" x2="${W - x0}" y2="${top + 0.5}" stroke="${t.faint}" stroke-dasharray="2 4"/>
<line x1="${x0}" y1="${base + 0.5}" x2="${W - x0}" y2="${base + 0.5}" stroke="${t.border}"/>`);
  s.weekly.forEach((v, i) => {
    const x = x0 + i * (barW + gap);
    if (v === 0) {
      parts.push(`<rect x="${x.toFixed(2)}" y="${base - 2}" width="${barW.toFixed(2)}" height="2" fill="${t.faint}"/>`);
      return;
    }
    const bh = Math.max(3, (v / peak) * plotH);
    parts.push(
      `<rect class="grow" x="${x.toFixed(2)}" y="${(base - bh).toFixed(2)}" width="${barW.toFixed(2)}" height="${bh.toFixed(2)}" rx="2" fill="${t.accent}" ${delay(0.45 + i * 0.012)}/>`,
    );
  });

  // Languages: stacked bar with a 2px surface gap between segments, legend with labels + percentages
  const ly = 298;
  parts.push(`<text x="${x0}" y="${ly}" class="sans fade" font-size="13" font-weight="600" fill="${t.text}" ${delay(0.6)}>Languages</text>
<text x="${W - x0}" y="${ly}" class="mono fade" font-size="11.5" fill="${t.muted}" text-anchor="end" ${delay(0.6)}>public repos · by code size</text>`);
  let legendEnd = ly + 40;
  if (s.langs.length === 0) {
    parts.push(`<text x="${x0}" y="${ly + 30}" class="sans" font-size="13" fill="${t.muted}">No public code yet.</text>`);
  } else {
    const barY = ly + 14;
    const segGap = 2;
    const usable = inner - segGap * (s.langs.length - 1);
    parts.push(`<defs><clipPath id="langbar"><rect x="${x0}" y="${barY}" width="${inner}" height="10" rx="5"/></clipPath></defs>`);
    let x = x0;
    const segs = s.langs.map((l, i) => {
      const w = Math.max(2, l.pct * usable);
      const seg = `<rect class="growx" x="${x.toFixed(2)}" y="${barY}" width="${w.toFixed(2)}" height="10" fill="${l.color ?? t.muted}" ${delay(0.7 + i * 0.06)}/>`;
      x += w + segGap;
      return seg;
    });
    parts.push(`<g clip-path="url(#langbar)">${segs.join('')}</g>`);

    let lx = x0;
    let lyRow = barY + 36;
    s.langs.forEach((l, i) => {
      const label = l.name;
      const pct = `${(l.pct * 100).toFixed(1)}%`;
      const w = 16 + textWidth(label, 13) + 6 + textWidth(pct, 12) + 22;
      if (lx + w > W - x0) {
        lx = x0;
        lyRow += 24;
      }
      parts.push(`<g class="fade" ${delay(0.8 + i * 0.05)}>
  <circle cx="${lx + 5}" cy="${lyRow - 4.5}" r="5" fill="${l.color ?? t.muted}"/>
  <text x="${lx + 16}" y="${lyRow}" class="sans" font-size="13" fill="${t.text}">${esc(label)} <tspan fill="${t.muted}" font-size="12">${pct}</tspan></text>
</g>`);
      lx += w;
    });
    legendEnd = lyRow + 22;
  }

  const h = legendEnd;
  const body = `${card(t, h)}
${titleBar(t, 'activity.log', `updated ${updated}`)}
${parts.join('\n')}`;
  const style = `
  .grow{transform-box:fill-box;transform-origin:bottom;animation:grow .9s cubic-bezier(.2,.7,.2,1) both}
  @keyframes grow{from{transform:scaleY(0)}}
  .growx{transform-box:fill-box;transform-origin:left;animation:growx .9s cubic-bezier(.2,.7,.2,1) both}
  @keyframes growx{from{transform:scaleX(0)}}`;
  const title =
    `GitHub activity: ${fmt(s.total)} contributions in the past year, current streak ${s.current} days, ` +
    `longest streak ${s.longest} days, ${s.repos} public repositories. Languages: ` +
    s.langs.map((l) => `${l.name} ${(l.pct * 100).toFixed(1)}%`).join(', ') +
    '.';
  return svg({ h, title, body, style });
}

const data = await fetchData();
const stats = summarize(data.user);
const projects = PROJECTS.map((_, i) => data[`p${i}`]).filter(Boolean);
const now = new Date();
const updated = now.toISOString().slice(0, 10);
const checkedAt = now.toISOString().slice(0, 16).replace('T', ' ');
const season = seasonFor(now);
mkdirSync(OUT_DIR, { recursive: true });
for (const t of Object.values(themes)) {
  const out = (name, content) => writeFileSync(join(OUT_DIR, `${name}-${t.name}.svg`), content);
  out('hero', heroScene(t, PROFILE, season));
  out('stats', render(t, stats, updated));
  out('ridge', ridgeCard(t, stats.weekly));
  out('fox-status', foxStatusCard(t, stats.today, checkedAt));
  projects.forEach((p, i) => out(`project-${i + 1}`, projectCard(t, p)));
}
console.log(`live cards written: season=${season}, ${stats.total} contributions, today=${stats.today}, ${projects.length} projects`);
