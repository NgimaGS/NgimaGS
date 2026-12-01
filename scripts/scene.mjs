// Illustrated, animated landscape pieces: the hero scene, chapter dividers and the camp footer.
// Flat color layers only (no gradients). Light theme = day, dark theme = night.
import { W, esc, svg, delay, textWidth } from './theme.mjs';

export const SCENE = {
  light: {
    sky: '#d7e6f5', far: '#a9c1de', snow: '#ffffff', mid: '#7f9cc1', near: '#57759c', trees: '#3d5b80',
    fg: '#2b4568', mist: '#ffffff', mistOpacity: 0.3, cloud: '#ffffff', trail: '#ffffff', hiker: '#13243b',
    text: '#10233a', sub: '#3b5373', accent: '#0969da', pill: '#ffffff', pillStroke: '#b8cbe2', sun: '#fff3c4',
    halo: '#ffe8a3', bird: '#2b4568', tent: '#e07b39', fire: ['#ffb02e', '#ff7a1a', '#ffd86b'], log: '#6b4a2f', glow: '#ffb02e', glowOpacity: 0.12,
  },
  dark: {
    sky: '#0b1424', far: '#22324f', snow: '#8193b2', mid: '#18263e', near: '#111c2f', trees: '#0c1526',
    fg: '#0b111c', mist: '#9fb3d1', mistOpacity: 0.07, cloud: '#1b2840', trail: '#8193b2', hiker: '#e6edf3',
    text: '#e6edf3', sub: '#9fb0c8', accent: '#58a6ff', pill: '#0d1117', pillStroke: '#30363d', moon: '#e8edf5',
    star: '#ffffff', firefly: '#f6d365', tent: '#b85d2b', fire: ['#ffb02e', '#ff7a1a', '#ffd86b'], log: '#5a3d26', glow: '#ff9a2e', glowOpacity: 0.22,
  },
};

