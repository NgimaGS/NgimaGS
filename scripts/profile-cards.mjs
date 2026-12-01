// Minimalist, modern Pokédex-entry profile card & activity list for github.com/NgimaGS
// with continuous frosted-glass cherry-blossom Gengar parallax background.
// Rebuilt every 2 hours by .github/workflows/build-cards.yml into the `output` branch.
import { W, esc, svg, delay, textWidth } from './theme.mjs';
import { wrapText, projectIcon } from './live-cards.mjs';
import { PROFILE, BIO, GEAR } from './content.mjs';
import { TECH_ICONS } from './icons.mjs';
import { AVATAR_JPEG_B64 } from './avatar-data.mjs';
import { PARALLAX_BG } from './parallax-bg.mjs';

const fmt = (n) => n.toLocaleString('en-US');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDate = (iso) => {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};

function hexRgba(hex, alpha) {
  const h = (hex || '#58a6ff').replace('#', '');
  if (h.length !== 6) return `rgba(88,166,255,${alpha})`;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

// Reusable frosted parallax backdrop + drifting sakura petals (foreground depth plane)
export function parallaxBackdrop(t, sliceKey, w, h, veilOpacityDark = 0.72, veilOpacityLight = 0.80, petalCount = 5) {
  const dark = t.name === 'dark';
  const b64 = PARALLAX_BG[sliceKey] || PARALLAX_BG.profile;
  const veilColor = dark ? '#0b0e17' : '#fcf8fc';
  const veilOp = dark ? veilOpacityDark : veilOpacityLight;
  const petalColor = dark ? '#f4a8c8' : '#e07aa8';
  const petals = Array.from({ length: petalCount }, (_, i) => {
    const px = Math.round(70 + ((i * 173 + h * 7) % (w - 140)));
    const dur = (10.5 + (i % 4) * 2.4).toFixed(1);
    const dly = (-((i * 2.7) % 10)).toFixed(1);
    const sc = (0.75 + (i % 3) * 0.22).toFixed(2);
    return `<g transform="translate(${px} -10)"><g class="petal" style="animation-duration:${dur}s;animation-delay:${dly}s"><ellipse rx="${(3.8 * sc).toFixed(1)}" ry="${(2.1 * sc).toFixed(1)}" fill="${petalColor}" opacity="${dark ? '0.38' : '0.34'}" transform="rotate(-24)"/></g></g>`;
  }).join('');

  return `<g class="px-bg">
    <image href="data:image/jpeg;base64,${b64}" x="-24" y="-20" width="${w + 48}" height="${h + 40}" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect width="${w}" height="${h}" fill="${veilColor}" opacity="${veilOp}"/>
  <g>${petals}</g>`;
}

export const PARALLAX_STYLE = `
  .px-bg{transform-box:view-box;transform-origin:center;animation:pxDrift 18s ease-in-out infinite}
  @keyframes pxDrift{0%,100%{transform:translateY(-10px) scale(1.04)}50%{transform:translateY(10px) scale(1.07)}}
  .petal{animation:petalFall 12s linear infinite}
  @keyframes petalFall{0%{transform:translate(0,0) rotate(0deg);opacity:0}12%{opacity:1}85%{opacity:.85}100%{transform:translate(54px,520px) rotate(190deg);opacity:0}}`;

// ---------------------------------------------------------------- minimalist Pokédex profile panel
export function profileCard(t, s) {
  const dark = t.name === 'dark';
  const screenBg = dark ? 'rgba(9, 12, 22, 0.64)' : 'rgba(255, 255, 255, 0.72)';
  const tileBg = dark ? 'rgba(16, 20, 32, 0.66)' : 'rgba(255, 255, 255, 0.78)';
  const hairline = dark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(15, 23, 42, 0.10)';
  const tileBorder = dark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(15, 23, 42, 0.10)';
  const trackBg = dark ? 'rgba(255, 255, 255, 0.11)' : 'rgba(15, 23, 42, 0.10)';
  const subText = dark ? '#dce3ee' : '#263345';
  const labelCol = dark ? '#98a3b8' : '#5b677a';

  const H = 486;
  const level = Math.max(1, Math.floor(s.total / 4) + s.repos);
  const parts = [];

  // --- 1. Iconic Classic Red Pokédex Top Chassis Bar (with signature angled step!)
  parts.push(`<path d="M0 0 H${W} V42 H242 L212 54 H0 Z" fill="url(#dexRed)"/>
<path d="M0 54 H212 L242 42 H${W}" fill="none" stroke="${dark ? '#7f1d1d' : '#991b1b'}" stroke-width="2"/>
<path d="M0 52.5 H211 L241 40.5 H${W}" fill="none" stroke="rgba(255,255,255,0.20)" stroke-width="1"/>
<!-- Iconic Big White-Ringed Blue Optical Lens + 3 Classic LEDs -->
<circle cx="32" cy="27" r="14" fill="#f8fafc" stroke="#7f1d1d" stroke-width="1.5"/>
<circle cx="32" cy="27" r="10.5" fill="url(#dexLens)"/>
<circle cx="28.5" cy="23.2" r="3" fill="#ffffff" opacity="0.78"/>
<circle cx="58" cy="18" r="3.6" fill="#ff5a5f" stroke="#7f1d1d" stroke-width="0.9"/>
<circle cx="71" cy="18" r="3.6" fill="#fbbf24" stroke="#7f1d1d" stroke-width="0.9"/>
<circle cx="84" cy="18" r="3.6" fill="#4ade80" stroke="#7f1d1d" stroke-width="0.9"/>
<text x="58" y="37" class="mono" font-size="10.5" font-weight="700" letter-spacing="1.4" fill="#fee2e2">ALPINE POKÉDEX</text>
<circle cx="${W - 148}" cy="21" r="3" fill="#4ade80" class="ping"/>
<circle cx="${W - 148}" cy="21" r="3" fill="#4ade80"/>
<text x="${W - 138}" y="24.8" class="mono" font-size="10.5" font-weight="600" letter-spacing="0.8" fill="#fecaca">LVL ${level}</text>
<text x="${W - 28}" y="24.8" class="mono" font-size="11.5" font-weight="700" letter-spacing="1" fill="#ffffff" text-anchor="end">NO. ${esc(PROFILE.dexNo)}</text>`);

  // --- 2. LEFT COLUMN: Classic Red-Trimmed Specimen Viewport + Identity + Types + Entry
  const L0 = 28;
  const LW = 296;
  const vpY = 68;
  const vpH = 164;
  const avW = 216;
  const avH = 128;
  const avX = L0 + (LW - avW) / 2;
  const avY = vpY + 9;

  const brk = dark ? 'rgba(248,113,113,0.65)' : 'rgba(220,38,38,0.55)';
  parts.push(`<g class="fade" ${delay(0.06)}>
  <rect x="${L0 + 0.5}" y="${vpY + 0.5}" width="${LW - 1}" height="${vpH - 1}" rx="12" fill="${screenBg}" stroke="${dark ? 'rgba(239,68,68,0.42)' : 'rgba(220,38,38,0.34)'}" stroke-width="1.4"/>
  <!-- Viewfinder corner ticks -->
  <g stroke="${brk}" stroke-width="1.4" fill="none" stroke-linecap="round">
    <path d="M${L0 + 11} ${vpY + 19} V${vpY + 11} H${L0 + 19}"/>
    <path d="M${L0 + LW - 19} ${vpY + 11} H${L0 + LW - 11} V${vpY + 19}"/>
    <path d="M${L0 + 11} ${vpY + vpH - 19} V${vpY + vpH - 11} H${L0 + 19}"/>
    <path d="M${L0 + LW - 19} ${vpY + vpH - 11} H${L0 + LW - 11} V${vpY + vpH - 19}"/>
  </g>
  <!-- Pixel-Art Headphones Gengar Specimen -->
  <g clip-path="url(#avClip)">
    <image href="data:image/jpeg;base64,${AVATAR_JPEG_B64}" x="${avX}" y="${avY}" width="${avW}" height="${avH}" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="${avX + 0.5}" y="${avY + 0.5}" width="${avW - 1}" height="${avH - 1}" rx="10" fill="none" stroke="${dark ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.16)'}"/>
  <!-- Two tiny classic Pokédex red indicator dots beneath screen -->
  <circle cx="${L0 + 24}" cy="${vpY + vpH - 13}" r="2.6" fill="#ef4444"/>
  <text x="${L0 + 33}" y="${vpY + vpH - 10}" class="mono" font-size="8.5" font-weight="600" letter-spacing="0.9" fill="${labelCol}">${esc(PROFILE.region.toUpperCase())}</text>
  <text x="${L0 + LW - 24}" y="${vpY + vpH - 10}" class="mono" font-size="8.5" font-weight="600" letter-spacing="0.9" fill="${labelCol}" text-anchor="end">ALPINE FORM</text>
</g>`);

  // Name & Classification
  parts.push(`<g class="fade" ${delay(0.14)}>
  <text x="${L0}" y="262" class="sans" font-size="24" font-weight="700" fill="${t.text}" letter-spacing="-0.6">${esc(PROFILE.name)}</text>
  <text x="${L0}" y="282" class="sans" font-size="12.5" fill="${labelCol}">Software Engineer</text>
</g>`);

  // Minimalist Pokédex Type Pills
  let tx = L0;
  const typeY = 296;
  const typePills = PROFILE.types.map(([label, lightC, darkC]) => {
    const col = dark ? darkC : lightC;
    const tw = Math.round(textWidth(label, 9.5) + 22);
    const el = `<rect x="${tx + 0.5}" y="${typeY + 0.5}" width="${tw - 1}" height="21" rx="6" fill="${hexRgba(col, dark ? 0.18 : 0.12)}" stroke="${hexRgba(col, dark ? 0.42 : 0.30)}"/>
<text x="${tx + tw / 2}" y="${typeY + 14.2}" class="mono" font-size="9.5" font-weight="700" letter-spacing="0.8" fill="${col}" text-anchor="middle">${esc(label)}</text>`;
    tx += tw + 7;
    return el;
  }).join('\n  ');
  parts.push(`<g class="fade" ${delay(0.18)}>\n  ${typePills}\n</g>`);

  // Pokédex Entry Flavor Text
  const bioLines = wrapText(BIO, 12.6, LW, 4);
  parts.push(`<g class="fade" ${delay(0.24)}>
  <text x="${L0}" y="346" class="mono" font-size="9.5" font-weight="600" letter-spacing="1.2" fill="${labelCol}">POKÉDEX ENTRY</text>
  ${bioLines.map((line, i) => `<text x="${L0}" y="${366 + i * 19.5}" class="sans" font-size="12.6" fill="${subText}">${esc(line)}</text>`).join('\n  ')}
</g>`);

  // Quiet bottom Pokédex footer meta
  parts.push(`<g class="fade" ${delay(0.30)}>
  <line x1="${L0}" y1="436.5" x2="${L0 + LW}" y2="436.5" stroke="${hairline}"/>
  <text x="${L0}" y="458" class="mono" font-size="10" fill="${labelCol}">STREAK <tspan fill="${t.text}" font-weight="600">${fmt(s.current)}d</tspan></text>
  <text x="${L0 + LW / 2}" y="458" class="mono" font-size="10" fill="${labelCol}" text-anchor="middle">BEST <tspan fill="${t.text}" font-weight="600">${fmt(s.longest)}d</tspan></text>
  <text x="${L0 + LW}" y="458" class="mono" font-size="10" fill="${labelCol}" text-anchor="end">STARS <tspan fill="${t.text}" font-weight="600">${fmt(s.stars)}</tspan></text>
</g>`);

  const divX = 346;
  parts.push(`<line x1="${divX + 0.5}" y1="64" x2="${divX + 0.5}" y2="${H - 24}" stroke="${hairline}"/>`);

  // --- 3. RIGHT COLUMN: Base Stats + Languages + Gear Moveset
  const R0 = 368;
  const R1 = W - 28;
  const RW = R1 - R0;

  const statY0 = 76;
  const statRows = [
    ['COMMITS', fmt(s.total),         Math.min(1, Math.max(0.14, s.total / 100)),   '#3fb950'],
    ['REPOS',   fmt(s.repos),         Math.min(1, Math.max(0.14, s.repos / 25)),    '#38bdf8'],
    ['PEAK WK', fmt(s.peak),          Math.min(1, Math.max(0.14, s.peak / 30)),     '#c084fc'],
    ['STREAK',  `${fmt(s.longest)}d`, Math.min(1, Math.max(0.12, s.longest / 14)),  '#f59e0b'],
  ];
  const barX = R0 + 114;
  const statBarW = R1 - barX;
  const statsSvg = statRows.map(([lbl, val, pct, col], i) => {
    const sy = statY0 + 26 + i * 26;
    const fillW = Math.max(8, Math.round(statBarW * pct));
    return `<g class="fade" ${delay(0.16 + i * 0.05)}>
  <text x="${R0}" y="${sy}" class="mono" font-size="10.5" font-weight="600" letter-spacing="0.8" fill="${labelCol}">${lbl}</text>
  <text x="${R0 + 100}" y="${sy}" class="mono" font-size="12" font-weight="700" fill="${t.text}" text-anchor="end">${esc(val)}</text>
  <rect x="${barX}" y="${sy - 7}" width="${statBarW}" height="6" rx="3" fill="${trackBg}"/>
  <rect x="${barX}" y="${sy - 7}" width="${fillW}" height="6" rx="3" fill="${col}" class="barGrow" style="animation-delay:${(0.2 + i * 0.06).toFixed(2)}s"/>
</g>`;
  }).join('\n  ');

  parts.push(`<g>
  <text x="${R0}" y="${statY0}" class="mono" font-size="10" font-weight="600" letter-spacing="1.2" fill="${labelCol}">BASE STATS</text>
  <text x="${R1}" y="${statY0}" class="mono" font-size="10" fill="${labelCol}" text-anchor="end">LIVE GITHUB DATA</text>
  ${statsSvg}
</g>`);

  // Languages stacked bar + inline legend
  const langTop = 202;
  const topLangs = s.langs.slice(0, 5);
  const langBarY = langTop + 30;
  let lbx = R0;
  const langSegs = topLangs.map((lang, i) => {
    const segW = i === topLangs.length - 1 ? Math.max(0, R0 + RW - lbx) : Math.max(3, Math.round(RW * lang.pct));
    const el = `<rect x="${lbx}" y="${langBarY}" width="${Math.max(0, segW - 1.5)}" height="6.5" fill="${lang.color ?? labelCol}"/>`;
    lbx += segW;
    return el;
  }).join('');

  const shortLang = (n) => (n === 'Jupyter Notebook' ? 'Jupyter' : n);
  let lx = R0;
  let lyLegend = langBarY + 24;
  const legendItems = topLangs.map((lang) => {
    const name = shortLang(lang.name);
    const pctStr = `${Math.round(lang.pct * 100)}%`;
    const itemW = Math.round(textWidth(`${name} ${pctStr}`, 11) + 26);
    if (lx + itemW > R1 + 4) {
      lx = R0;
      lyLegend += 18;
    }
    const el = `<circle cx="${lx + 3.5}" cy="${lyLegend - 3.5}" r="3.2" fill="${lang.color ?? labelCol}"/>
<text x="${lx + 11}" y="${lyLegend}" class="sans" font-size="11" font-weight="500" fill="${subText}">${esc(name)} <tspan class="mono" font-size="10.5" fill="${labelCol}">${pctStr}</tspan></text>`;
    lx += itemW;
    return el;
  }).join('\n  ');

  parts.push(`<g class="fade" ${delay(0.28)}>
  <line x1="${R0}" y1="${langTop + 0.5}" x2="${R1}" y2="${langTop + 0.5}" stroke="${hairline}"/>
  <text x="${R0}" y="${langTop + 20}" class="mono" font-size="10" font-weight="600" letter-spacing="1.2" fill="${labelCol}">LANGUAGES</text>
  <text x="${R1}" y="${langTop + 20}" class="mono" font-size="10" fill="${labelCol}" text-anchor="end">${s.langs.length} used</text>
  <rect x="${R0}" y="${langBarY}" width="${RW}" height="6.5" rx="3.25" fill="${trackBg}"/>
  <g clip-path="url(#langBarClip)" class="barGrow">${langSegs}</g>
  ${legendItems}
</g>`);

  // Gear · Moveset (3x4 uniform frosted-glass grid with official Simple Icons)
  const gearTop = 276;
  const cols = 3;
  const gapX = 10;
  const gapY = 9;
  const tileW = (RW - gapX * (cols - 1)) / cols;
  const tileH = 34;
  const gridY0 = gearTop + 32;

  const gearTiles = GEAR.map(([label, iconKey, lightC, darkC], i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const gx = R0 + col * (tileW + gapX);
    const gy = gridY0 + row * (tileH + gapY);
    const color = dark ? darkC ?? lightC : lightC;
    const pathD = TECH_ICONS[iconKey] || '';
    return `<g class="fade" ${delay(0.32 + i * 0.025)}>
  <rect x="${gx + 0.5}" y="${gy + 0.5}" width="${(tileW - 1).toFixed(1)}" height="${tileH - 1}" rx="8" fill="${tileBg}" stroke="${tileBorder}"/>
  <g transform="translate(${(gx + 11).toFixed(1)} ${(gy + 9.5).toFixed(1)}) scale(0.625)">
    <path d="${pathD}" fill="${color}"/>
  </g>
  <text x="${(gx + 34).toFixed(1)}" y="${(gy + 21).toFixed(1)}" class="sans" font-size="12" font-weight="500" fill="${t.text}">${esc(label)}</text>
</g>`;
  }).join('\n  ');

  parts.push(`<g>
  <line x1="${R0}" y1="${gearTop + 0.5}" x2="${R1}" y2="${gearTop + 0.5}" stroke="${hairline}"/>
  <text x="${R0}" y="${gearTop + 20}" class="mono" font-size="10" font-weight="600" letter-spacing="1.2" fill="${labelCol}">GEAR · MOVESET</text>
  <text x="${R1}" y="${gearTop + 20}" class="mono" font-size="10" fill="${labelCol}" text-anchor="end">${GEAR.length} equipped</text>
  ${gearTiles}
</g>`);

  const body = `<defs>
  <clipPath id="card"><rect width="${W}" height="${H}" rx="16"/></clipPath>
  <clipPath id="avClip"><rect x="${avX}" y="${avY}" width="${avW}" height="${avH}" rx="10"/></clipPath>
  <clipPath id="langBarClip"><rect x="${R0}" y="${langBarY}" width="${RW}" height="6.5" rx="3.25"/></clipPath>
  <linearGradient id="dexRed" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="${dark ? '#dc2626' : '#ef4444'}"/>
    <stop offset="55%" stop-color="${dark ? '#b91c1c' : '#dc2626'}"/>
    <stop offset="100%" stop-color="${dark ? '#991b1b' : '#b91c1c'}"/>
  </linearGradient>
  <radialGradient id="dexLens" cx="35%" cy="35%" r="65%">
    <stop offset="0%" stop-color="#bae6fd"/>
    <stop offset="45%" stop-color="#38bdf8"/>
    <stop offset="100%" stop-color="#0284c7"/>
  </radialGradient>
</defs>
<g clip-path="url(#card)">
  ${parallaxBackdrop(t, 'profile', W, H, 0.70, 0.80, 6)}
  ${parts.join('\n  ')}
</g>
<!-- Iconic Classic Red Pokédex Outer Chassis Shell -->
<rect x="2.5" y="2.5" width="${W - 5}" height="${H - 5}" rx="14.5" fill="none" stroke="url(#dexRed)" stroke-width="5"/>
<rect x="5.5" y="5.5" width="${W - 11}" height="${H - 11}" rx="11.5" fill="none" stroke="${dark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.45)'}" stroke-width="1"/>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="${dark ? '#7f1d1d' : '#991b1b'}" stroke-width="1"/>`;

  const style = `${PARALLAX_STYLE}
  .barGrow{transform-box:fill-box;transform-origin:left;animation:barGrow .9s cubic-bezier(.2,.7,.2,1) both .25s}
  @keyframes barGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  .ping{transform-box:fill-box;transform-origin:center;animation:ping 2.2s cubic-bezier(0,0,.2,1) infinite}
  @keyframes ping{0%{transform:scale(1);opacity:.9}78%,100%{transform:scale(2.6);opacity:0}}`;

  const title =
    `Pokédex Entry No. ${PROFILE.dexNo}: ${PROFILE.name}. ${BIO} ` +
    `Level ${level}, ${s.repos} repositories, ${s.total} contributions, peak week ${s.peak}, longest streak ${s.longest} days, ${s.stars} stars. ` +
    `Gear: ${GEAR.map((g) => g[0]).join(', ')}.`;
  return svg({ h: H, title, body, style });
}

// ---------------------------------------------------------------- recent activity list
export function activityHeader(t, twoWeeks) {
  const H = 44;
  const body = `<text x="2" y="28" class="sans" font-size="15.5" font-weight="600" fill="${t.text}">Recent activity</text>
<text x="${W - 2}" y="28" class="mono" font-size="11.5" fill="${t.muted}" text-anchor="end">${fmt(twoWeeks)} contributions · past 2 weeks</text>
<line x1="0" y1="42.5" x2="${W}" y2="42.5" stroke="${t.border}"/>`;
  return svg({ h: H, title: `Recent activity: ${twoWeeks} contributions in the past 2 weeks.`, body });
}

export function activityRow(t, repo, idx = 0) {
  const H = 92;
  const dark = t.name === 'dark';
  const display = repo.name.replace(/[_-]+/g, ' ').trim();
  const name = wrapText(display, 15.5, 470, 1)[0];
  const desc = repo.description ? wrapText(repo.description, 12.5, 470, 1)[0] : 'No description yet.';
  const lang = repo.primaryLanguage;
  const sliceKey = `activity${idx % 3}`;
  const iconBoxBg = dark ? 'rgba(14, 18, 30, 0.72)' : 'rgba(255, 255, 255, 0.78)';
  const iconBoxStroke = dark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.10)';
  const mutedCol = dark ? '#a6b1c6' : '#536073';

  const body = `<defs><clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>
<g clip-path="url(#card)">
  ${parallaxBackdrop(t, sliceKey, W, H, 0.68, 0.78, 3)}
  <rect x="18.5" y="15.5" width="61" height="61" rx="12" fill="${iconBoxBg}" stroke="${iconBoxStroke}"/>
  <g transform="translate(27 24) scale(1)">${projectIcon(t, repo.name)}</g>
  <text x="98" y="37" class="sans" font-size="15.5" font-weight="600" fill="${t.text}">${esc(name)}</text>
  <text x="98" y="57" class="sans" font-size="12.5" fill="${mutedCol}"${repo.description ? '' : ' font-style="italic"'}>${esc(desc)}</text>
  ${lang ? `<circle cx="102.5" cy="73.5" r="3.6" fill="${lang.color ?? mutedCol}"/><text x="112" y="77.2" class="sans" font-size="11.5" font-weight="500" fill="${mutedCol}">${esc(lang.name)}</text>` : ''}
  <text x="${W - 22}" y="39" class="mono" font-size="11.5" fill="${mutedCol}" text-anchor="end">★ ${fmt(repo.stargazerCount)}</text>
  <text x="${W - 22}" y="58" class="sans" font-size="12" fill="${mutedCol}" text-anchor="end">Updated ${esc(shortDate(repo.pushedAt))}</text>
  <text x="${W - 22}" y="77" class="mono" font-size="11" font-weight="600" fill="${t.accentText}" text-anchor="end">view repo →</text>
</g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${dark ? 'rgba(244,168,200,0.20)' : 'rgba(15,23,42,0.12)'}"/>`;

  const style = `${PARALLAX_STYLE}
  .win{animation:win 3s steps(1) infinite}@keyframes win{50%{fill:${t.border}}}
  .wobble{transform-box:fill-box;transform-origin:bottom;animation:wob 2.4s ease-in-out infinite}
  @keyframes wob{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
  .dot{transform-box:fill-box;transform-origin:center;animation:dot 1.2s ease-in-out infinite}
  @keyframes dot{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-4px)}}`;
  return svg({ h: H, title: `${display}. ${desc}${lang ? ` ${lang.name}.` : ''} Last updated ${shortDate(repo.pushedAt)}.`, body, style });
}
