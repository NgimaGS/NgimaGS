// Builds the static profile cards into assets/ (one dark + one light file each).
// Run: node scripts/build-static.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { W, themes, esc, svg, delay, card, titleBar, textWidth } from './theme.mjs';
import { ICONS } from './icons.mjs';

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

const LINKS = [
  { id: 'linkedin', label: 'LinkedIn', icon: 'linkedin' },
  { id: 'email', label: 'Email', icon: 'mail' },
];

// ---------------------------------------------------------------- hero
function hero(t) {
  const h = 260;
  const cx = 700;
  const cy = 130;
  const lines = PROFILE.builds
    .map(
      (p, i) =>
        `<text x="74" y="212" class="mono cycle p${i + 1}" font-size="15" fill="${t.text}" style="animation-delay:${i * 3}s">${esc(p)}<tspan class="cursor" fill="${t.accentText}">_</tspan></text>`,
    )
    .join('\n');

  const body = `${card(t, h)}
<defs>
  <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
    <circle cx="2" cy="2" r="1.1" fill="${t.border}"/>
    <animateTransform attributeName="patternTransform" type="translate" from="0 0" to="22 22" dur="8s" repeatCount="indefinite"/>
  </pattern>
</defs>
<rect width="${W}" height="${h}" fill="url(#dots)" clip-path="url(#card)" opacity="0.55"/>

<g class="fade" ${delay(0)}>
  <rect x="48" y="38" width="196" height="28" rx="14" fill="${t.panel}" stroke="${t.border}"/>
  <circle cx="64" cy="52" r="4" fill="${t.ok}"/>
  <circle cx="64" cy="52" r="4" fill="none" stroke="${t.ok}" class="ping"/>
  <text x="76" y="56.5" class="mono" font-size="12" fill="${t.muted}">${esc(PROFILE.handle)}</text>
</g>
<text x="46" y="124" class="sans fade" font-size="46" font-weight="700" fill="${t.text}" letter-spacing="-1" ${delay(0.1)}>${esc(PROFILE.name)}</text>
<text x="48" y="160" class="sans fade" font-size="18" fill="${t.muted}" ${delay(0.25)} xml:space="preserve">${esc(PROFILE.role)}</text>
<g class="fade" ${delay(0.4)}>
  <text x="48" y="212" class="mono" font-size="15" font-weight="700" fill="${t.accentText}">&gt;</text>
  ${lines}
</g>

<g class="fade" ${delay(0.2)}>
  <circle cx="${cx}" cy="${cy}" r="100" fill="none" stroke="${t.border}" stroke-dasharray="3 6"/>
  <circle cx="${cx}" cy="${cy}" r="70" fill="none" stroke="${t.border}"/>
  <g class="spin slow"><circle cx="${cx + 100}" cy="${cy}" r="5" fill="${t.accent}"/><circle cx="${cx - 100}" cy="${cy}" r="3.5" fill="${t.muted}"/></g>
  <g class="spin fast"><circle cx="${cx}" cy="${cy - 70}" r="4.5" fill="${t.ok}"/><circle cx="${cx}" cy="${cy + 70}" r="3" fill="${t.accentText}"/></g>
  <circle cx="${cx}" cy="${cy}" r="42" fill="${t.panel}" stroke="${t.border}"/>
  <text x="${cx}" y="${cy + 10}" class="sans" font-size="28" font-weight="700" fill="${t.accentText}" text-anchor="middle" letter-spacing="1">NS</text>
</g>`;

  const style = `
  .cycle{opacity:0;animation:cycle 9s infinite both}
  @keyframes cycle{0%{opacity:0;transform:translateY(6px)}5%{opacity:1;transform:none}30%{opacity:1;transform:none}35%{opacity:0;transform:translateY(-6px)}100%{opacity:0}}
  .cursor{animation:blink 1s steps(1) infinite}
  @keyframes blink{50%{fill:transparent}}
  .ping{transform-box:fill-box;transform-origin:center;animation:ping 2s cubic-bezier(0,0,.2,1) infinite}
  @keyframes ping{0%{transform:scale(1);opacity:.9}80%,100%{transform:scale(3);opacity:0}}
  .spin{transform-box:view-box;transform-origin:${cx}px ${cy}px;animation:spin linear infinite}
  .slow{animation-duration:28s}
  .fast{animation-duration:16s;animation-direction:reverse}
  @keyframes spin{to{transform:rotate(360deg)}}
  @media (prefers-reduced-motion: reduce){.p1{opacity:1}.p2,.p3{display:none}}
  `;
  return svg({ h, title: `${PROFILE.name}. ${PROFILE.role}. I build ${PROFILE.builds.join(', ')}.`, body, style });
}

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

// ---------------------------------------------------------------- footer
function footer(t) {
  const h = 64;
  const body = `<line x1="0" y1="0.5" x2="${W}" y2="0.5" stroke="${t.border}"/>
<text x="${W / 2}" y="34" class="sans" font-size="14" fill="${t.muted}" text-anchor="middle">Thanks for stopping by. My pinned repositories are just below.</text>
<path d="M${W / 2 - 6} 46l6 6 6-6" fill="none" stroke="${t.accentText}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="bob"/>`;
  const style = `.bob{animation:bob 1.8s ease-in-out infinite}@keyframes bob{0%,100%{transform:none}50%{transform:translateY(4px)}}`;
  return svg({ h, title: 'Thanks for stopping by. My pinned repositories are just below.', body, style });
}

// ---------------------------------------------------------------- write
for (const t of Object.values(themes)) {
  const files = {
    hero: hero(t),
    about: about(t),
    stack: stack(t),
    footer: footer(t),
    ...Object.fromEntries(LINKS.map((l) => [`btn-${l.id}`, button(t, l)])),
  };
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(new URL(`${name}-${t.name}.svg`, OUT), content);
  }
}
console.log('assets written');