// Small deterministic PRNG so every build produces identical art.
function rng(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

const f1 = (n) => n.toFixed(1);

function ridge(fn, bottom, step = 8) {
  let d = `M0 ${bottom} L0 ${f1(fn(0))}`;
  for (let x = step; x <= W; x += step) d += ` L${x} ${f1(fn(x))}`;
  return `${d} L${W} ${bottom} Z`;
}

function pines(r, fn, color, { from = 0, to = W, gap = [8, 15], h = [10, 22] } = {}) {
  let out = '';
  for (let x = from; x < to; x += gap[0] + r() * (gap[1] - gap[0])) {
    const hh = h[0] + r() * (h[1] - h[0]);
    const y = fn(x) + 3;
    const w = hh * 0.36;
    out += `<path d="M${f1(x)} ${f1(y - hh)} L${f1(x + w)} ${f1(y)} L${f1(x - w)} ${f1(y)}Z"/>`;
  }
  return `<g fill="${color}">${out}</g>`;
}

function cloud(fill) {
  return `<g fill="${fill}"><rect x="0" y="10" width="74" height="14" rx="7"/><circle cx="22" cy="12" r="10"/><circle cx="41" cy="8" r="13"/><circle cx="58" cy="13" r="9"/></g>`;
}

function clouds(c, list) {
  const styles = [];
  const shapes = list.map(([x0, y, dur, scale, opacity], i) => {
    styles.push(`.dc${i}{animation:dc${i} ${dur}s linear infinite;animation-delay:-${(dur * ((i * 0.37) % 1)).toFixed(1)}s}
@keyframes dc${i}{from{transform:translateX(${-x0 - 120}px)}to{transform:translateX(${W - x0 + 20}px)}}`);
    return `<g transform="translate(${x0} ${y}) scale(${scale})" opacity="${opacity}"><g class="dc${i}">${cloud(c.cloud)}</g></g>`;
  });
  return { svg: shapes.join('\n'), style: styles.join('\n') };
}

function stars(r, c, n, maxY) {
  let out = '';
  for (let i = 0; i < n; i += 1) {
    const x = r() * W;
    const y = 6 + r() * maxY;
    const rad = 0.5 + r() * 1.1;
    const dur = (2 + r() * 4).toFixed(1);
    const d = (r() * 5).toFixed(1);
    out += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${rad.toFixed(2)}" fill="${c.star}" class="tw" style="animation-duration:${dur}s;animation-delay:-${d}s"/>`;
  }
  return out;
}

const SKY_STYLE = `
  .tw{animation:tw 3s ease-in-out infinite}
  @keyframes tw{0%,100%{opacity:.95}50%{opacity:.2}}
  .mist{animation:mist 18s ease-in-out infinite alternate}
  @keyframes mist{from{transform:translateX(-30px)}to{transform:translateX(30px)}}
  .halo{transform-box:fill-box;transform-origin:center;animation:halo 5s ease-in-out infinite}
  @keyframes halo{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
  .shoot{opacity:0;animation:shoot 11s ease-out infinite;animation-delay:3s}
  @keyframes shoot{0%{opacity:0;transform:translate(0,0)}2%{opacity:1}9%{opacity:0;transform:translate(230px,84px)}100%{opacity:0;transform:translate(230px,84px)}}
  .fly{animation:fly 4s ease-in-out infinite}
  @keyframes fly{0%,100%{opacity:.15;transform:translate(0,0)}50%{opacity:1;transform:translate(6px,-6px)}}
`;

export function hikerFigure(c, night) {
  const leg = (from, to) =>
    `<line x1="0" y1="-4" x2="0" y2="0" stroke="${c.hiker}" stroke-width="1.6" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="${from} 0 -4;${to} 0 -4;${from} 0 -4" dur="0.7s" repeatCount="indefinite"/></line>`;
  const lamp = night
    ? `<path d="M2 -12.4 L16 -16 L16 -9 Z" fill="${c.firefly}" opacity="0.28"/><circle cx="1.8" cy="-12.4" r="0.9" fill="${c.firefly}"/>`
    : '';
  return `${lamp}
<rect x="-3.8" y="-10" width="2.8" height="5" rx="1" fill="${c.accent}"/>
<line x1="0" y1="-9.6" x2="0" y2="-4" stroke="${c.hiker}" stroke-width="1.8" stroke-linecap="round"/>
<circle cx="0" cy="-12" r="2.1" fill="${c.hiker}"/>
<line x1="1.2" y1="-7.5" x2="3.6" y2="0" stroke="${c.sub}" stroke-width="1" stroke-linecap="round"/>
${leg(-22, 22)}
${leg(22, -22)}`;
}

// Original companion: a small fox. Feet at (0,0), facing right, ~15px tall.
const FOX = { fur: '#f08c3c', cream: '#fff4e6', dark: '#2b1d14' };

export function fox() {
  const leg = (x, phase) =>
    `<line x1="${x}" y1="-2.5" x2="${x}" y2="0" stroke="${FOX.dark}" stroke-width="1.3" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="0 0;0 ${phase};0 0" dur="0.36s" repeatCount="indefinite"/></line>`;
  return `<g>
  <animateTransform attributeName="transform" type="translate" values="0 0;0 -1.2;0 0" dur="0.36s" repeatCount="indefinite"/>
  <path d="M-5 -5 C-11 -6 -13 -12 -9 -15 C-9.5 -11 -7 -8.5 -3.5 -7.5 Z" fill="${FOX.fur}"/>
  <circle cx="-9.4" cy="-13.8" r="1.9" fill="${FOX.cream}"/>
  ${leg(-3.5, -1)}${leg(-0.5, 1)}${leg(2.5, -1)}
  <ellipse cx="-0.5" cy="-4.8" rx="5.6" ry="3.4" fill="${FOX.fur}"/>
  <ellipse cx="2.4" cy="-4.2" rx="2.4" ry="2" fill="${FOX.cream}"/>
  <path d="M3.4 -10.4 L3.8 -15 L6.2 -11.2 Z M6.6 -11.2 L9 -14.8 L9 -10.2 Z" fill="${FOX.fur}"/>
  <circle cx="5.6" cy="-8.4" r="3.4" fill="${FOX.fur}"/>
  <path d="M7.6 -8.8 L11.4 -7.4 L7.6 -5.8 Z" fill="${FOX.cream}"/>
  <circle cx="11.3" cy="-7.4" r="0.8" fill="${FOX.dark}"/>
  <circle cx="6.6" cy="-9.2" r="0.75" fill="${FOX.dark}"/>
</g>`;
}

// Original snow owl, seen from the front while gliding. Centered at (0,0), ~44px wingspan.
function owl(night) {
  const white = '#f7f9fc';
  const line = night ? 'none' : '#9fb3cc';
  const speck = '#8d9bb0';
  const up = (s) => `M${4 * s} -2 C${10 * s} -14 ${18 * s} -14 ${22 * s} -10 C${15 * s} -6 ${9 * s} -2 ${4 * s} 3 Z`;
  const down = (s) => `M${4 * s} -2 C${12 * s} -2 ${18 * s} 4 ${21 * s} 10 C${14 * s} 6 ${9 * s} 4 ${4 * s} 3 Z`;
  const wing = (s) => `<path d="${up(s)}" fill="${white}" stroke="${line}" stroke-width="0.6"><animate attributeName="d" values="${up(s)};${down(s)};${up(s)}" dur="0.9s" repeatCount="indefinite"/></path>`;
  return `${wing(-1)}${wing(1)}
<ellipse cx="0" cy="0" rx="6" ry="7.5" fill="${white}" stroke="${line}" stroke-width="0.6"/>
<circle cx="0" cy="-7" r="5.2" fill="${white}" stroke="${line}" stroke-width="0.6"/>
<g fill="${speck}"><circle cx="-2.5" cy="1" r="0.6"/><circle cx="1.8" cy="2.6" r="0.6"/><circle cx="-0.6" cy="4.4" r="0.6"/><circle cx="2.6" cy="-0.6" r="0.5"/></g>
<g fill="#f2b632"><circle cx="-2.1" cy="-7.6" r="1.7"/><circle cx="2.1" cy="-7.6" r="1.7"/></g>
<g fill="#1b1f24"><circle cx="-2.1" cy="-7.6" r="0.85"><animate attributeName="r" values="0.85;0.85;0.1;0.85" keyTimes="0;0.9;0.95;1" dur="4s" repeatCount="indefinite"/></circle><circle cx="2.1" cy="-7.6" r="0.85"><animate attributeName="r" values="0.85;0.85;0.1;0.85" keyTimes="0;0.9;0.95;1" dur="4s" repeatCount="indefinite"/></circle></g>
<path d="M-0.9 -5.6 L0.9 -5.6 L0 -3.8 Z" fill="#59636e"/>
<path d="M-2.5 7 l-1 2 M-1 7.2 l0 2 M1 7.2 l0 2 M2.5 7 l1 2" stroke="#59636e" stroke-width="0.7" stroke-linecap="round"/>`;
}

// Original mountain goat, facing right. Feet at (0,0), ~16px tall.
function goat(night) {
  const coat = night ? '#dfe6ef' : '#f7f9fc';
  const shade = night ? '#b8c4d4' : '#d5dde7';
  const dark = '#2b2f36';
  const leg = (x) => `<line x1="${x}" y1="-4" x2="${x}" y2="-0.8" stroke="${coat}" stroke-width="1.5" stroke-linecap="round"/><rect x="${x - 0.8}" y="-1" width="1.6" height="1" fill="${dark}"/>`;
  return `${leg(-4.5)}${leg(-2.5)}${leg(2)}${leg(4)}
<rect x="-6.5" y="-9.5" width="12.5" height="6.5" rx="3.2" fill="${coat}"/>
<path d="M-6.5 -6 Q-7.8 -7.6 -6.6 -8.8" fill="none" stroke="${coat}" stroke-width="1.4" stroke-linecap="round"/>
<path d="M-4 -3.2 L-3 -1.8 L-2 -3.2 Z M1 -3.2 L2 -1.8 L3 -3.2 Z" fill="${shade}"/>
<g>
  <animateTransform attributeName="transform" type="rotate" values="0 4 -8;0 4 -8;22 4 -8;0 4 -8;0 4 -8" keyTimes="0;0.55;0.62;0.7;1" dur="4s" repeatCount="indefinite"/>
  <path d="M3.5 -8 L5.6 -12 L7.6 -10.4 L5.6 -7 Z" fill="${coat}"/>
  <ellipse cx="7.4" cy="-12" rx="2.8" ry="2" fill="${coat}"/>
  <path d="M8.2 -10.4 L9.2 -7.8 L7.4 -9.8 Z" fill="${coat}"/>
  <path d="M6 -13.4 Q5.6 -16.4 3.8 -17" fill="none" stroke="${dark}" stroke-width="1" stroke-linecap="round"/>
  <path d="M5 -13 L3.6 -14.6 L5.6 -13.8 Z" fill="${shade}"/>
  <circle cx="7.8" cy="-12.6" r="0.55" fill="${dark}"/>
  <circle cx="10" cy="-11.6" r="0.45" fill="${dark}"/>
</g>`;
}

export function sleepingFox(x, y, c) {
  return `<g transform="translate(${x} ${y})">
  <ellipse cx="0" cy="-4" rx="8" ry="4.4" fill="${FOX.fur}"><animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1.03 1.08;1 1" dur="3s" repeatCount="indefinite"/></ellipse>
  <path d="M-7 -2 C-12 -5 -10 -10 -5 -9 C-8 -7 -6 -3 0 -1 Z" fill="${FOX.fur}"/>
  <circle cx="-6.6" cy="-8.6" r="1.8" fill="${FOX.cream}"/>
  <circle cx="5.6" cy="-6" r="3.3" fill="${FOX.fur}"/>
  <path d="M4 -8.6 L4.6 -12.4 L6.8 -9.2 Z M7 -9 L9.4 -11.8 L9 -7.6 Z" fill="${FOX.fur}"/>
  <path d="M5 -6.4 q1 .8 2 0" fill="none" stroke="${FOX.dark}" stroke-width="0.8" stroke-linecap="round"/>
  ${[0, 1.2, 2.4].map((d, i) => `<text x="${10 + i * 4}" y="${-12 - i * 5}" class="sans zz" font-size="${7 + i * 2}" font-weight="700" fill="${c.sub}" style="animation-delay:${d}s">z</text>`).join('')}
</g>`;
}

// ------------------------------------------------------------------ hero
// Seasonal palette overrides for the forested layers, plus what falls from the sky.
const SEASONS = {
  winter: { particle: 'snow', light: {}, dark: {} },
  spring: { particle: 'petal', light: { near: '#86a97d', trees: '#55835a', fg: '#3d6849' }, dark: { near: '#132820', trees: '#0c1d16', fg: '#09140f' } },
  summer: { particle: null, light: { near: '#62a05e', trees: '#3f7d47', fg: '#2e5f39' }, dark: { near: '#10261b', trees: '#0a1b12', fg: '#08130d' } },
  fall: { particle: 'leaf', light: { near: '#c08350', trees: '#a15f31', fg: '#6f4327' }, dark: { near: '#2b1e15', trees: '#1f150e', fg: '#150e09' } },
};

/** Northern-hemisphere meteorological seasons. */
export function seasonFor(date) {
  const m = date.getUTCMonth();
  if (m === 11 || m < 2) return 'winter';
  if (m < 5) return 'spring';
  if (m < 8) return 'summer';
  return 'fall';
}

function particles(kind, r) {
  if (!kind) return { svg: '', style: '' };
  const leafColors = ['#e07b39', '#c94f2a', '#f2b632'];
  const n = kind === 'snow' ? 60 : 24;
  let out = '';
  for (let i = 0; i < n; i += 1) {
    const x = r() * W;
    const dur = (kind === 'snow' ? 8 : 11) + r() * 7;
    const sway = 2.5 + r() * 3;
    let shape;
    if (kind === 'snow') shape = `<circle r="${(0.8 + r() * 1.6).toFixed(2)}" fill="#ffffff" opacity="0.9"/>`;
    else if (kind === 'petal') shape = `<ellipse rx="2.8" ry="1.5" fill="#f4a7c3"/>`;
    else shape = `<path d="M0 -3.4 C3.2 -2.2 3.2 2.2 0 3.4 C-3.2 2.2 -3.2 -2.2 0 -3.4 Z" fill="${leafColors[i % 3]}"/>`;
    out += `<g transform="translate(${f1(x)} 0)"><g class="sway" style="animation-duration:${sway.toFixed(1)}s;animation-delay:-${(r() * sway).toFixed(1)}s"><g class="drop" style="animation-duration:${dur.toFixed(1)}s;animation-delay:-${(r() * dur).toFixed(1)}s">${shape}</g></g></g>`;
  }
  const spin = kind === 'snow' ? '' : ' rotate(540deg)';
  const style = `
  .sway{animation:sway 3s ease-in-out infinite alternate}
  @keyframes sway{from{transform:translateX(-9px)}to{transform:translateX(9px)}}
  .drop{animation:drop 10s linear infinite}
  @keyframes drop{from{transform:translateY(-20px)}to{transform:translateY(340px)${spin}}}
  @media (prefers-reduced-motion: reduce){.drop{display:none}}`;
  return { svg: `<g>${out}</g>`, style };
}

export function heroScene(t, profile, season = 'winter') {
  const c = { ...SCENE[t.name], ...SEASONS[season][t.name] };
  const fall = particles(SEASONS[season].particle, rng(season.length * 13));
  const night = t.name === 'dark';
  const r = rng(7);
  const H = 320;
  const WALK = 34;
  const nearY = (x) => 280 + 7 * Math.sin(x / 70) + 4 * Math.sin(x / 23 + 1);
  const fgY = (x) => 304 + 4 * Math.sin(x / 50 + 2);

  const sky = night
    ? `${stars(r, c, 60, 200)}
<circle cx="760" cy="60" r="30" fill="${c.moon}" opacity="0.06" class="halo"/>
<circle cx="760" cy="60" r="18" fill="${c.moon}"/>
<circle cx="768" cy="54" r="16" fill="${c.sky}"/>
<g transform="translate(500 22)"><g class="shoot"><line x1="-46" y1="-17" x2="0" y2="0" stroke="${c.star}" stroke-width="1.4" stroke-linecap="round"/></g></g>`
    : `<circle cx="760" cy="62" r="44" fill="${c.halo}" opacity="0.25" class="halo"/>
<circle cx="760" cy="62" r="31" fill="${c.halo}" opacity="0.45"/>
<circle cx="760" cy="62" r="21" fill="${c.sun}"/>
${[0, -11, -19].map((b, i) => `<path d="M-6 0 q3 -4 6 0 q3 -4 6 0" fill="none" stroke="${c.bird}" stroke-width="1.3" stroke-linecap="round" transform="scale(${1 - i * 0.15})">
  <animate attributeName="d" values="M-6 0 q3 -4 6 0 q3 -4 6 0;M-6 -2 q3 3 6 2 q3 -1 6 -2;M-6 0 q3 -4 6 0 q3 -4 6 0" dur="0.6s" repeatCount="indefinite"/>
  <animateMotion dur="34s" begin="${b}s" repeatCount="indefinite" path="M-30 ${130 + i * 10} C 220 ${92 + i * 8} 470 ${138 - i * 6} 880 ${70 + i * 12}"/>
</path>`).join('\n')}`;

  const cl = clouds(c, night
    ? [[120, 36, 140, 1.1, 0.7], [520, 130, 110, 0.8, 0.6]]
    : [[90, 30, 120, 1.2, 0.9], [430, 52, 90, 0.8, 0.8], [640, 150, 150, 1, 0.7]]);

  const far = 'M0 250 L60 228 L120 238 L190 214 L250 226 L310 205 L370 218 L430 176 L470 190 L520 140 L560 160 L610 70 L650 118 L690 104 L740 150 L790 132 L840 160 L840 320 L0 320 Z';
  const mid = 'M0 270 L80 250 L150 262 L230 240 L300 252 L380 230 L450 248 L520 224 L590 244 L660 214 L730 238 L790 226 L840 236 L840 320 L0 320 Z';
  const snow = `<g fill="${c.snow}">
  <path d="M610 70 L635 100 L626 96 L618 104 L609 95 L600 103 L593 100 Z"/>
  <path d="M520 140 L544 152 L534 150 L526 156 L518 150 L508 152 Z"/>
  <path d="M790 132 L808 142 L800 141 L794 146 L786 140 L774 142 Z"/>
  <path d="M690 104 L708 117 L700 116 L693 121 L686 115 L677 109 Z"/>
</g>`;

  const fireflies = night
    ? Array.from({ length: 10 }, (_, i) => {
        const x = 40 + r() * 760;
        return `<circle cx="${f1(x)}" cy="${f1(nearY(x) - 6 - r() * 18)}" r="1.4" fill="${c.firefly}" class="fly" style="animation-delay:-${(r() * 4).toFixed(1)}s;animation-duration:${(3 + r() * 3).toFixed(1)}s"/>`;
      }).join('')
    : '';

  // Hiker and fox stroll along the foreground ridge, left to right; the fox walks a little ahead.
  let walk = "M-70 " + f1(fgY(-70) + 2);
  for (let x = -50; x <= 910; x += 20) walk += " L" + x + " " + f1(fgY(x) + 2);
  const hiker = `<g><animateMotion dur="${WALK}s" repeatCount="indefinite" path="${walk}"/><g transform="scale(2.6)">${hikerFigure(c, night)}</g></g>`;
  const pet = `<g><animateMotion dur="${WALK}s" begin="-2.4s" repeatCount="indefinite" path="${walk}"/><g transform="scale(2.1)">${fox()}</g></g>`;
  // Owl glides right-to-left across the upper sky (past the moon/sun), then loops.
  const owlFlight = `<g><animateMotion dur="26s" repeatCount="indefinite" path="M900 120 C 800 70 700 40 560 56 C 420 72 300 20 -80 30"/>
  <animateTransform attributeName="transform" type="translate" additive="sum" values="0 0;0 -3;0 0" dur="0.9s" repeatCount="indefinite"/>
  <g transform="scale(1.1)">${owl(night)}</g></g>`;
  // Goat hops between two ledges on the mid ridge, turning to face each jump.
  const goatHop = `<g><animateMotion dur="8s" repeatCount="indefinite" path="M650 218.3 Q675 194 700 227.7" keyPoints="0;0;1;1;0;0" keyTimes="0;0.35;0.45;0.8;0.9;1" calcMode="linear"/>
  <g transform="scale(1.35)"><g><animateTransform attributeName="transform" type="scale" values="1 1;-1 1" keyTimes="0;0.6" calcMode="discrete" dur="8s" repeatCount="indefinite"/>${goat(night)}</g></g></g>`;
  const flag = `<line x1="611" y1="73" x2="611" y2="56" stroke="${c.hiker}" stroke-width="1.2"/>
<g transform="translate(611 56)"><path d="M0 0 L13 3.5 L0 7 Z" fill="${c.accent}"><animateTransform attributeName="transform" type="skewY" values="0;10;0;-8;0" dur="1.4s" repeatCount="indefinite"/></path></g>`;

  const cycle = profile.builds
    .map((p, i) => `<text x="72" y="190" class="mono cycle p${i + 1}" font-size="15" fill="${c.text}" style="animation-delay:${i * 3}s">${esc(p)}<tspan class="cursor" fill="${c.accent}">_</tspan></text>`)
    .join('\n');

  const body = `<defs><clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>
<g clip-path="url(#card)">
<rect width="${W}" height="${H}" fill="${c.sky}"/>
${sky}
${cl.svg}
${owlFlight}
<path d="${far}" fill="${c.far}"/>
${snow}
${flag}
<g opacity="${c.mistOpacity}"><g class="mist"><g transform="translate(70 224) scale(4.2 0.75)">${cloud(c.mist)}</g></g></g>
<path d="${mid}" fill="${c.mid}"/>
${goatHop}
<g opacity="${c.mistOpacity}"><g class="mist" style="animation-delay:-9s"><g transform="translate(430 246) scale(4.6 0.7)">${cloud(c.mist)}</g></g></g>
<path d="${ridge(nearY, H)}" fill="${c.near}"/>
${pines(r, nearY, c.trees)}
${fireflies}
<path d="${ridge(fgY, H)}" fill="${c.fg}"/>
${pines(r, fgY, c.fg, { gap: [14, 30], h: [14, 30] })}
${pet}
${hiker}
${fall.svg}
</g>
<g class="fade" ${delay(0)}>
  <rect x="44" y="34" width="196" height="28" rx="14" fill="${c.pill}" fill-opacity="0.75" stroke="${c.pillStroke}"/>
  <circle cx="60" cy="48" r="4" fill="#3fb950"/>
  <circle cx="60" cy="48" r="4" fill="none" stroke="#3fb950" class="ping"/>
  <text x="72" y="52.5" class="mono" font-size="12" fill="${c.sub}">${esc(profile.handle)}</text>
</g>
<text x="42" y="120" class="sans fade" font-size="46" font-weight="700" fill="${c.text}" letter-spacing="-1" ${delay(0.1)}>${esc(profile.name)}</text>
<text x="44" y="154" class="sans fade" font-size="18" fill="${c.sub}" xml:space="preserve" ${delay(0.25)}>${esc(profile.role)}</text>
<g class="fade" ${delay(0.4)}>
  <text x="46" y="190" class="mono" font-size="15" font-weight="700" fill="${c.accent}">&gt;</text>
  ${cycle}
</g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${t.border}"/>`;

  const style = `${SKY_STYLE}${cl.style}
  .cycle{opacity:0;animation:cycle 9s infinite both}
  @keyframes cycle{0%{opacity:0;transform:translateY(6px)}5%{opacity:1;transform:none}30%{opacity:1;transform:none}35%{opacity:0;transform:translateY(-6px)}100%{opacity:0}}
  .cursor{animation:blink 1s steps(1) infinite}
  @keyframes blink{50%{fill:transparent}}
  .ping{transform-box:fill-box;transform-origin:center;animation:ping 2s cubic-bezier(0,0,.2,1) infinite}
  @keyframes ping{0%{transform:scale(1);opacity:.9}80%,100%{transform:scale(3);opacity:0}}
  @media (prefers-reduced-motion: reduce){.p1{opacity:1}.p2,.p3{display:none}}${fall.style}`;
  const title = `${profile.name}. ${profile.role}. I build ${profile.builds.join(', ')}. Illustration: a hiker and a fox stroll past snowy mountains while a snow owl glides overhead and a mountain goat hops along a ridge.`;
  return svg({ h: H, title, body, style });
}

// ------------------------------------------------------------------ camp footer
export function campFooter(t) {
  const c = SCENE[t.name];
  const night = t.name === 'dark';
  const r = rng(99);
  const H = 190;
  const far = 'M0 150 L90 136 L160 144 L260 128 L340 138 L430 120 L520 132 L600 100 L680 124 L760 106 L840 126 L840 190 L0 190 Z';
  const hillY = (x) => 156 + 5 * Math.sin(x / 60) + 3 * Math.sin(x / 19);
  const groundY = (x) => 172 + 2 * Math.sin(x / 40);
  const fx = 640;
  const gy = 172;
  const cl = clouds(c, night ? [[200, 30, 120, 0.9, 0.6]] : [[160, 26, 110, 1, 0.9], [520, 52, 140, 0.8, 0.8]]);

  const flames = c.fire
    .map((col, i) => {
      const s = [1, 0.72, 0.42][i];
      return `<path d="M0 0 C-9 -6 -7 -16 0 -28 C7 -16 9 -6 0 0 Z" fill="${col}" transform="translate(${fx} ${gy - 3}) scale(${s})"><animateTransform attributeName="transform" type="scale" additive="sum" values="1 1;1.06 0.9;0.95 1.08;1 1" dur="${(0.5 + i * 0.13).toFixed(2)}s" repeatCount="indefinite"/></path>`;
    })
    .join('');
  const smoke = [0, 1.3, 2.6]
    .map((d) => `<circle cx="${fx + 2}" cy="${gy - 32}" r="4" fill="${night ? '#3a4760' : '#c3d2e4'}" class="smoke" style="animation-delay:${d}s"/>`)
    .join('');

  const body = `<defs><clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>
<g clip-path="url(#card)">
<rect width="${W}" height="${H}" fill="${c.sky}"/>
${night ? stars(r, c, 40, 110) : ''}
${cl.svg}
<path d="${far}" fill="${c.far}"/>
<path d="M600 100 L614 112 L607 111 L601 116 L595 110 L586 112 Z" fill="${c.snow}"/>
<path d="${ridge(hillY, H)}" fill="${c.near}"/>
${pines(r, hillY, c.trees, { from: 0, to: 470, h: [10, 20] })}
${pines(r, hillY, c.trees, { from: 760, to: W, h: [10, 20] })}
<path d="${ridge(groundY, H)}" fill="${c.fg}"/>
<circle cx="${fx}" cy="${gy - 10}" r="30" fill="${c.glow}" opacity="${c.glowOpacity}" class="glow"/><circle cx="${fx}" cy="${gy - 10}" r="18" fill="${c.glow}" opacity="${c.glowOpacity}" class="glow"/>
<path d="M492 ${gy} L524 ${gy - 44} L556 ${gy} Z" fill="${c.tent}"/>
<path d="M515 ${gy} L524 ${gy - 22} L533 ${gy} Z" fill="${c.fg}"/>
<line x1="524" y1="${gy - 44}" x2="524" y2="${gy - 50}" stroke="${c.hiker}" stroke-width="1.4"/>
<g stroke="${c.log}" stroke-width="4" stroke-linecap="round"><line x1="${fx - 13}" y1="${gy}" x2="${fx + 13}" y2="${gy - 6}"/><line x1="${fx - 13}" y1="${gy - 6}" x2="${fx + 13}" y2="${gy}"/></g>
${flames}
${smoke}
${sleepingFox(fx - 44, gy, c)}
<g transform="translate(${fx + 40} ${gy})" fill="${c.hiker}">
  <rect x="-2" y="-6" width="16" height="6" rx="2" fill="${c.log}"/>
  <path d="M2 -6 L-6 -6 L-6 0" fill="none" stroke="${c.hiker}" stroke-width="1.8" stroke-linecap="round"/>
  <line x1="2" y1="-6" x2="3" y2="-16" stroke="${c.hiker}" stroke-width="1.8" stroke-linecap="round"/>
  <line x1="3" y1="-13" x2="-4" y2="-10" stroke="${c.hiker}" stroke-width="1.5" stroke-linecap="round"/>
  <circle cx="3.4" cy="-19" r="2.3"/>
  <rect x="5" y="-15" width="3" height="5.5" rx="1" fill="${c.accent}"/>
</g>
</g>
<g class="fade">
  <text x="40" y="58" class="sans" font-size="21" font-weight="700" fill="${c.text}">Thanks for stopping by.</text>
  <text x="40" y="86" class="sans" font-size="14" fill="${c.sub}">My pinned repositories are just below.</text>
</g>
<path d="M40 102 l6 6 6-6" fill="none" stroke="${c.accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="bob"/>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${t.border}"/>`;

  const style = `${SKY_STYLE}${cl.style}
  .smoke{opacity:0;transform-box:fill-box;transform-origin:center;animation:smoke 4s ease-out infinite}
  @keyframes smoke{0%{opacity:0;transform:translate(0,0) scale(.6)}20%{opacity:.7}100%{opacity:0;transform:translate(10px,-46px) scale(2.2)}}
  .glow{transform-box:fill-box;transform-origin:center;animation:glow 1.6s ease-in-out infinite}
  @keyframes glow{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
  .bob{animation:bob 1.8s ease-in-out infinite}
  @keyframes bob{0%,100%{transform:none}50%{transform:translateY(4px)}}
  .zz{opacity:0;animation:zz 3.6s ease-out infinite}
  @keyframes zz{0%{opacity:0;transform:translate(0,0)}25%{opacity:.9}100%{opacity:0;transform:translate(6px,-10px)}}`;
  return svg({ h: H, title: 'Thanks for stopping by. My pinned repositories are just below. Illustration: a hiker and a sleeping fox by a campfire.', body, style });
}
