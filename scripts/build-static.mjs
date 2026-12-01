// Builds the static profile cards into assets/ (one dark + one light file each).
// Run: node scripts/build-static.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { W, themes, esc, svg, textWidth } from './theme.mjs';
import { ICONS } from './icons.mjs';
import { campFooter } from './scene.mjs';
import { MASCOTS } from './mascots.mjs';

const OUT = new URL('../assets/', import.meta.url);
mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------- content

const LINKS = [
  { id: 'linkedin', label: 'LinkedIn', icon: 'linkedin' },
  { id: 'email', label: 'Email', icon: 'mail' },
];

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
    footer: campFooter(t),
    ...Object.fromEntries(LINKS.map((l) => [`btn-${l.id}`, button(t, l)])),
  };
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(new URL(`${name}-${t.name}.svg`, OUT), content);
  }
}
// Mascot cards are self-contained night scenes, so one file serves both themes.
for (const [name, build] of Object.entries(MASCOTS)) writeFileSync(new URL(`mascot-${name}.svg`, OUT), build());
console.log('assets written');
