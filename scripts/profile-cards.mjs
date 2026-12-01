// Pokémon Trainer-Card & Alpine Bento profile layout for github.com/NgimaGS.
// Rebuilt every 2 hours by .github/workflows/build-cards.yml into the `output` branch.
import { W, esc, svg, delay, card, textWidth } from './theme.mjs';
import { wrapText, projectIcon } from './live-cards.mjs';
import { PROFILE, BIO, STACK } from './content.mjs';
import { AVATAR_JPEG_B64 } from './avatar-data.mjs';

const f1 = (n) => n.toFixed(1);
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

const subPanel = (t, x, y, w, h, r = 13) => {
  const fill = t.name === 'dark' ? 'rgba(20, 28, 43, 0.78)' : 'rgba(246, 250, 255, 0.88)';
  const stroke = t.name === 'dark' ? 'rgba(139, 168, 208, 0.16)' : 'rgba(15, 33, 56, 0.11)';
  return `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
};

// ---------------------------------------------------------------- avatar: Nano Banana Vulpix portrait + Poké Ball badge
function trainerAvatar(t, x, y, s) {
  const dark = t.name === 'dark';
  const ballX = x + s - 6;
  const ballY = y + s - 6;
  return `<g>
  <rect x="${x - 3}" y="${y - 3}" width="${s + 6}" height="${s + 6}" rx="22" fill="url(#auroraGrad)" opacity="${dark ? '0.88' : '0.78'}"/>
  <rect x="${x - 1}" y="${y - 1}" width="${s + 2}" height="${s + 2}" rx="20" fill="${t.card}"/>
  <g clip-path="url(#avClip)">
    <image href="data:image/jpeg;base64,${AVATAR_JPEG_B64}" x="${x}" y="${y}" width="${s}" height="${s}" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="${x + 0.5}" y="${y + 0.5}" width="${s - 1}" height="${s - 1}" rx="18" fill="none" stroke="rgba(255,255,255,${dark ? '0.18' : '0.45'})"/>
  <!-- Mini Poké Ball Trainer emblem -->
  <g transform="translate(${ballX} ${ballY})">
    <circle cx="0" cy="0" r="13.5" fill="${t.card}"/>
    <circle cx="0" cy="0" r="10.5" fill="#f8fafc" stroke="#141b29" stroke-width="1.8"/>
    <path d="M-10.5 0 A10.5 10.5 0 0 1 10.5 0 Z" fill="#ef4444" stroke="#141b29" stroke-width="1.8"/>
    <line x1="-10.5" y1="0" x2="10.5" y2="0" stroke="#141b29" stroke-width="2.1"/>
    <circle cx="0" cy="0" r="3.4" fill="#f8fafc" stroke="#141b29" stroke-width="1.8"/>
  </g>
</g>`;
}

// ---------------------------------------------------------------- mini party Poké Balls (representing the 6-Pokémon squad)
function partyBall(cx, cy, glowColor) {
  return `<g transform="translate(${cx} ${cy})">
  <circle cx="0" cy="0" r="11.5" fill="${hexRgba(glowColor, 0.18)}"/>
  <circle cx="0" cy="0" r="8.2" fill="#f8fafc" stroke="#151d2e" stroke-width="1.4"/>
  <path d="M-8.2 0 A8.2 8.2 0 0 1 8.2 0 Z" fill="${glowColor}" stroke="#151d2e" stroke-width="1.4"/>
  <line x1="-8.2" y1="0" x2="8.2" y2="0" stroke="#151d2e" stroke-width="1.7"/>
  <circle cx="0" cy="0" r="2.6" fill="#f8fafc" stroke="#151d2e" stroke-width="1.4"/>
</g>`;
}

// ---------------------------------------------------------------- collectible gym-style badges (40x40)
const BADGE_META = {
  streak:   { tint: '#f0883e' },
  polyglot: { tint: '#58a6ff' },
  builder:  { tint: '#a855f7' },
  summit:   { tint: '#2ec4b6' },
};

const BADGE = {
  streak: () => `<path d="M20 7 C27 14 29 20 27 26.5 C25.5 32 22 34 20 34 C14.5 34 11 30 11 25 C11 19.5 15.5 16.5 16.5 11 C18.2 14.5 19.2 16.2 21 17 C22 13.5 21 9.8 20 7 Z" fill="#f0883e" class="flick"/>
<path d="M20 19 C23.5 22.8 24.5 26.5 22.8 29.5 C21.8 31.2 21 32 20 32 C17.3 32 15.5 30 15.5 27.5 C15.5 24.8 18 23 18.2 20.2 C19.2 22 20 22 20 19 Z" fill="#ffd86b"/>`,
  polyglot: (t) => `<circle cx="20" cy="20" r="12" fill="none" stroke="${t.accentText}" stroke-width="2.2"/>
<ellipse cx="20" cy="20" rx="5.5" ry="12" fill="none" stroke="${t.accentText}" stroke-width="1.8"/><line x1="8" y1="20" x2="32" y2="20" stroke="${t.accentText}" stroke-width="1.8"/>`,
  builder: () => `<rect x="8.5" y="21.5" width="11" height="11" rx="2.5" fill="#a855f7"/><rect x="20.5" y="21.5" width="11" height="11" rx="2.5" fill="#58a6ff"/>
<rect x="14.5" y="9" width="11" height="11" rx="2.5" fill="#3fb950" class="stack"/>`,
  summit: (t) => `<path d="M6 33 L18.5 12.5 L24 21.5 L28 17 L35 33 Z" fill="${t.name === 'dark' ? '#64748b' : '#7b8fa6'}"/><path d="M18.5 12.5 L22.2 19 L19.4 18 L17.6 20.8 L15.6 18.2 Z" fill="#ffffff"/>
<line x1="18.5" y1="12.5" x2="18.5" y2="5" stroke="${t.text}" stroke-width="1.4"/><path d="M18.5 5 L25.5 7 L18.5 9 Z" fill="#2ec4b6"/>`,
};

function chip(t, x, y, label, color) {
  const dark = t.name === 'dark';
  const w = Math.round(textWidth(label, 11.8) + 33);
  const bg = hexRgba(color, dark ? 0.13 : 0.08);
  const border = hexRgba(color, dark ? 0.34 : 0.28);
  return {
    w,
    svg: `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="25" rx="12.5" fill="${bg}" stroke="${border}"/>
<circle cx="${x + 12.5}" cy="${y + 13}" r="3.6" fill="${color}"/>
<text x="${x + 22}" y="${y + 17}" class="sans" font-size="11.8" font-weight="500" fill="${t.text}">${esc(label)}</text>`,
  };
}

function chipFlow(t, items, x0, x1, y0) {
  let x = x0;
  let y = y0;
  const parts = [];
  for (const [label, color] of items) {
    const probe = Math.round(textWidth(label, 11.8) + 33);
    if (x + probe > x1) {
      x = x0;
      y += 31;
    }
    const c = chip(t, x, y, label, color);
    parts.push(c.svg);
    x += c.w + 7;
  }
  return { svg: parts.join('\n'), y: y + 26 };
}

function sectionHeader(t, x, y, title, accent, rightLabel = '', rightX = 0) {
  const dark = t.name === 'dark';
  let out = `<rect x="${x}" y="${y - 13}" width="3.5" height="16" rx="1.75" fill="${accent}"/>
<text x="${x + 11}" y="${y}" class="sans" font-size="15.5" font-weight="700" fill="${t.text}" letter-spacing="-0.2">${esc(title)}</text>`;
  if (rightLabel && rightX) {
    const pw = Math.round(textWidth(rightLabel, 10.5) + 18);
    out += `\n<rect x="${rightX - pw}" y="${y - 15}" width="${pw}" height="20" rx="10" fill="${dark ? 'rgba(139,168,208,0.12)' : 'rgba(15,33,56,0.06)'}" stroke="${dark ? 'rgba(139,168,208,0.2)' : 'rgba(15,33,56,0.1)'}"/>
<text x="${rightX - pw / 2}" y="${y - 1.5}" class="mono" font-size="10" font-weight="600" fill="${t.muted}" text-anchor="middle">${esc(rightLabel)}</text>`;
  }
  return out;
}

// ---------------------------------------------------------------- profile panel
export function profileCard(t, s) {
  const dark = t.name === 'dark';
  const parts = [];

  const level = Math.max(1, Math.floor(s.total / 4) + s.repos);
  const xpPct = Math.max(0.12, ((s.total % 25) / 25));

  // --- header (y = 26..146)
  parts.push(trainerAvatar(t, 28, 30, 110));

  // Eyebrow badge + Name + Role
  const tagFill = dark ? 'rgba(56, 189, 248, 0.12)' : 'rgba(9, 105, 218, 0.08)';
  const tagStroke = dark ? 'rgba(56, 189, 248, 0.30)' : 'rgba(9, 105, 218, 0.24)';
  parts.push(`<g class="fade" ${delay(0.08)}>
  <rect x="160" y="34" width="166" height="22" rx="11" fill="${tagFill}" stroke="${tagStroke}"/>
  <circle cx="173" cy="45" r="3.2" fill="${t.ok}" class="ping"/>
  <circle cx="173" cy="45" r="3.2" fill="${t.ok}"/>
  <text x="183" y="48.8" class="mono" font-size="9.5" font-weight="600" letter-spacing="0.9" fill="${t.accentText}">TRAINER CARD · LVL ${level}</text>
  <text x="160" y="95" class="sans" font-size="31" font-weight="700" fill="${t.text}" letter-spacing="-0.8">${esc(PROFILE.name)}</text>
  <text x="161" y="121" class="sans" font-size="13.8" font-weight="500" fill="${t.muted}" xml:space="preserve">${esc(PROFILE.role)}</text>
</g>`);

  // Right header: Alpine Expedition Party Mini-Card (x=556..812, y=30..140)
  const px0 = 556;
  const pw = 256;
  const py0 = 30;
  const partyColors = ['#38bdf8', '#e2e8f0', '#a855f7', '#f97316', '#60a5fa', '#7dd3fc'];
  const xpBarW = pw - 36;
  parts.push(`<g class="fade" ${delay(0.16)}>
  ${subPanel(t, px0, py0, pw, 110, 14)}
  <text x="${px0 + 18}" y="${py0 + 23}" class="mono" font-size="9.5" font-weight="600" letter-spacing="1.1" fill="${t.muted}">ALPINE PARTY</text>
  <text x="${px0 + pw - 18}" y="${py0 + 23}" class="mono" font-size="9.5" font-weight="600" fill="${t.accentText}" text-anchor="end">6 / 6 ACTIVE</text>
  ${partyColors.map((c, i) => partyBall(px0 + 31 + i * 38.5, py0 + 52, c)).join('\n  ')}
  <text x="${px0 + 18}" y="${py0 + 83}" class="mono" font-size="9" fill="${t.muted}">EXPEDITION XP</text>
  <text x="${px0 + pw - 18}" y="${py0 + 83}" class="mono" font-size="9" fill="${t.muted}" text-anchor="end">${fmt(s.total)} commits</text>
  <rect x="${px0 + 18}" y="${py0 + 91}" width="${xpBarW}" height="6" rx="3" fill="${dark ? 'rgba(139,168,208,0.14)' : 'rgba(15,33,56,0.09)'}"/>
  <rect x="${px0 + 18}" y="${py0 + 91}" width="${Math.round(xpBarW * xpPct)}" height="6" rx="3" fill="url(#auroraGrad)" class="barGrow"/>
</g>`);

  // --- Main two-column Bento grid
  const top = 162;
  const L0 = 28;
  const L1 = 540;
  const R0 = 556;
  const R1 = W - 28; // 812 (width = 256)

  // LEFT COLUMN: About me + Gear
  let ly = top;
  const bioLines = wrapText(BIO, 13.5, L1 - L0 - 40, 4);
  const focusColors = [t.accentText, '#a855f7', '#2ec4b6'];
  const focus = chipFlow(
    t,
    PROFILE.builds.map((b, i) => [b.replace(/^\w/, (ch) => ch.toUpperCase()), focusColors[i % focusColors.length]]),
    L0 + 20,
    L1 - 20,
    ly + 54 + bioLines.length * 21,
  );
  const aboutH = focus.y - ly + 18;
  parts.push(`<g class="fade" ${delay(0.26)}>
  ${subPanel(t, L0, ly, L1 - L0, aboutH)}
  ${sectionHeader(t, L0 + 20, ly + 31, 'About me', t.accentText, 'BIO', L1 - 20)}
  ${bioLines.map((line, i) => `<text x="${L0 + 20}" y="${ly + 57 + i * 21}" class="sans" font-size="13.5" fill="${t.text}">${esc(line)}</text>`).join('\n  ')}
  ${focus.svg}
</g>`);
  ly += aboutH + 14;

  // Gear panel
  const catAccents = ['#58a6ff', '#38bdf8', '#3fb950', '#f0883e', '#a855f7'];
  const gearParts = [];
  let gy = ly + 52;
  STACK.forEach(([group, items], idx) => {
    const catCol = catAccents[idx % catAccents.length];
    if (idx > 0) {
      gearParts.push(`<line x1="${L0 + 20}" y1="${gy - 16}" x2="${L1 - 20}" y2="${gy - 16}" stroke="${dark ? 'rgba(139,168,208,0.10)' : 'rgba(15,33,56,0.07)'}"/>`);
    }
    gearParts.push(`<circle cx="${L0 + 23.5}" cy="${gy - 3.5}" r="2.8" fill="${catCol}"/>
<text x="${L0 + 32}" y="${gy}" class="mono" font-size="10" font-weight="600" fill="${t.muted}" letter-spacing="1.1">${esc(group.toUpperCase())}</text>`);
    const flow = chipFlow(
      t,
      items.map(([label, light, darkC]) => [label, dark ? darkC ?? light : light]),
      L0 + 20,
      L1 - 20,
      gy + 8,
    );
    gearParts.push(flow.svg);
    gy = flow.y + 24;
  });
  const gearH = gy - ly - 6;
  const toolCount = STACK.reduce((n, [, i]) => n + i.length, 0);
  parts.push(`<g class="fade" ${delay(0.34)}>
  ${subPanel(t, L0, ly, L1 - L0, gearH)}
  ${sectionHeader(t, L0 + 20, ly + 31, 'Gear', '#2ec4b6', `${toolCount} tools`, L1 - 20)}
  ${gearParts.join('\n  ')}
</g>`);
  const leftEnd = ly + gearH;

  // RIGHT COLUMN: Gym Badges + 2x2 Stats Bento + Top Languages Bars
  let ry = top;

  // 1) Gym Badges Panel
  const badges = [
    ['streak', `${s.current}d streak`],
    ['polyglot', `${s.langs.length} langs`],
    ['builder', `${s.repos} repos`],
    ['summit', `peak ${s.peak}`],
  ];
  const badgePanelH = 124;
  const badgeItems = badges.map(([kind, label], i) => {
    const bx = R0 + 18 + i * 56.5;
    const by = ry + 48;
    const tint = BADGE_META[kind].tint;
    return `<g class="fade" ${delay(0.42 + i * 0.06)}>
  <rect x="${bx + 0.5}" y="${by + 0.5}" width="48" height="48" rx="12" fill="${hexRgba(tint, dark ? 0.12 : 0.09)}" stroke="${hexRgba(tint, dark ? 0.35 : 0.28)}"/>
  <g transform="translate(${bx + 4.5} ${by + 4.5})">${BADGE[kind](t)}</g>
  <text x="${bx + 24.5}" y="${by + 63}" class="mono" font-size="9" font-weight="600" fill="${t.muted}" text-anchor="middle">${esc(label)}</text>
</g>`;
  }).join('\n  ');

  parts.push(`<g class="fade" ${delay(0.38)}>
  ${subPanel(t, R0, ry, R1 - R0, badgePanelH)}
  ${sectionHeader(t, R0 + 18, ry + 30, 'Badges', '#f0883e', `${badges.length} earned`, R1 - 18)}
  ${badgeItems}
</g>`);
  ry += badgePanelH + 14;

  // 2) 2x2 Live Stats Bento Grid
  const statTiles = [
    ['CONTRIBUTIONS', fmt(s.total), '#3fb950'],
    ['REPOSITORIES', fmt(s.repos), '#58a6ff'],
    ['BEST STREAK', `${fmt(s.longest)}d`, '#f0883e'],
    ['STARS', fmt(s.stars), '#eab308'],
  ];
  const tileW = 121;
  const tileH = 66;
  const statGridSvg = statTiles.map(([lbl, val, accent], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const tx = R0 + col * (tileW + 14);
    const ty = ry + row * (tileH + 12);
    return `<g class="fade" ${delay(0.46 + i * 0.05)}>
  ${subPanel(t, tx, ty, tileW, tileH, 12)}
  <rect x="${tx + 14}" y="${ty + 13}" width="18" height="3" rx="1.5" fill="${accent}"/>
  <text x="${tx + 14}" y="${ty + 40}" class="sans" font-size="22" font-weight="700" fill="${t.text}" letter-spacing="-0.5">${esc(val)}</text>
  <text x="${tx + 14}" y="${ty + 55}" class="mono" font-size="8.8" font-weight="600" letter-spacing="0.8" fill="${t.muted}">${esc(lbl)}</text>
</g>`;
  }).join('\n  ');
  parts.push(statGridSvg);
  ry += tileH * 2 + 12 + 14;

  // 3) Top Languages Panel (stretches neatly to align with bottom of left column!)
  const langMinH = 54 + Math.min(5, s.langs.length) * 44 + 14;
  const langH = Math.max(langMinH, leftEnd - ry);
  const barW = R1 - R0 - 72;
  const langRows = s.langs.slice(0, 5).map((lang, i) => {
    const lyRow = ry + 54 + i * 44;
    const color = lang.color ?? t.muted;
    const hex = color.replace('#', '');
    const lum = hex.length === 6 ? (0.299 * parseInt(hex.slice(0, 2), 16) + 0.587 * parseInt(hex.slice(2, 4), 16) + 0.114 * parseInt(hex.slice(4, 6), 16)) / 255 : 0;
    const initials = lang.name === 'Other' ? '…' : lang.name.replace(/[^A-Za-z+#]/g, '').slice(0, 2);
    const fillW = Math.max(6, Math.round(barW * Math.min(1, lang.pct)));
    const pctStr = `${(lang.pct * 100).toFixed(1)}%`;
    return `<g class="fade" ${delay(0.56 + i * 0.06)}>
  <rect x="${R0 + 18}" y="${lyRow}" width="28" height="28" rx="8" fill="${color}"/>
  <text x="${R0 + 32}" y="${lyRow + 18}" class="sans" font-size="10.5" font-weight="700" text-anchor="middle" style="fill:${lum > 0.6 ? '#1f2328' : '#ffffff'}">${esc(initials)}</text>
  <text x="${R0 + 54}" y="${lyRow + 11.5}" class="sans" font-size="12.5" font-weight="600" fill="${t.text}">${esc(lang.name)}</text>
  <text x="${R1 - 18}" y="${lyRow + 11.5}" class="mono" font-size="11" font-weight="600" fill="${t.muted}" text-anchor="end">${pctStr}</text>
  <rect x="${R0 + 54}" y="${lyRow + 20}" width="${barW}" height="5.5" rx="2.75" fill="${dark ? 'rgba(139,168,208,0.14)' : 'rgba(15,33,56,0.09)'}"/>
  <rect x="${R0 + 54}" y="${lyRow + 20}" width="${fillW}" height="5.5" rx="2.75" fill="${color}" class="barGrow" style="animation-delay:${(0.55 + i * 0.08).toFixed(2)}s"/>
</g>`;
  }).join('\n  ');

  parts.push(`<g class="fade" ${delay(0.52)}>
  ${subPanel(t, R0, ry, R1 - R0, langH)}
  ${sectionHeader(t, R0 + 18, ry + 30, 'Top languages', '#a855f7', `${s.langs.length} total`, R1 - 18)}
  ${langRows}
</g>`);

  const colEnd = Math.max(leftEnd, ry + langH);
  const H = colEnd + 28;

  const bgGrad = dark
    ? `<linearGradient id="bgCard" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0b1322"/><stop offset="55%" stop-color="#0d121c"/><stop offset="100%" stop-color="#0b1018"/></linearGradient>`
    : `<linearGradient id="bgCard" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f7fbff"/><stop offset="55%" stop-color="#ffffff"/><stop offset="100%" stop-color="#f4f8fd"/></linearGradient>`;

  const auroraGlow = dark
    ? `<radialGradient id="topGlow" cx="78%" cy="6%" r="52%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.16"/><stop offset="45%" stop-color="#a855f7" stop-opacity="0.08"/><stop offset="100%" stop-color="#0d1117" stop-opacity="0"/></radialGradient>`
    : `<radialGradient id="topGlow" cx="78%" cy="6%" r="52%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.14"/><stop offset="45%" stop-color="#818cf8" stop-opacity="0.06"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></radialGradient>`;

  const body = `<defs>
  <clipPath id="card"><rect width="${W}" height="${H}" rx="16"/></clipPath>
  <clipPath id="avClip"><rect x="28" y="30" width="110" height="110" rx="18"/></clipPath>
  ${bgGrad}
  ${auroraGlow}
  <linearGradient id="auroraGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#38bdf8"/>
    <stop offset="45%" stop-color="#818cf8"/>
    <stop offset="75%" stop-color="#a855f7"/>
    <stop offset="100%" stop-color="#2ec4b6"/>
  </linearGradient>
</defs>
<g clip-path="url(#card)">
  <rect width="${W}" height="${H}" fill="url(#bgCard)"/>
  <rect width="${W}" height="${H}" fill="url(#topGlow)"/>
  <rect x="0" y="0" width="${W}" height="3.5" fill="url(#auroraGrad)"/>
  ${parts.join('\n  ')}
</g>
<rect x="1.5" y="1.5" width="${W - 3}" height="${H - 3}" rx="15" fill="none" stroke="rgba(255,255,255,${dark ? '0.06' : '0.5'})"/>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="${t.border}"/>`;

  const style = `
  .barGrow{transform-box:fill-box;transform-origin:left;animation:barGrow 1.0s cubic-bezier(.2,.7,.2,1) both .35s}
  @keyframes barGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  .ping{transform-box:fill-box;transform-origin:center;animation:ping 2.2s cubic-bezier(0,0,.2,1) infinite}
  @keyframes ping{0%{transform:scale(1);opacity:.9}78%,100%{transform:scale(2.6);opacity:0}}
  .flick{transform-box:fill-box;transform-origin:bottom;animation:flick .85s ease-in-out infinite alternate}
  @keyframes flick{to{transform:scale(.93,1.07)}}
  .stack{animation:stack 2.4s ease-in-out infinite}
  @keyframes stack{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}`;

  const title =
    `${PROFILE.name}. ${BIO} ` +
    `Badges: ${badges.map((b) => b[1]).join(', ')}. ${s.repos} repositories, ${s.total} contributions, longest streak ${s.longest} days, ${s.stars} stars. ` +
    `Top languages: ${s.langs.slice(0, 5).map((l) => `${l.name} ${(l.pct * 100).toFixed(1)}%`).join(', ')}. ` +
    `Gear: ${STACK.map(([g, items]) => `${g}: ${items.map((i) => i[0]).join(', ')}`).join('. ')}.`;
  return svg({ h: H, title, body, style });
}

