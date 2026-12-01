// Minimalist, modern profile card & activity list for github.com/NgimaGS.
// Rebuilt every 2 hours by .github/workflows/build-cards.yml into the `output` branch.
import { W, esc, svg, delay, card, textWidth } from './theme.mjs';
import { wrapText, projectIcon } from './live-cards.mjs';
import { PROFILE, BIO, STACK } from './content.mjs';
import { AVATAR_JPEG_B64 } from './avatar-data.mjs';

const fmt = (n) => n.toLocaleString('en-US');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDate = (iso) => {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};

// Minimalist monochrome pill with tiny brand indicator dot
function pill(t, x, y, label, dotColor) {
  const dark = t.name === 'dark';
  const w = Math.round(textWidth(label, 11.5) + 30);
  const fill = dark ? '#141922' : '#f8fafc';
  const stroke = dark ? '#262d3a' : '#e2e8f0';
  return {
    w,
    svg: `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="24" rx="7" fill="${fill}" stroke="${stroke}"/>
<circle cx="${x + 11.5}" cy="${y + 12.5}" r="3" fill="${dotColor}"/>
<text x="${x + 20.5}" y="${y + 16.3}" class="sans" font-size="11.5" font-weight="500" fill="${t.text}">${esc(label)}</text>`,
  };
}

function pillFlow(t, items, x0, x1, y0) {
  let x = x0;
  let y = y0;
  const parts = [];
  for (const [label, color] of items) {
    const probe = Math.round(textWidth(label, 11.5) + 30);
    if (x + probe > x1) {
      x = x0;
      y += 30;
    }
    const p = pill(t, x, y, label, color);
    parts.push(p.svg);
    x += p.w + 6;
  }
  return { svg: parts.join('\n'), y: y + 24 };
}

// Crisp minimal monochrome outline icons (14x14)
const MINI_ICON = {
  flame: (c) => `<path d="M7.2 1.5 C9.8 4.2 10.6 6.4 9.8 8.9 C9.2 10.8 8.0 11.8 7 11.8 C5.0 11.8 3.6 10.4 3.6 8.4 C3.6 6.5 5.2 5.4 5.7 3.4 C6.4 4.7 6.8 5.2 7.4 5.5 C7.8 4.2 7.6 2.8 7.2 1.5 Z" fill="none" stroke="${c}" stroke-width="1.25" stroke-linejoin="round"/>`,
  peak:  (c) => `<path d="M1.8 11.5 L5.8 4.2 L8.3 8.2 L9.9 6.2 L12.4 11.5 Z" fill="none" stroke="${c}" stroke-width="1.25" stroke-linejoin="round"/>`,
  code:  (c) => `<path d="M4.8 4 L1.8 7 L4.8 10 M9.2 4 L12.2 7 L9.2 10 M7.8 2.8 L6.2 11.2" fill="none" stroke="${c}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/>`,
  star:  (c) => `<path d="M7 1.8 L8.6 5.0 L12.1 5.5 L9.5 8.0 L10.2 11.5 L7 9.8 L3.8 11.5 L4.5 8.0 L1.9 5.5 L5.4 5.0 Z" fill="none" stroke="${c}" stroke-width="1.2" stroke-linejoin="round"/>`,
};

