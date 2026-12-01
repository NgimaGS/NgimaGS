// Shared design tokens and SVG helpers for the profile cards.
// GitHub strips CSS/JS from READMEs, so every visual lives inside an SVG.
// External fonts can't load inside an <img> SVG, so we use system font stacks.

export const W = 840;

export const themes = {
  dark: {
    name: 'dark',
    card: '#0d1117',
    panel: '#161b22',
    border: '#30363d',
    text: '#e6edf3',
    muted: '#8b949e',
    faint: '#21262d',
    accent: '#2f81f7',
    accentText: '#58a6ff',
    ok: '#3fb950',
    code: { kw: '#ff7b72', str: '#a5d6ff', prop: '#79c0ff', name: '#d2a8ff', punc: '#e6edf3', ln: '#6e7681' },
  },
  light: {
    name: 'light',
    card: '#ffffff',
    panel: '#f6f8fa',
    border: '#d0d7de',
    text: '#1f2328',
    muted: '#59636e',
    faint: '#eaeef2',
    accent: '#0969da',
    accentText: '#0969da',
    ok: '#1a7f37',
    code: { kw: '#cf222e', str: '#0a3069', prop: '#0550ae', name: '#8250df', punc: '#1f2328', ln: '#8c959f' },
  },
};

export const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
export const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Rough rendered width of sans-serif text; errs slightly wide so nothing overflows. */
export function textWidth(str, size) {
  let units = 0;
  for (const ch of str) {
    if ('iljI.,:;|!\'`'.includes(ch)) units += 0.28;
    else if (ch === ' ') units += 0.28;
    else if ('mwMW@'.includes(ch)) units += 0.86;
    else if (ch >= 'A' && ch <= 'Z') units += 0.66;
    else units += 0.55;
  }
  return units * size;
}

const BASE_STYLE = `
  .sans{font-family:${SANS}}
  .mono{font-family:${MONO}}
  .fade{animation:fadeUp .7s cubic-bezier(.2,.7,.2,1) both}
  @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  @media (prefers-reduced-motion: reduce){*{animation:none!important}}
`;

export function svg({ w = W, h, title, body, style = '' }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title">
<title id="title">${esc(title)}</title>
<style>${BASE_STYLE}${style}</style>
${body}
</svg>
`;
}

export const delay = (s) => `style="animation-delay:${s.toFixed(2)}s"`;

/** Card outline plus a clip path so inner fills respect the rounded corners. */
export function card(t, h, w = W, r = 14) {
  return `<defs><clipPath id="card"><rect width="${w}" height="${h}" rx="${r}"/></clipPath></defs>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${r}" fill="${t.card}" stroke="${t.border}"/>`;
}

/** Editor-style title bar shared by every card. */
export function titleBar(t, label, right = '', w = W) {
  return `<g clip-path="url(#card)">
  <rect width="${w}" height="40" fill="${t.panel}"/>
  <line x1="0" y1="40.5" x2="${w}" y2="40.5" stroke="${t.border}"/>
</g>
<circle cx="22" cy="20" r="5" fill="${t.border}"/>
<circle cx="38" cy="20" r="5" fill="${t.border}"/>
<circle cx="54" cy="20" r="5" fill="${t.border}"/>
<text x="74" y="24.5" class="mono" font-size="12.5" fill="${t.muted}">${esc(label)}</text>
${right ? `<text x="${w - 22}" y="24.5" class="mono" font-size="12" fill="${t.muted}" text-anchor="end">${esc(right)}</text>` : ''}`;
}
