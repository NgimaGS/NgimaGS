// Builds the static profile cards into assets/ (one dark + one light file each).
// Run: node scripts/build-static.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { W, themes, esc, svg, delay, card, titleBar, textWidth } from './theme.mjs';
import { ICONS } from './icons.mjs';
import { heroScene, chapter, campFooter } from './scene.mjs';

const OUT = new URL('../assets/', import.meta.url);
mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------- content
const PROFILE = {
  name: 'Ngima Sherpa',
  handle: 'github.com/NgimaGS',
  role: 'Software Engineer  ·  Cloud  ·  Data & AI',
  builds: ['scalable cloud infrastructure', 'full-stack & mobile apps', 'machine learning models'],
};

const ABOUT = [
  [['kw', 'const'], ['name', ' ngima'], ['punc', ' = {']],
  [['punc', '  '], ['prop', 'role'], ['punc', ': '], ['str', '"Software Engineer"'], ['punc', ',']],
  [['punc', '  '], ['prop', 'focus'], ['punc', ': ['], ['str', '"Cloud infrastructure"'], ['punc', ', '], ['str', '"Full-stack apps"'], ['punc', ', '], ['str', '"Machine learning"'], ['punc', '],']],
  [['punc', '  '], ['prop', 'stack'], ['punc', ': ['], ['str', '"TypeScript"'], ['punc', ', '], ['str', '"Python"'], ['punc', ', '], ['str', '"React Native"'], ['punc', ', '], ['str', '"AWS"'], ['punc', '],']],
  [['punc', '  '], ['prop', 'loves'], ['punc', ': '], ['str', '"turning data into products"'], ['punc', ',']],
  [['punc', '};']],
];

// Brand colors; `d` overrides for brands that are near-black on a dark card.
const STACK = [
  ['Languages', [['Python', '#3776AB', '#4B8BBE'], ['TypeScript', '#3178C6'], ['JavaScript', '#F7DF1E'], ['HTML', '#E34F26'], ['CSS', '#663399', '#A77BDB']]],
  ['Frontend & mobile', [['React', '#087EA4', '#61DAFB'], ['React Native', '#087EA4', '#61DAFB'], ['Expo', '#1f2328', '#e6edf3']]],
  ['Backend & data', [['Node.js', '#5FA04E'], ['Express', '#1f2328', '#e6edf3'], ['PostgreSQL', '#4169E1', '#6b8cf0'], ['Prisma', '#2D3748', '#a0aec0']]],
  ['Cloud & DevOps', [['AWS', '#FF9900'], ['Google Cloud', '#4285F4'], ['Azure', '#0078D4', '#3a96dd'], ['Docker', '#2496ED'], ['Terraform', '#844FBA', '#a77bdb'], ['GitHub Actions', '#2088FF']]],
  ['Data & AI', [['Pandas', '#150458', '#e70488'], ['Data analysis', '#0969da', '#58a6ff'], ['ML model training', '#8250df', '#d2a8ff']]],
];

const CHAPTERS = [
  { n: 1, kicker: 'Trailhead', title: 'Who I am', icon: 'signpost' },
  { n: 2, kicker: 'The gear', title: 'What I build with', icon: 'pack' },
  { n: 3, kicker: 'Summit log', title: 'Recent activity', icon: 'summit' },
];

const LINKS = [
  { id: 'linkedin', label: 'LinkedIn', icon: 'linkedin' },
  { id: 'email', label: 'Email', icon: 'mail' },
];

