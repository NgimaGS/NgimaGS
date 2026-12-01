// Cards rebuilt by the scheduled Action from live GitHub data:
// the contributions mountain range, plus text and icon helpers shared with profile-cards.mjs.
import { W, esc, svg, delay, card, titleBar, textWidth } from './theme.mjs';
import { SCENE, hikerFigure } from './scene.mjs';
import { PARALLAX_BG } from './parallax-bg.mjs';

const f1 = (n) => n.toFixed(1);
const fmt = (n) => n.toLocaleString('en-US');

/** Catmull-Rom through points, as cubic Bezier segments. */
function smooth(pts) {
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d;
}

// ---------------------------------------------------------------- contributions as a mountain range
export function ridgeCard(t, weekly) {
  const c = SCENE[t.name];
  const H = 236;
  const x0 = 28;
  const x1 = W - 28;
  const base = 198;
  const n = weekly.length;
  const peak = Math.max(1, ...weekly);
  const peakIdx = weekly.indexOf(Math.max(...weekly));
  const xAt = (i) => x0 + (i / (n - 1)) * (x1 - x0);
  const yAt = (v, scale = 1) => base - (16 + (v / peak) * 104) * scale;

  const front = weekly.map((v, i) => [xAt(i), yAt(v)]);
  const back = weekly.map((_, i) => [xAt(i), yAt(weekly[Math.min(n - 1, i + 2)] * 0.8 + peak * 0.12, 0.85)]);
  const area = (pts) => `${smooth(pts)} L${x1} ${base} L${x0} ${base} Z`;

  const caps = weekly
    .map((v, i) => {
      if (v <= 0 || v < peak * 0.6) return '';
      const [x, y] = front[i];
      return `<path d="M${f1(x)} ${f1(y - 1)} L${f1(x + 9)} ${f1(y + 9)} L${f1(x + 3)} ${f1(y + 7)} L${f1(x)} ${f1(y + 11)} L${f1(x - 3)} ${f1(y + 7)} L${f1(x - 9)} ${f1(y + 9)} Z" fill="${c.snow}"/>`;
    })
    .join('');

  const [hx, hy] = front[peakIdx];
  const night = t.name === 'dark';
  const sky = night
    ? Array.from({ length: 18 }, (_, i) => `<circle cx="${40 + ((i * 97) % 760)}" cy="${56 + ((i * 53) % 70)}" r="${i % 3 ? 0.8 : 1.3}" fill="#ffffff"/>`).join('')
    : '';

  const body = `<defs><clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>
<g clip-path="url(#card)">
  <g class="px-bg">
    <image href="data:image/jpeg;base64,${PARALLAX_BG.ridge}" x="-24" y="-16" width="${W + 48}" height="${H + 32}" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="0" y="0" width="${W}" height="${H}" fill="${night ? '#0b0e17' : '#fcf8fc'}" opacity="${night ? '0.62' : '0.72'}"/>
  ${sky}
  <g class="rise"><path d="${area(back)}" fill="${night ? '#261e3d' : '#b7a9d4'}" opacity="${night ? '0.82' : '0.65'}"/><path d="${area(front)}" fill="${night ? '#3a2d5e' : '#8a76b8'}" opacity="${night ? '0.92' : '0.82'}"/>${caps}</g>
  <rect x="0" y="${base}" width="${W}" height="${H - base}" fill="${night ? 'rgba(13, 16, 28, 0.88)' : 'rgba(54, 42, 82, 0.85)'}"/>
  <rect x="0" y="0" width="${W}" height="40" fill="${night ? 'rgba(13, 16, 26, 0.72)' : 'rgba(255, 252, 255, 0.78)'}"/>
  <line x1="0" y1="40.5" x2="${W}" y2="40.5" stroke="${night ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.10)'}"/>
</g>
<circle cx="22" cy="20" r="4.5" fill="${t.border}"/>
<circle cx="38" cy="20" r="4.5" fill="${t.border}"/>
<circle cx="54" cy="20" r="4.5" fill="${t.border}"/>
<text x="74" y="24.5" class="mono" font-size="12" fill="${night ? '#98a3b8' : '#5b677a'}">trail.log</text>
<text x="${W - 22}" y="24.5" class="mono" font-size="11.5" fill="${night ? '#98a3b8' : '#5b677a'}" text-anchor="end">highest week · ${fmt(peak)} contributions</text>
<g class="fade" ${delay(1.1)}>
  <line x1="${f1(hx + 2)}" y1="${f1(hy - 1)}" x2="${f1(hx + 2)}" y2="${f1(hy - 22)}" stroke="${c.hiker}" stroke-width="1.4"/>
  <g transform="translate(${f1(hx + 2)} ${f1(hy - 22)})"><path d="M0 0 L14 4 L0 8 Z" fill="${c.accent}"><animateTransform attributeName="transform" type="skewY" values="0;10;0;-8;0" dur="1.4s" repeatCount="indefinite"/></path></g>
  <g transform="translate(${f1(hx - 8)} ${f1(hy + 1)}) scale(1.6)">${hikerFigure(c, night)}</g>
</g>
<text x="${x0}" y="${H - 14}" class="mono" font-size="11" fill="${night ? '#b7c4dc' : '#f1eef9'}">12 months ago</text>
<text x="${x1}" y="${H - 14}" class="mono" font-size="11" fill="${night ? '#b7c4dc' : '#f1eef9'}" text-anchor="end">this week</text>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${night ? 'rgba(244,168,200,0.20)' : 'rgba(15,23,42,0.12)'}"/>`;
  const style = `
  .px-bg{transform-box:view-box;transform-origin:center;animation:pxDrift 18s ease-in-out infinite}
  @keyframes pxDrift{0%,100%{transform:translateY(-8px) scale(1.04)}50%{transform:translateY(8px) scale(1.07)}}
  .rise{transform-box:fill-box;transform-origin:bottom;animation:rise 1.1s cubic-bezier(.2,.7,.2,1) both}
  @keyframes rise{from{transform:scaleY(0)}}
  .tw{animation:tw 3s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.9}50%{opacity:.2}}`;
  const title = `Contributions over the last 12 months drawn as a mountain range. The highest peak is ${fmt(peak)} contributions in one week, where a hiker plants a flag.`;
  return svg({ h: H, title, body, style });
}

