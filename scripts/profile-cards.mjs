// Minimalist, modern Pokédex-entry profile card & activity list for github.com/NgimaGS.
// Rebuilt every 2 hours by .github/workflows/build-cards.yml into the `output` branch.
import { W, esc, svg, delay, card, textWidth } from './theme.mjs';
import { wrapText, projectIcon } from './live-cards.mjs';
import { PROFILE, BIO, GEAR } from './content.mjs';
import { TECH_ICONS } from './icons.mjs';
import { AVATAR_JPEG_B64 } from './avatar-data.mjs';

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

// ---------------------------------------------------------------- minimalist Pokédex profile panel
export function profileCard(t, s) {
  const dark = t.name === 'dark';
  const bg = dark ? '#0d1117' : '#ffffff';
  const barBg = dark ? '#111620' : '#f8fafc';
  const screenBg = dark ? '#0a101b' : '#f1f6fc';
  const tileBg = dark ? '#121721' : '#f8fafc';
  const hairline = dark ? '#21262d' : '#e5e9f0';
  const tileBorder = dark ? '#242b38' : '#e2e8f0';
  const subText = dark ? '#c9d1d9' : '#334155';
  const labelCol = dark ? '#7d8590' : '#64748b';

  const H = 486;
  const level = Math.max(1, Math.floor(s.total / 4) + s.repos);
  const parts = [];

  // --- 1. Top Pokédex Hardware Status Bar (y = 0..46)
  parts.push(`<rect x="0" y="0" width="${W}" height="46" fill="${barBg}"/>
<line x1="0" y1="46.5" x2="${W}" y2="46.5" stroke="${hairline}"/>
<!-- Minimalist Pokédex Optical Lens + 3 Classic LEDs -->
<circle cx="28" cy="23" r="10.5" fill="${dark ? '#1f2937' : '#e2e8f0'}" stroke="${dark ? '#374151' : '#cbd5e1'}" stroke-width="1"/>
<circle cx="28" cy="23" r="7.5" fill="url(#dexLens)"/>
<circle cx="25.5" cy="20.5" r="2.1" fill="#ffffff" opacity="0.72"/>
<circle cx="50" cy="23" r="3.2" fill="#ef4444" opacity="0.9"/>
<circle cx="62" cy="23" r="3.2" fill="#f59e0b" opacity="0.9"/>
<circle cx="74" cy="23" r="3.2" fill="#22c55e" opacity="0.9"/>
<text x="92" y="26.5" class="mono" font-size="11" font-weight="600" letter-spacing="1.4" fill="${labelCol}">ALPINE POKÉDEX</text>
<circle cx="${W - 144}" cy="23" r="3" fill="${t.ok}" class="ping"/>
<circle cx="${W - 144}" cy="23" r="3" fill="${t.ok}"/>
<text x="${W - 134}" y="26.5" class="mono" font-size="10.5" font-weight="600" letter-spacing="0.8" fill="${labelCol}">LVL ${level}</text>
<text x="${W - 28}" y="26.5" class="mono" font-size="11" font-weight="700" letter-spacing="1" fill="${t.text}" text-anchor="end">NO. ${esc(PROFILE.dexNo)}</text>`);

  // --- 2. LEFT COLUMN: Specimen Viewport + Identity + Types + Entry (x = 28..324, w = 296)
  const L0 = 28;
  const LW = 296;
  const vpY = 64;
  const vpH = 166;
  const avSize = 118;
  const avX = L0 + (LW - avSize) / 2;
  const avY = vpY + (vpH - avSize) / 2;
  const wmCx = L0 + LW / 2;
  const wmCy = vpY + vpH / 2;

  // Faint Poké Ball watermark + minimalist viewfinder brackets
  const brk = dark ? 'rgba(139,168,208,0.28)' : 'rgba(15,33,56,0.18)';
  parts.push(`<g class="fade" ${delay(0.06)}>
  <rect x="${L0 + 0.5}" y="${vpY + 0.5}" width="${LW - 1}" height="${vpH - 1}" rx="12" fill="${screenBg}" stroke="${hairline}"/>
  <!-- Subtle Poké Ball background watermark -->
  <g opacity="${dark ? '0.06' : '0.055'}" stroke="${t.text}" fill="none" stroke-width="2">
    <circle cx="${wmCx}" cy="${wmCy}" r="66"/>
    <line x1="${wmCx - 66}" y1="${wmCy}" x2="${wmCx - 18}" y2="${wmCy}"/>
    <line x1="${wmCx + 18}" y1="${wmCy}" x2="${wmCx + 66}" y2="${wmCy}"/>
    <circle cx="${wmCx}" cy="${wmCy}" r="18"/>
  </g>
  <!-- Viewfinder corner ticks -->
  <g stroke="${brk}" stroke-width="1.3" fill="none" stroke-linecap="round">
    <path d="M${L0 + 12} ${vpY + 20} V${vpY + 12} H${L0 + 20}"/>
    <path d="M${L0 + LW - 20} ${vpY + 12} H${L0 + LW - 12} V${vpY + 20}"/>
    <path d="M${L0 + 12} ${vpY + vpH - 20} V${vpY + vpH - 12} H${L0 + 20}"/>
    <path d="M${L0 + LW - 20} ${vpY + vpH - 12} H${L0 + LW - 12} V${vpY + vpH - 20}"/>
  </g>
  <!-- Specimen Portrait -->
  <g clip-path="url(#avClip)">
    <image href="data:image/jpeg;base64,${AVATAR_JPEG_B64}" x="${avX}" y="${avY}" width="${avSize}" height="${avSize}" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="${avX + 0.5}" y="${avY + 0.5}" width="${avSize - 1}" height="${avSize - 1}" rx="20" fill="none" stroke="${dark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.12)'}"/>
  <text x="${L0 + 20}" y="${vpY + vpH - 14}" class="mono" font-size="8.8" letter-spacing="0.9" fill="${labelCol}">${esc(PROFILE.region.toUpperCase())}</text>
  <text x="${L0 + LW - 20}" y="${vpY + vpH - 14}" class="mono" font-size="8.8" letter-spacing="0.9" fill="${labelCol}" text-anchor="end">ALPINE FORM</text>
</g>`);

  // Name & Classification
  parts.push(`<g class="fade" ${delay(0.14)}>
  <text x="${L0}" y="262" class="sans" font-size="24" font-weight="700" fill="${t.text}" letter-spacing="-0.6">${esc(PROFILE.name)}</text>
  <text x="${L0}" y="282" class="sans" font-size="12.5" fill="${labelCol}">Software Engineer</text>
</g>`);

  // Classic Minimalist Pokédex Type Pills
  let tx = L0;
  const typeY = 296;
  const typePills = PROFILE.types.map(([label, lightC, darkC]) => {
    const col = dark ? darkC : lightC;
    const tw = Math.round(textWidth(label, 9.5) + 22);
    const el = `<rect x="${tx + 0.5}" y="${typeY + 0.5}" width="${tw - 1}" height="21" rx="6" fill="${hexRgba(col, dark ? 0.14 : 0.10)}" stroke="${hexRgba(col, dark ? 0.36 : 0.28)}"/>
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

  // Vertical Hairline Divider
  const divX = 346;
  parts.push(`<line x1="${divX + 0.5}" y1="64" x2="${divX + 0.5}" y2="${H - 24}" stroke="${hairline}"/>`);

  // --- 3. RIGHT COLUMN: Base Stats + Languages + Gear Moveset (x = 368..812, w = 444)
  const R0 = 368;
  const R1 = W - 28; // 812
  const RW = R1 - R0; // 444

  // Section 1: Pokédex Base Stats (4 crisp live horizontal bars)
  const statY0 = 76;
  const statRows = [
    ['COMMITS', fmt(s.total),   Math.min(1, Math.max(0.14, s.total / 100)),   '#3fb950'],
    ['REPOS',   fmt(s.repos),   Math.min(1, Math.max(0.14, s.repos / 25)),    '#38bdf8'],
    ['PEAK WK', fmt(s.peak),    Math.min(1, Math.max(0.14, s.peak / 30)),     '#a855f7'],
    ['STREAK',  `${fmt(s.longest)}d`, Math.min(1, Math.max(0.12, s.longest / 14)), '#f59e0b'],
  ];
  const barX = R0 + 114;
  const statBarW = R1 - barX;
  const statsSvg = statRows.map(([lbl, val, pct, col], i) => {
    const sy = statY0 + 26 + i * 26;
    const fillW = Math.max(8, Math.round(statBarW * pct));
    return `<g class="fade" ${delay(0.16 + i * 0.05)}>
  <text x="${R0}" y="${sy}" class="mono" font-size="10.5" font-weight="600" letter-spacing="0.8" fill="${labelCol}">${lbl}</text>
  <text x="${R0 + 100}" y="${sy}" class="mono" font-size="12" font-weight="700" fill="${t.text}" text-anchor="end">${esc(val)}</text>
  <rect x="${barX}" y="${sy - 7}" width="${statBarW}" height="6" rx="3" fill="${hairline}"/>
  <rect x="${barX}" y="${sy - 7}" width="${fillW}" height="6" rx="3" fill="${col}" class="barGrow" style="animation-delay:${(0.2 + i * 0.06).toFixed(2)}s"/>
</g>`;
  }).join('\n  ');

  parts.push(`<g>
  <text x="${R0}" y="${statY0}" class="mono" font-size="10" font-weight="600" letter-spacing="1.2" fill="${labelCol}">BASE STATS</text>
  <text x="${R1}" y="${statY0}" class="mono" font-size="10" fill="${labelCol}" text-anchor="end">LIVE GITHUB DATA</text>
  ${statsSvg}
</g>`);

  // Section 2: Languages (single clean stacked bar + tidy inline legend)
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

  // Compact single-line / two-row inline legend (max 5 items, cleanly spaced!)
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
  <rect x="${R0}" y="${langBarY}" width="${RW}" height="6.5" rx="3.25" fill="${hairline}"/>
  <g clip-path="url(#langBarClip)" class="barGrow">${langSegs}</g>
  ${legendItems}
</g>`);

  // Section 3: Gear / Moveset — 3x4 Uniform Airy Grid with REAL Official Brand Icons!
  const gearTop = 276;
  const cols = 3;
  const gapX = 10;
  const gapY = 9;
  const tileW = (RW - gapX * (cols - 1)) / cols; // (444 - 20) / 3 = 141.33px
  const tileH = 34;
  const gridY0 = gearTop + 32;

  const gearTiles = GEAR.map(([label, iconKey, lightC, darkC], i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const gx = R0 + col * (tileW + gapX);
    const gy = gridY0 + row * (tileH + gapY);
    const color = dark ? darkC ?? lightC : lightC;
    const pathD = TECH_ICONS[iconKey] || '';
    // Scale 24x24 Simple Icons path neatly to 15x15 (scale 0.625)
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
  <clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath>
  <clipPath id="avClip"><rect x="${avX}" y="${avY}" width="${avSize}" height="${avSize}" rx="20"/></clipPath>
  <clipPath id="langBarClip"><rect x="${R0}" y="${langBarY}" width="${RW}" height="6.5" rx="3.25"/></clipPath>
  <radialGradient id="dexLens" cx="35%" cy="35%" r="65%">
    <stop offset="0%" stop-color="#93c5fd"/>
    <stop offset="45%" stop-color="#38bdf8"/>
    <stop offset="100%" stop-color="#0284c7"/>
  </radialGradient>
</defs>
<g clip-path="url(#card)">
  <rect width="${W}" height="${H}" fill="${bg}"/>
  ${parts.join('\n  ')}
</g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${t.border}"/>`;

  const style = `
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

export function activityRow(t, repo) {
  const H = 92;
  const display = repo.name.replace(/[_-]+/g, ' ').trim();
  const name = wrapText(display, 15.5, 470, 1)[0];
  const desc = repo.description ? wrapText(repo.description, 12.5, 470, 1)[0] : 'No description yet.';
  const lang = repo.primaryLanguage;
  const body = `${card(t, H)}
<rect x="18.5" y="15.5" width="61" height="61" rx="12" fill="${t.panel}" stroke="${t.border}"/>
<g transform="translate(27 24) scale(1)">${projectIcon(t, repo.name)}</g>
<text x="98" y="37" class="sans" font-size="15.5" font-weight="600" fill="${t.text}">${esc(name)}</text>
<text x="98" y="57" class="sans" font-size="12.5" fill="${t.muted}"${repo.description ? '' : ' font-style="italic"'}>${esc(desc)}</text>
${lang ? `<circle cx="102.5" cy="73.5" r="3.6" fill="${lang.color ?? t.muted}"/><text x="112" y="77.2" class="sans" font-size="11.5" font-weight="500" fill="${t.muted}">${esc(lang.name)}</text>` : ''}
<text x="${W - 22}" y="39" class="mono" font-size="11.5" fill="${t.muted}" text-anchor="end">★ ${fmt(repo.stargazerCount)}</text>
<text x="${W - 22}" y="58" class="sans" font-size="12" fill="${t.muted}" text-anchor="end">Updated ${esc(shortDate(repo.pushedAt))}</text>
<text x="${W - 22}" y="77" class="mono" font-size="11" font-weight="500" fill="${t.accentText}" text-anchor="end">view repo →</text>`;
  const style = `
  .win{animation:win 3s steps(1) infinite}@keyframes win{50%{fill:${t.border}}}
  .wobble{transform-box:fill-box;transform-origin:bottom;animation:wob 2.4s ease-in-out infinite}
  @keyframes wob{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
  .dot{transform-box:fill-box;transform-origin:center;animation:dot 1.2s ease-in-out infinite}
  @keyframes dot{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-4px)}}`;
  return svg({ h: H, title: `${display}. ${desc}${lang ? ` ${lang.name}.` : ''} Last updated ${shortDate(repo.pushedAt)}.`, body, style });
}
