// Cards rebuilt by the scheduled Action from live GitHub data:
// the modern contributions telemetry chart, plus text and icon helpers shared with profile-cards.mjs.
import { W, esc, svg, delay, textWidth } from './theme.mjs';
import { PARALLAX_BG } from './parallax-bg.mjs';

const f1 = (n) => n.toFixed(1);
const fmt = (n) => n.toLocaleString('en-US');

/** Monotone-clamped smooth cubic Bezier path so curves never overshoot below the baseline. */
function smoothPath(pts, maxY) {
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = Math.min(maxY, p1[1] + (p2[1] - p0[1]) / 6);
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = Math.min(maxY, p2[1] - (p3[1] - p1[1]) / 6);
    d += ` C${f1(c1x)} ${f1(c1y)} ${f1(c2x)} ${f1(c2y)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d;
}

// ---------------------------------------------------------------- modern frosted telemetry activity chart
export function ridgeCard(t, weekly) {
  const dark = t.name === 'dark';
  const H = 224;
  const padL = 32;
  const padR = 32;
  const chartX0 = padL;
  const chartX1 = W - padR;
  const chartTop = 66;
  const chartBase = 182;
  const chartH = chartBase - chartTop;

  const n = Math.max(2, weekly.length);
  const total = weekly.reduce((sum, v) => sum + v, 0);
  const peak = Math.max(1, ...weekly);
  const peakVal = Math.max(0, ...weekly);
  // Pick the most recent peak week if tied
  let peakIdx = 0;
  weekly.forEach((v, i) => {
    if (v >= weekly[peakIdx]) peakIdx = i;
  });

  const xAt = (i) => chartX0 + (i / (n - 1)) * (chartX1 - chartX0);
  const yAt = (v) => chartBase - (v / peak) * (chartH - 12);

  const pts = weekly.map((v, i) => [xAt(i), yAt(v)]);
  const lineD = smoothPath(pts, chartBase);
  const areaD = `${lineD} L${f1(chartX1)} ${chartBase} L${f1(chartX0)} ${chartBase} Z`;

  const [px, py] = pts[peakIdx];
  const hairline = dark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(15, 23, 42, 0.09)';
  const labelCol = dark ? '#98a3b8' : '#5b677a';
  const barBg = dark ? 'rgba(13, 16, 26, 0.70)' : 'rgba(255, 252, 255, 0.78)';
  const petalColor = dark ? '#f4a8c8' : '#e07aa8';

  // Horizontal dashed guide lines (0%, 50%, 100% of peak)
  const midY = chartTop + (chartBase - chartTop) / 2;
  const guides = `
  <line x1="${chartX0}" y1="${f1(chartTop + 12)}" x2="${chartX1}" y2="${f1(chartTop + 12)}" stroke="${hairline}" stroke-dasharray="3 4"/>
  <line x1="${chartX0}" y1="${f1(midY + 6)}" x2="${chartX1}" y2="${f1(midY + 6)}" stroke="${hairline}" stroke-dasharray="3 4"/>
  <line x1="${chartX0}" y1="${chartBase + 0.5}" x2="${chartX1}" y2="${chartBase + 0.5}" stroke="${dark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.14)'}"/>`;

  // Smart auto-positioned floating peak tooltip pill (never clips left or right edges!)
  const tipLabel = `PEAK · ${fmt(peakVal)}`;
  const tipW = Math.round(textWidth(tipLabel, 9.5) + 20);
  const tipH = 21;
  const tipX = Math.max(chartX0, Math.min(chartX1 - tipW, px - tipW / 2));
  const tipY = Math.max(50, py - 30);

  // Subtle ambient drifting sakura petals
  const petals = Array.from({ length: 4 }, (_, i) => {
    const x = Math.round(90 + i * 195);
    const dur = (11 + i * 1.9).toFixed(1);
    const dly = (-(i * 2.6)).toFixed(1);
    return `<g transform="translate(${x} -8)"><g class="petal" style="animation-duration:${dur}s;animation-delay:${dly}s"><ellipse rx="3.2" ry="1.8" fill="${petalColor}" opacity="${dark ? '0.35' : '0.32'}" transform="rotate(-22)"/></g></g>`;
  }).join('');

  // Bottom timeline ticks
  const axisLabels = [
    [chartX0, '12M AGO', 'start'],
    [chartX0 + (chartX1 - chartX0) * 0.25, '9M', 'middle'],
    [chartX0 + (chartX1 - chartX0) * 0.5, '6M', 'middle'],
    [chartX0 + (chartX1 - chartX0) * 0.75, '3M', 'middle'],
    [chartX1, 'THIS WEEK', 'end'],
  ];
  const axisSvg = axisLabels
    .map(([ax, txt, anchor]) => `<text x="${f1(ax)}" y="${H - 16}" class="mono" font-size="9.5" letter-spacing="0.8" fill="${labelCol}" text-anchor="${anchor}">${txt}</text>`)
    .join('\n  ');

  const body = `<defs>
  <clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath>
  <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#38bdf8"/>
    <stop offset="52%" stop-color="#a855f7"/>
    <stop offset="100%" stop-color="#f472b6"/>
  </linearGradient>
  <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="${dark ? '#c084fc' : '#9333ea'}" stop-opacity="${dark ? '0.36' : '0.24'}"/>
    <stop offset="65%" stop-color="${dark ? '#f472b6' : '#ec4899'}" stop-opacity="${dark ? '0.10' : '0.07'}"/>
    <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
  </linearGradient>
</defs>
<g clip-path="url(#card)">
  <g class="px-bg">
    <image href="data:image/jpeg;base64,${PARALLAX_BG.ridge}" x="-24" y="-16" width="${W + 48}" height="${H + 32}" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect width="${W}" height="${H}" fill="${dark ? '#0b0e17' : '#fcf8fc'}" opacity="${dark ? '0.70' : '0.80'}"/>
  <g>${petals}</g>

  <!-- Minimalist Telemetry Header -->
  <rect x="0" y="0" width="${W}" height="42" fill="${barBg}"/>
  <line x1="0" y1="42.5" x2="${W}" y2="42.5" stroke="${hairline}"/>
  <text x="${padL}" y="25.5" class="mono" font-size="10.5" font-weight="600" letter-spacing="1.2" fill="${labelCol}">ACTIVITY TELEMETRY  ·  52 WEEKS</text>
  <text x="${W - padR}" y="25.5" class="mono" font-size="10.5" fill="${labelCol}" text-anchor="end">TOTAL <tspan fill="${t.text}" font-weight="700">${fmt(total)}</tspan>   ·   PEAK <tspan fill="${t.text}" font-weight="700">${fmt(peakVal)}/wk</tspan></text>

  <!-- Subtle Horizontal Guides -->
  ${guides}

  <!-- Smooth Glowing Telemetry Area & Curve -->
  <g class="rise">
    <path d="${areaD}" fill="url(#areaGrad)"/>
    <path d="${lineD}" fill="none" stroke="url(#lineGrad)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  </g>

  <!-- Peak Highlight Dot & Auto-Clamped Tooltip -->
  <g class="fade" ${delay(0.65)}>
    <line x1="${f1(px)}" y1="${f1(py)}" x2="${f1(px)}" y2="${chartBase}" stroke="${dark ? 'rgba(244,114,182,0.35)' : 'rgba(219,39,119,0.28)'}" stroke-dasharray="2 3"/>
    <circle cx="${f1(px)}" cy="${f1(py)}" r="7" fill="#f472b6" opacity="0.22"/>
    <circle cx="${f1(px)}" cy="${f1(py)}" r="3.6" fill="#f472b6" stroke="${dark ? '#0d1117' : '#ffffff'}" stroke-width="1.6"/>
    <rect x="${f1(tipX)}" y="${f1(tipY)}" width="${tipW}" height="${tipH}" rx="6" fill="${dark ? 'rgba(15, 19, 32, 0.90)' : 'rgba(255, 255, 255, 0.94)'}" stroke="${dark ? 'rgba(244,114,182,0.45)' : 'rgba(219,39,119,0.34)'}"/>
    <text x="${f1(tipX + tipW / 2)}" y="${f1(tipY + 13.8)}" class="mono" font-size="9.5" font-weight="700" letter-spacing="0.6" fill="${dark ? '#fbcfe8' : '#be185d'}" text-anchor="middle">${tipLabel}</text>
  </g>

  <!-- Timeline Axis -->
  ${axisSvg}
</g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${dark ? 'rgba(244,168,200,0.20)' : 'rgba(15,23,42,0.12)'}"/>`;

  const style = `
  .px-bg{transform-box:view-box;transform-origin:center;animation:pxDrift 18s ease-in-out infinite}
  @keyframes pxDrift{0%,100%{transform:translateY(-8px) scale(1.04)}50%{transform:translateY(8px) scale(1.07)}}
  .petal{animation:petalFall 12s linear infinite}
  @keyframes petalFall{0%{transform:translate(0,0) rotate(0deg);opacity:0}14%{opacity:1}85%{opacity:.8}100%{transform:translate(42px,240px) rotate(170deg);opacity:0}}
  .rise{transform-box:fill-box;transform-origin:bottom;animation:rise .95s cubic-bezier(.2,.7,.2,1) both}
  @keyframes rise{from{transform:scaleY(0)}}`;
  const title = `Activity telemetry over the last 52 weeks: ${fmt(total)} total contributions with a peak week of ${fmt(peakVal)} contributions.`;
  return svg({ h: H, title, body, style });
}

// ---------------------------------------------------------------- project cards helpers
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
  if (/fruit|vegetable| rot |food|apple/.test(key)) {
    return `<g class="wobble"><circle cx="22" cy="25" r="10" fill="#e5534b"/><path d="M22 15 q1 -5 5 -6" fill="none" stroke="#6b4a2f" stroke-width="2" stroke-linecap="round"/>
<path d="M23 14 q6 -4 9 1 q-5 3 -9 -1 Z" fill="#3fb950"/><circle cx="18" cy="22" r="2" fill="#ffffff" opacity="0.6"/></g>`;
  }
  return `<text x="22" y="28" class="mono" font-size="15" font-weight="700" fill="${a}" text-anchor="middle">&lt;/&gt;</text>`;
}