// ---------------------------------------------------------------- project cards
export function wrapText(str, size, maxW, maxLines) {
  const words = str.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (textWidth(next, size) > maxW && line) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].replace(/\s+\S*$/, '')}…`;
    return kept;
  }
  return lines;
}

export function projectIcon(t, name) {
  const key = name.toLowerCase();
  const a = t.accentText;
  if (/nlp|npl|language|text|chat|pkb|bros/.test(key)) {
    return `<path d="M9 13 H35 a3 3 0 0 1 3 3 V28 a3 3 0 0 1 -3 3 H20 L14 36 V31 H9 a3 3 0 0 1 -3 -3 V16 a3 3 0 0 1 3 -3 Z" fill="${t.panel}" stroke="${a}" stroke-width="2.2" stroke-linejoin="round"/>
${[14, 22, 30].map((x, i) => `<circle cx="${x}" cy="22" r="2.2" fill="${a}" class="dot" style="animation-delay:${i * 0.18}s"/>`).join('')}`;
  }
  if (/estate|house|home|real/.test(key)) {
    return `<path d="M10 22 L22 11 L34 22 V34 H10 Z" fill="${t.panel}" stroke="${a}" stroke-width="2.2" stroke-linejoin="round"/>
<rect x="15" y="24" width="6" height="6" rx="1" fill="#f2b632" class="win"/><rect x="25" y="26" width="5" height="8" rx="1" fill="${a}"/>`;
  }
  if (/fruit|vegetable|rot|food|apple/.test(key)) {
    return `<g class="wobble"><circle cx="22" cy="25" r="10" fill="#e5534b"/><path d="M22 15 q1 -5 5 -6" fill="none" stroke="#6b4a2f" stroke-width="2" stroke-linecap="round"/>
<path d="M23 14 q6 -4 9 1 q-5 3 -9 -1 Z" fill="#3fb950"/><circle cx="18" cy="22" r="2" fill="#ffffff" opacity="0.6"/></g>`;
  }
  return `<text x="22" y="28" class="mono" font-size="15" font-weight="700" fill="${a}" text-anchor="middle">&lt;/&gt;</text>`;
}