// ---------------------------------------------------------------- recent activity list
export function activityHeader(t, twoWeeks) {
  const H = 46;
  const body = `<text x="4" y="30" class="sans" font-size="17" font-weight="600" fill="${t.text}">Recent activity</text>
<text x="${W - 4}" y="30" class="sans" font-size="14.5" fill="${t.muted}" text-anchor="end">${fmt(twoWeeks)} contributions past 2 weeks</text>
<line x1="0" y1="44.5" x2="${W}" y2="44.5" stroke="${t.border}"/>`;
  return svg({ h: H, title: `Recent activity: ${twoWeeks} contributions in the past 2 weeks.`, body });
}

export function activityRow(t, repo) {
  const H = 96;
  const dark = t.name === 'dark';
  const display = repo.name.replace(/[_-]+/g, ' ').trim();
  const name = wrapText(display, 16, 470, 1)[0];
  const desc = repo.description ? wrapText(repo.description, 12.5, 470, 1)[0] : 'No description yet.';
  const lang = repo.primaryLanguage;
  const langColor = lang?.color ?? t.muted;
  const langChipW = lang ? Math.round(textWidth(lang.name, 11.5) + 28) : 0;
  const body = `${card(t, H)}
<rect x="18.5" y="16.5" width="63" height="63" rx="13" fill="${t.panel}" stroke="${t.border}"/>
<g transform="translate(28 26) scale(1)">${projectIcon(t, repo.name)}</g>
<text x="100" y="38" class="sans" font-size="16" font-weight="600" fill="${t.text}">${esc(name)}</text>
<text x="100" y="58" class="sans" font-size="12.5" fill="${t.muted}"${repo.description ? '' : ' font-style="italic"'}>${esc(desc)}</text>
${lang ? `<rect x="100" y="66" width="${langChipW}" height="20" rx="10" fill="${hexRgba(langColor, dark ? 0.14 : 0.09)}" stroke="${hexRgba(langColor, dark ? 0.34 : 0.28)}"/>
<circle cx="111" cy="76" r="3.6" fill="${langColor}"/><text x="119" y="79.8" class="sans" font-size="11.5" font-weight="500" fill="${t.text}">${esc(lang.name)}</text>` : ''}
<text x="${W - 22}" y="42" class="sans" font-size="12.5" fill="${t.muted}" text-anchor="end">★ ${fmt(repo.stargazerCount)} on record</text>
<text x="${W - 22}" y="61" class="sans" font-size="12.5" fill="${t.muted}" text-anchor="end">last updated ${esc(shortDate(repo.pushedAt))}</text>
<text x="${W - 22}" y="81" class="mono" font-size="11" font-weight="600" fill="${t.accentText}" text-anchor="end">view repo →</text>`;
  const style = `
  .win{animation:win 3s steps(1) infinite}@keyframes win{50%{fill:${t.border}}}
  .wobble{transform-box:fill-box;transform-origin:bottom;animation:wob 2.4s ease-in-out infinite}
  @keyframes wob{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
  .dot{transform-box:fill-box;transform-origin:center;animation:dot 1.2s ease-in-out infinite}
  @keyframes dot{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-4px)}}`;
  return svg({ h: H, title: `${display}. ${desc}${lang ? ` ${lang.name}.` : ''} Last updated ${shortDate(repo.pushedAt)}.`, body, style });
}