// ---------------------------------------------------------------- about
function about(t) {
  const top = 74;
  const lh = 27;
  const h = top + (ABOUT.length - 1) * lh + 34;
  const rows = ABOUT.map((tokens, i) => {
    const y = top + i * lh;
    const spans = tokens.map(([k, s]) => `<tspan fill="${t.code[k]}">${esc(s)}</tspan>`).join('');
    const cursor = i === ABOUT.length - 1 ? `<tspan class="cursor" fill="${t.accentText}">▍</tspan>` : '';
    return `<g class="fade" ${delay(0.15 + i * 0.12)}>
  <text x="40" y="${y}" class="mono" font-size="13" fill="${t.code.ln}" text-anchor="end">${i + 1}</text>
  <text x="62" y="${y}" class="mono" font-size="14" xml:space="preserve">${spans}${cursor}</text>
</g>`;
  }).join('\n');

  const body = `${card(t, h)}
${titleBar(t, 'about.ts', 'TypeScript')}
<line x1="52.5" y1="41" x2="52.5" y2="${h - 1}" stroke="${t.faint}"/>
${rows}`;
  const style = `.cursor{animation:blink 1s steps(1) infinite}@keyframes blink{50%{fill:transparent}}`;
  const title =
    'About me: Software Engineer focused on cloud infrastructure, full-stack apps and machine learning. ' +
    'Stack: TypeScript, Python, React Native, AWS. ' +
    'Loves turning data into products.';
  return svg({ h, title, body, style });
}

// ---------------------------------------------------------------- stack
function stack(t) {
  const left = 196;
  const right = W - 28;
  const chipH = 30;
  const gap = 8;
  let y = 64;
  let n = 0;
  const parts = [];

  for (const [group, items] of STACK) {
    parts.push(
      `<text x="28" y="${y + 19.5}" class="mono fade" font-size="11" fill="${t.muted}" letter-spacing="1.2" ${delay(0.1 + n * 0.03)}>${esc(group.toUpperCase())}</text>`,
    );
    let x = left;
    for (const [label, light, dark] of items) {
      const color = t.name === 'dark' ? dark ?? light : light;
      const w = Math.round(textWidth(label, 13) + 40);
      if (x + w > right) {
        x = left;
        y += chipH + gap;
      }
      parts.push(`<g class="fade" ${delay(0.15 + n * 0.035)}>
  <rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${chipH - 1}" rx="${chipH / 2}" fill="${t.panel}" stroke="${t.border}"/>
  <circle cx="${x + 16}" cy="${y + chipH / 2}" r="4.5" fill="${color}"/>
  <text x="${x + 28}" y="${y + 19.5}" class="sans" font-size="13" font-weight="500" fill="${t.text}">${esc(label)}</text>
</g>`);
      x += w + gap;
      n += 1;
    }
    y += chipH + 18;
  }
  const h = y + 8;
  const body = `${card(t, h)}
${titleBar(t, 'stack.json', `${n} tools`)}
${parts.join('\n')}`;
  const title = 'Tech stack. ' + STACK.map(([g, items]) => `${g}: ${items.map((i) => i[0]).join(', ')}`).join('. ') + '.';
  return svg({ h, title, body });
}

// ---------------------------------------------------------------- buttons
function mailIcon(color) {
  return `<g fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></g>`;
}

function button(t, { label, icon }) {
  const h = 40;
  const w = Math.round(textWidth(label, 14) + 78);
  const glyph = icon === 'mail' ? mailIcon(t.text) : `<path d="${ICONS[icon]}" fill="${t.text}"/>`;
  const body = `<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="10" fill="${t.panel}" stroke="${t.border}"/>
<g transform="translate(16 12) scale(0.6667)">${glyph}</g>
<text x="42" y="25" class="sans" font-size="14" font-weight="600" fill="${t.text}">${esc(label)}</text>
<path d="M${w - 22} 16l4 4-4 4" fill="none" stroke="${t.muted}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" class="nudge"/>`;
  const style = `.nudge{animation:nudge 2.4s ease-in-out infinite}@keyframes nudge{0%,60%,100%{transform:none}30%{transform:translateX(3px)}}`;
  return svg({ w, h, title: label, body, style });
}

// ---------------------------------------------------------------- write
for (const t of Object.values(themes)) {
  const files = {
    hero: heroScene(t, PROFILE),
    about: about(t),
    stack: stack(t),
    footer: campFooter(t),
    ...Object.fromEntries(CHAPTERS.map((ch) => [`chapter-${ch.n}`, chapter(t, ch)])),
    ...Object.fromEntries(LINKS.map((l) => [`btn-${l.id}`, button(t, l)])),
  };
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(new URL(`${name}-${t.name}.svg`, OUT), content);
  }
}
console.log('assets written');