// ---------------------------------------------------------------- minimalist profile panel
export function profileCard(t, s) {
  const dark = t.name === 'dark';
  const bg = dark ? '#0d1117' : '#ffffff';
  const hairline = dark ? '#21262d' : '#e5e9f0';
  const subText = dark ? '#c9d1d9' : '#334155';
  const labelCol = dark ? '#7d8590' : '#64748b';
  const subtleBg = dark ? '#131820' : '#f8fafc';

  const pad = 32;
  const parts = [];

  // --- 1. Clean Editorial Header (y = 28..116)
  const avSize = 72;
  const avX = pad;
  const avY = 28;
  parts.push(`<g class="fade" ${delay(0.05)}>
  <g clip-path="url(#avClip)">
    <image href="data:image/jpeg;base64,${AVATAR_JPEG_B64}" x="${avX}" y="${avY}" width="${avSize}" height="${avSize}" preserveAspectRatio="xMidYMid slice"/>
  </g>
  <rect x="${avX + 0.5}" y="${avY + 0.5}" width="${avSize - 1}" height="${avSize - 1}" rx="16" fill="none" stroke="${dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.12)'}"/>
  <text x="${avX + avSize + 20}" y="${avY + 33}" class="sans" font-size="25" font-weight="700" fill="${t.text}" letter-spacing="-0.6">${esc(PROFILE.name)}</text>
  <text x="${avX + avSize + 20}" y="${avY + 56}" class="sans" font-size="13.2" fill="${labelCol}" xml:space="preserve">${esc(PROFILE.role)}</text>
</g>`);

  // Right-aligned inline KPI metrics (quiet, scannable, hairline-separated)
  const kpis = [
    [fmt(s.total), 'Contributions'],
    [fmt(s.repos), 'Repos'],
    [`${fmt(s.longest)}d`, 'Best streak'],
    [fmt(s.peak), 'Peak week'],
  ];
  const kpiStep = 82;
  const kpiStart = W - pad - kpis.length * kpiStep + 18;
  kpis.forEach(([val, lbl], i) => {
    const kx = kpiStart + i * kpiStep;
    const sep = i > 0 ? `<line x1="${kx - 14}" y1="${avY + 18}" x2="${kx - 14}" y2="${avY + 54}" stroke="${hairline}"/>` : '';
    parts.push(`<g class="fade" ${delay(0.10 + i * 0.04)}>
  ${sep}
  <text x="${kx}" y="${avY + 34}" class="sans" font-size="20" font-weight="600" fill="${t.text}" letter-spacing="-0.4">${esc(val)}</text>
  <text x="${kx}" y="${avY + 52}" class="sans" font-size="11" fill="${labelCol}">${esc(lbl)}</text>
</g>`);
  });

  // Main horizontal divider under header
  const splitY = 124;
  parts.push(`<line x1="${pad}" y1="${splitY + 0.5}" x2="${W - pad}" y2="${splitY + 0.5}" stroke="${hairline}"/>`);

  // --- 2. Two-Column Architectural Layout (separated by a single vertical hairline)
  const divX = 548;
  const L0 = pad;
  const L1 = divX - 28;
  const R0 = divX + 28;
  const R1 = W - pad;

  // LEFT COLUMN: About + Tech Stack
  let ly = splitY + 30;
  const bioLines = wrapText(BIO, 13.5, L1 - L0, 4);
  const focusY = ly + 22 + bioLines.length * 21 + 6;
  const focus = pillFlow(
    t,
    PROFILE.builds.map((b) => [b.replace(/^\w/, (ch) => ch.toUpperCase()), t.accentText]),
    L0,
    L1,
    focusY,
  );
  parts.push(`<g class="fade" ${delay(0.18)}>
  <text x="${L0}" y="${ly}" class="mono" font-size="10.5" font-weight="600" letter-spacing="1.2" fill="${labelCol}">ABOUT</text>
  ${bioLines.map((line, i) => `<text x="${L0}" y="${ly + 24 + i * 21}" class="sans" font-size="13.5" fill="${subText}">${esc(line)}</text>`).join('\n  ')}
  ${focus.svg}
</g>`);

  ly = focus.y + 24;
  parts.push(`<line x1="${L0}" y1="${ly + 0.5}" x2="${L1}" y2="${ly + 0.5}" stroke="${hairline}"/>`);

  // Tech Stack
  ly += 28;
  const toolCount = STACK.reduce((n, [, i]) => n + i.length, 0);
  const stackParts = [
    `<text x="${L0}" y="${ly}" class="mono" font-size="10.5" font-weight="600" letter-spacing="1.2" fill="${labelCol}">STACK</text>`,
    `<text x="${L1}" y="${ly}" class="mono" font-size="10.5" fill="${labelCol}" text-anchor="end">${toolCount} tools</text>`,
  ];
  let gy = ly + 24;
  for (const [group, items] of STACK) {
    stackParts.push(`<text x="${L0}" y="${gy}" class="sans" font-size="11.5" font-weight="500" fill="${labelCol}">${esc(group)}</text>`);
    const flow = pillFlow(
      t,
      items.map(([label, light, darkC]) => [label, dark ? darkC ?? light : light]),
      L0,
      L1,
      gy + 8,
    );
    stackParts.push(flow.svg);
    gy = flow.y + 20;
  }
  parts.push(`<g class="fade" ${delay(0.26)}>\n  ${stackParts.join('\n  ')}\n</g>`);
  const leftEnd = gy - 12;

  // RIGHT COLUMN: Languages (single stacked bar + clean list) + Highlights
  let ry = splitY + 30;
  const topLangs = s.langs.slice(0, 5);
  const barW = R1 - R0;

  // Single refined multi-segment language bar (clipped to rounded track)
  const barY = ry + 16;
  let bx = R0;
  const segs = topLangs.map((lang, i) => {
    const segW = i === topLangs.length - 1 ? Math.max(0, R0 + barW - bx) : Math.max(3, Math.round(barW * lang.pct));
    const rect = `<rect x="${bx}" y="${barY}" width="${Math.max(0, segW - 1.5)}" height="7" fill="${lang.color ?? labelCol}"/>`;
    bx += segW;
    return rect;
  }).join('');

  const langList = topLangs.map((lang, i) => {
    const rowY = barY + 32 + i * 28;
    const color = lang.color ?? labelCol;
    const pctStr = `${(lang.pct * 100).toFixed(1)}%`;
    return `<g class="fade" ${delay(0.32 + i * 0.04)}>
  <circle cx="${R0 + 4.5}" cy="${rowY - 4}" r="3.8" fill="${color}"/>
  <text x="${R0 + 16}" y="${rowY}" class="sans" font-size="12.5" font-weight="500" fill="${t.text}">${esc(lang.name)}</text>
  <text x="${R1}" y="${rowY}" class="mono" font-size="11.5" fill="${labelCol}" text-anchor="end">${pctStr}</text>
</g>`;
  }).join('\n  ');

  parts.push(`<g class="fade" ${delay(0.24)}>
  <text x="${R0}" y="${ry}" class="mono" font-size="10.5" font-weight="600" letter-spacing="1.2" fill="${labelCol}">LANGUAGES</text>
  <text x="${R1}" y="${ry}" class="mono" font-size="10.5" fill="${labelCol}" text-anchor="end">${s.langs.length} used</text>
  <rect x="${R0}" y="${barY}" width="${barW}" height="7" rx="3.5" fill="${hairline}"/>
  <g clip-path="url(#langBarClip)" class="barGrow">${segs}</g>
  ${langList}
</g>`);

  ry = barY + 32 + topLangs.length * 28 + 8;
  parts.push(`<line x1="${R0}" y1="${ry + 0.5}" x2="${R1}" y2="${ry + 0.5}" stroke="${hairline}"/>`);

  // Minimalist Highlights rows (replaces heavy cartoon badges!)
  ry += 28;
  const highlights = [
    ['flame', 'Current streak', `${fmt(s.current)} day${s.current === 1 ? '' : 's'}`],
    ['peak',  'Peak week',      `${fmt(s.peak)} commits`],
    ['code',  'Languages',      `${fmt(s.langs.length)} active`],
    ['star',  'Total stars',    fmt(s.stars)],
  ];
  const hlRows = highlights.map(([icon, lbl, val], i) => {
    const hy = ry + 26 + i * 34;
    return `<g class="fade" ${delay(0.38 + i * 0.04)}>
  <rect x="${R0}" y="${hy - 17}" width="${barW}" height="28" rx="7" fill="${subtleBg}" stroke="${hairline}"/>
  <g transform="translate(${R0 + 9} ${hy - 10})">${MINI_ICON[icon](labelCol)}</g>
  <text x="${R0 + 30}" y="${hy + 0.5}" class="sans" font-size="12" fill="${labelCol}">${esc(lbl)}</text>
  <text x="${R1 - 10}" y="${hy + 0.5}" class="mono" font-size="11.5" font-weight="600" fill="${t.text}" text-anchor="end">${esc(val)}</text>
</g>`;
  }).join('\n  ');

  parts.push(`<g class="fade" ${delay(0.34)}>
  <text x="${R0}" y="${ry}" class="mono" font-size="10.5" font-weight="600" letter-spacing="1.2" fill="${labelCol}">HIGHLIGHTS</text>
  ${hlRows}
</g>`);

  const rightEnd = ry + 26 + highlights.length * 34;
  const colEnd = Math.max(leftEnd, rightEnd);
  const H = colEnd + 28;

  // Vertical hairline divider between Left and Right columns
  parts.push(`<line x1="${divX + 0.5}" y1="${splitY + 18}" x2="${divX + 0.5}" y2="${H - 28}" stroke="${hairline}"/>`);

  const body = `<defs>
  <clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath>
  <clipPath id="avClip"><rect x="${avX}" y="${avY}" width="${avSize}" height="${avSize}" rx="16"/></clipPath>
  <clipPath id="langBarClip"><rect x="${R0}" y="${barY}" width="${barW}" height="7" rx="3.5"/></clipPath>
</defs>
<g clip-path="url(#card)">
  <rect width="${W}" height="${H}" fill="${bg}"/>
  ${parts.join('\n  ')}
</g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="${t.border}"/>`;

  const style = `
  .barGrow{transform-box:fill-box;transform-origin:left;animation:barGrow .9s cubic-bezier(.2,.7,.2,1) both .25s}
  @keyframes barGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}`;

  const title =
    `${PROFILE.name}. ${BIO} ` +
    `${s.repos} repositories, ${s.total} contributions, current streak ${s.current} days, longest streak ${s.longest} days, peak week ${s.peak}, ${s.stars} stars. ` +
    `Top languages: ${topLangs.map((l) => `${l.name} ${(l.pct * 100).toFixed(1)}%`).join(', ')}. ` +
    `Stack: ${STACK.map(([g, items]) => `${g}: ${items.map((i) => i[0]).join(', ')}`).join('. ')}.`;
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
