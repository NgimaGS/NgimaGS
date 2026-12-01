// Game-profile style layout (original design): a profile panel with avatar, level and featured
// badge, an "about + gear" main column and a sidebar with status, badges, counts and top
// languages, plus a recent-activity list of projects. Rebuilt by the scheduled Action.
import { W, esc, svg, delay, card, textWidth } from './theme.mjs';
import { wrapText, projectIcon } from './live-cards.mjs';
import { PROFILE, BIO, STACK } from './content.mjs';

const f1 = (n) => n.toFixed(1);
const fmt = (n) => n.toLocaleString('en-US');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const shortDate = (iso) => {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};

/** Level from XP (= contributions in the last year): level n needs n² XP. */
export function levelFor(xp) {
  const level = Math.floor(Math.sqrt(xp));
  return { level, toNext: (level + 1) ** 2 - xp };
}

const panel = (t, x, y, w, h) =>
  `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="${h - 1}" rx="12" fill="${t.panel}" stroke="${t.border}"/>`;

function ring(cx, cy, r, pct, color, track, width = 3, cls = 'draw') {
  const len = 2 * Math.PI * r;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${track}" stroke-width="${width}"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"
  stroke-dasharray="${f1(len * Math.min(1, pct))} ${f1(len)}" transform="rotate(-90 ${cx} ${cy})" class="${cls}" style="--len:${f1(len)}"/>`;
}

// ---------------------------------------------------------------- avatar: fox face in a pine frame
function avatar(t, x, y, s) {
  const fur = '#f08c3c';
  const cream = '#fff4e6';
  const ink = '#131b2e';
  const sky = t.name === 'dark' ? '#14213a' : '#cfe1f4';
  const ridge = t.name === 'dark' ? '#22324f' : '#a9c1de';
  const pine = (px, py, flip) =>
    `<path d="M${px} ${py - 16} L${px + 7} ${py} L${px - 7} ${py} Z M${px + (flip ? -9 : 9)} ${py - 10} L${px + (flip ? -4 : 14)} ${py} L${px + (flip ? -14 : 4)} ${py} Z" fill="#2f6b4f"/>`;
  return `<g transform="translate(${x} ${y})">
  <defs><clipPath id="av"><rect width="${s}" height="${s}" rx="16"/></clipPath></defs>
  <g clip-path="url(#av)">
    <rect width="${s}" height="${s}" fill="${sky}"/>
    <path d="M0 ${s * 0.78} L${s * 0.28} ${s * 0.5} L${s * 0.45} ${s * 0.64} L${s * 0.7} ${s * 0.38} L${s} ${s * 0.7} V${s} H0 Z" fill="${ridge}"/>
    <g transform="translate(${s / 2} ${s * 0.6}) scale(${(s / 150).toFixed(3)}) translate(-140 -150)">
      <path d="M100 124 L94 70 L132 104 Z" fill="${fur}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M180 124 L186 70 L148 104 Z" fill="${fur}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M104 112 L101 82 L122 102 Z M176 112 L179 82 L158 102 Z" fill="#3a2618"/>
      <path d="M90 140 Q94 102 140 98 Q186 102 190 140 Q184 166 140 184 Q96 166 90 140 Z" fill="${fur}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M110 152 Q140 140 170 152 Q162 174 140 182 Q118 174 110 152 Z" fill="${cream}"/>
      <ellipse cx="140" cy="158" rx="6" ry="4.5" fill="${ink}"/>
      <path d="M134 168 q6 5 12 0" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
      <g class="blink"><ellipse cx="118" cy="134" rx="5" ry="6" fill="${ink}"/><ellipse cx="162" cy="134" rx="5" ry="6" fill="${ink}"/></g>
      <circle cx="116" cy="132" r="1.6" fill="#fff"/><circle cx="160" cy="132" r="1.6" fill="#fff"/>
      <circle cx="106" cy="150" r="6" fill="#ff8fa3" opacity="0.7"/><circle cx="174" cy="150" r="6" fill="#ff8fa3" opacity="0.7"/>
    </g>
  </g>
  <rect x="1" y="1" width="${s - 2}" height="${s - 2}" rx="15" fill="none" stroke="${t.accentText}" stroke-width="2"/>
  ${pine(10, 22, false)}${pine(s - 10, 22, true)}${pine(10, s + 4, false)}${pine(s - 10, s + 4, true)}
</g>`;
}

// ---------------------------------------------------------------- badges (original icons, 40x40)
const BADGE = {
  streak: () => `<path d="M20 6 C28 14 30 20 28 27 C26 33 22 35 20 35 C14 35 10 31 10 25 C10 19 15 16 16 10 C18 14 19 16 21 17 C22 13 21 9 20 6 Z" fill="#f0883e" class="flick"/>
<path d="M20 19 C24 23 25 27 23 30 C22 32 21 33 20 33 C17 33 15 31 15 28 C15 25 18 23 18 20 C19 22 20 22 20 19 Z" fill="#ffd86b"/>`,
  polyglot: (t) => `<circle cx="20" cy="20" r="13" fill="none" stroke="${t.accentText}" stroke-width="2.4"/>
<ellipse cx="20" cy="20" rx="6" ry="13" fill="none" stroke="${t.accentText}" stroke-width="2"/><line x1="7" y1="20" x2="33" y2="20" stroke="${t.accentText}" stroke-width="2"/>`,
  builder: () => `<rect x="8" y="22" width="12" height="12" rx="2" fill="#a371f7"/><rect x="21" y="22" width="12" height="12" rx="2" fill="#58a6ff"/>
<rect x="14" y="9" width="12" height="12" rx="2" fill="#3fb950" class="stack"/>`,
  summit: (t) => `<path d="M5 34 L18 12 L24 22 L28 17 L36 34 Z" fill="${t.muted}"/><path d="M18 12 L22 19 L19 18 L17 21 L15 18 Z" fill="#ffffff"/>
<line x1="18" y1="12" x2="18" y2="4" stroke="${t.text}" stroke-width="1.5"/><path d="M18 4 L25 6 L18 8 Z" fill="#e5534b"/>`,
};

function chip(t, x, y, label, color) {
  const w = Math.round(textWidth(label, 12) + 34);
  return {
    w,
    svg: `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="25" rx="12.5" fill="${t.card}" stroke="${t.border}"/>
<circle cx="${x + 13}" cy="${y + 13}" r="4" fill="${color}"/>
<text x="${x + 23}" y="${y + 17.2}" class="sans" font-size="12" font-weight="500" fill="${t.text}">${esc(label)}</text>`,
  };
}

/** Lays chips out left-to-right inside [x0, x1], wrapping as needed. Returns svg and next y. */
function chipFlow(t, items, x0, x1, y0) {
  let x = x0;
  let y = y0;
  const parts = [];
  for (const [label, color] of items) {
    const probe = Math.round(textWidth(label, 12) + 34);
    if (x + probe > x1) {
      x = x0;
      y += 32;
    }
    const c = chip(t, x, y, label, color);
    parts.push(c.svg);
    x += c.w + 7;
  }
  return { svg: parts.join('\n'), y: y + 26 };
}

// ---------------------------------------------------------------- profile panel
export function profileCard(t, s) {
  const dark = t.name === 'dark';
  const { level, toNext } = levelFor(s.total);
  const tier = [t.accentText, '#e5534b', '#f0883e', '#d4a72c', '#3fb950', '#a371f7'][Math.min(5, Math.floor(level / 10))];
  const parts = [];

  // --- header
  parts.push(avatar(t, 28, 26, 116));
  const status = s.today > 0
    ? { label: 'Currently active', sub: `${fmt(s.today)} contribution${s.today === 1 ? '' : 's'} today`, color: t.ok }
    : { label: 'Away', sub: s.daysSinceActive == null ? 'No recent activity' : `Last active ${s.daysSinceActive} day${s.daysSinceActive === 1 ? '' : 's'} ago`, color: t.muted };
  parts.push(`<g class="fade" ${delay(0.1)}>
  <text x="168" y="66" class="sans" font-size="30" font-weight="700" fill="${t.text}" letter-spacing="-0.5">${esc(PROFILE.name)}</text>
  <text x="170" y="92" class="sans" font-size="14" fill="${t.muted}" xml:space="preserve">${esc(PROFILE.role)}</text>
  <text x="170" y="114" class="mono" font-size="12" fill="${t.muted}">${esc(PROFILE.handle)}</text>
  <circle cx="175" cy="134" r="4.5" fill="${status.color}"/>${s.today > 0 ? `<circle cx="175" cy="134" r="4.5" fill="none" stroke="${status.color}" class="ping"/>` : ''}
  <text x="186" y="138.5" class="sans" font-size="13" font-weight="600" fill="${status.color}">${esc(status.label)}</text>
  <text x="${190 + textWidth(status.label, 13) + 4}" y="138.5" class="sans" font-size="12.5" fill="${t.muted}">· ${esc(status.sub)}</text>
</g>`);

  // level + featured badge (right of header)
  const lx = 580;
  parts.push(`<g class="fade" ${delay(0.2)}>
  <text x="${lx}" y="58" class="sans" font-size="24" fill="${t.text}">Level</text>
  ${ring(lx + 98, 50, 17, 1, tier, t.border, 2.5)}
  <text x="${lx + 98}" y="55.5" class="sans" font-size="15" font-weight="600" fill="${t.text}" text-anchor="middle">${level}</text>
  ${panel(t, lx, 76, 236, 62)}
  <g transform="translate(${lx + 12} 87)">${BADGE.summit(t)}</g>
  <text x="${lx + 62}" y="102" class="sans" font-size="13.5" font-weight="600" fill="${t.text}">Summit Seeker</text>
  <text x="${lx + 62}" y="121" class="sans" font-size="12" fill="${t.muted}">${fmt(s.total)} XP · ${fmt(toNext)} XP to level ${level + 1}</text>
</g>`);

  // --- columns
  const top = 172;
  const L0 = 28;
  const L1 = 548;
  const R0 = 568;
  const R1 = W - 28;

  // left: about + gear
  let ly = top;
  const bioLines = wrapText(BIO, 13.5, L1 - L0 - 40, 4);
  const focus = chipFlow(t, PROFILE.builds.map((b) => [b.replace(/^\w/, (ch) => ch.toUpperCase()), t.accentText]), L0 + 20, L1 - 20, ly + 56 + bioLines.length * 20);
  const aboutH = focus.y - ly + 18;
  parts.push(`<g class="fade" ${delay(0.3)}>${panel(t, L0, ly, L1 - L0, aboutH)}
  <text x="${L0 + 20}" y="${ly + 32}" class="sans" font-size="16" font-weight="600" fill="${t.accentText}">About me</text>
  ${bioLines.map((line, i) => `<text x="${L0 + 20}" y="${ly + 58 + i * 20}" class="sans" font-size="13.5" fill="${t.text}">${esc(line)}</text>`).join('')}
  ${focus.svg}</g>`);
  ly += aboutH + 14;

  const gearParts = [];
  let gy = ly + 50;
  for (const [group, items] of STACK) {
    gearParts.push(`<text x="${L0 + 20}" y="${gy}" class="mono" font-size="10.5" fill="${t.muted}" letter-spacing="1.1">${esc(group.toUpperCase())}</text>`);
    const flow = chipFlow(t, items.map(([label, light, darkC]) => [label, dark ? darkC ?? light : light]), L0 + 20, L1 - 20, gy + 8);
    gearParts.push(flow.svg);
    gy = flow.y + 24;
  }
  const gearH = gy - ly - 6;
  parts.push(`<g class="fade" ${delay(0.4)}>${panel(t, L0, ly, L1 - L0, gearH)}
  <text x="${L0 + 20}" y="${ly + 32}" class="sans" font-size="16" font-weight="600" fill="${t.accentText}">Gear</text>
  <text x="${L1 - 20}" y="${ly + 32}" class="sans" font-size="13" fill="${t.muted}" text-anchor="end">${STACK.reduce((n, [, i]) => n + i.length, 0)} tools</text>
  ${gearParts.join('\n')}</g>`);
  const leftEnd = ly + gearH;

  // right: sidebar
  const side = [];
  let ry = top + 36;
  const badges = [
    ['streak', `${s.current}d streak`],
    ['polyglot', `${s.langs.length} langs`],
    ['builder', `${s.repos} repos`],
    ['summit', `peak ${s.peak}`],
  ];
  side.push(`<text x="${R0 + 20}" y="${ry}" class="sans" font-size="13" fill="${t.text}">Badges <tspan font-size="18" fill="${t.muted}">${badges.length}</tspan></text>`);
  ry += 14;
  badges.forEach(([kind, label], i) => {
    const bx = R0 + 20 + i * 54;
    side.push(`<g class="fade" ${delay(0.5 + i * 0.08)}><rect x="${bx + 0.5}" y="${ry + 0.5}" width="45" height="45" rx="10" fill="${t.card}" stroke="${t.border}"/>
<g transform="translate(${bx + 2.5} ${ry + 2.5})">${BADGE[kind](t)}</g>
<text x="${bx + 23}" y="${ry + 60}" class="mono" font-size="9.5" fill="${t.muted}" text-anchor="middle">${esc(label)}</text></g>`);
  });
  ry += 94;
  const counts = [
    ['Repositories', s.repos],
    ['Contributions', s.total],
    ['Longest streak', s.longest],
    ['Stars', s.stars],
  ];
  counts.forEach(([label, value]) => {
    side.push(`<text x="${R0 + 20}" y="${ry}" class="sans" font-size="13" fill="${t.text}">${esc(label)} <tspan font-size="18" fill="${t.muted}" dx="4">${fmt(value)}</tspan></text>`);
    ry += 30;
  });
  ry += 12;
  side.push(`<text x="${R0 + 20}" y="${ry}" class="sans" font-size="13" fill="${t.text}">Top languages <tspan font-size="18" fill="${t.muted}" dx="4">${s.langs.length}</tspan></text>`);
  ry += 16;
  s.langs.slice(0, 5).forEach((lang, i) => {
    const color = lang.color ?? t.muted;
    const hex = color.replace('#', '');
    const lum = hex.length === 6 ? (0.299 * parseInt(hex.slice(0, 2), 16) + 0.587 * parseInt(hex.slice(2, 4), 16) + 0.114 * parseInt(hex.slice(4, 6), 16)) / 255 : 0;
    const initials = lang.name === 'Other' ? '…' : lang.name.replace(/[^A-Za-z+#]/g, '').slice(0, 2);
    side.push(`<g class="fade" ${delay(0.6 + i * 0.07)}>
  <rect x="${R0 + 20}" y="${ry}" width="30" height="30" rx="7" fill="${color}"/>
  <text x="${R0 + 35}" y="${ry + 19.5}" class="sans" font-size="11" font-weight="700" fill="#ffffff" text-anchor="middle" fill-opacity="1" style="fill:${lum > 0.6 ? '#1f2328' : '#ffffff'}">${esc(initials)}</text>
  <text x="${R0 + 60}" y="${ry + 13}" class="sans" font-size="12.5" fill="${t.text}">${esc(lang.name)}</text>
  <text x="${R0 + 60}" y="${ry + 27}" class="sans" font-size="11" fill="${t.muted}">${(lang.pct * 100).toFixed(1)}% of code</text>
  ${ring(R1 - 36, ry + 15, 13, lang.pct, color, t.border, 2.6)}
  <text x="${R1 - 36}" y="${ry + 19}" class="sans" font-size="10" font-weight="600" fill="${t.text}" text-anchor="middle">${Math.round(lang.pct * 100)}</text>
</g>`);
    ry += 40;
  });
  const rightEnd = ry + 4;
  const colEnd = Math.max(leftEnd, rightEnd);
  parts.push(`<g class="fade" ${delay(0.45)}>${panel(t, R0, top, R1 - R0, colEnd - top)}</g>`);
  parts.push(side.join('\n'));

  const H = colEnd + 28;
  const body = `${card(t, H)}\n${parts.join('\n')}`;
  const style = `
  .draw{animation:draw 1.2s cubic-bezier(.2,.7,.2,1) both .3s}
  @keyframes draw{from{stroke-dasharray:0 var(--len)}}
  .blink{transform-box:fill-box;transform-origin:center;animation:blink 4s infinite}
  @keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
  .ping{transform-box:fill-box;transform-origin:center;animation:ping 2s cubic-bezier(0,0,.2,1) infinite}
  @keyframes ping{0%{transform:scale(1);opacity:.9}80%,100%{transform:scale(2.6);opacity:0}}
  .flick{transform-box:fill-box;transform-origin:bottom;animation:flick .8s ease-in-out infinite alternate}
  @keyframes flick{to{transform:scale(.94,1.06)}}
  .stack{animation:stack 2.4s ease-in-out infinite}
  @keyframes stack{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}`;
  const title =
    `${PROFILE.name}, level ${level} (${fmt(s.total)} XP). ${status.label}: ${status.sub}. ${BIO} ` +
    `Badges: ${badges.map((b) => b[1]).join(', ')}. ${s.repos} repositories, ${s.total} contributions, longest streak ${s.longest} days, ${s.stars} stars. ` +
    `Top languages: ${s.langs.slice(0, 5).map((l) => `${l.name} ${(l.pct * 100).toFixed(1)}%`).join(', ')}. ` +
    `Gear: ${STACK.map(([g, items]) => `${g}: ${items.map((i) => i[0]).join(', ')}`).join('. ')}.`;
  return svg({ h: H, title, body, style });
}

// ---------------------------------------------------------------- recent activity list
export function activityHeader(t, twoWeeks) {
  const H = 46;
  const body = `<text x="4" y="30" class="sans" font-size="17" fill="${t.text}">Recent activity</text>
<text x="${W - 4}" y="30" class="sans" font-size="15" fill="${t.muted}" text-anchor="end">${fmt(twoWeeks)} contributions past 2 weeks</text>
<line x1="0" y1="44.5" x2="${W}" y2="44.5" stroke="${t.border}"/>`;
  return svg({ h: H, title: `Recent activity: ${twoWeeks} contributions in the past 2 weeks.`, body });
}

export function activityRow(t, repo) {
  const H = 96;
  const display = repo.name.replace(/[_-]+/g, ' ').trim();
  const name = wrapText(display, 16, 470, 1)[0];
  const desc = repo.description ? wrapText(repo.description, 12.5, 470, 1)[0] : 'No description yet.';
  const lang = repo.primaryLanguage;
  const body = `${card(t, H)}
<rect x="18.5" y="16.5" width="63" height="63" rx="12" fill="${t.panel}" stroke="${t.border}"/>
<g transform="translate(28 26) scale(1)">${projectIcon(t, repo.name)}</g>
<text x="100" y="40" class="sans" font-size="16" font-weight="600" fill="${t.text}">${esc(name)}</text>
<text x="100" y="61" class="sans" font-size="12.5" fill="${t.muted}"${repo.description ? '' : ' font-style="italic"'}>${esc(desc)}</text>
${lang ? `<circle cx="105" cy="77" r="4.5" fill="${lang.color ?? t.muted}"/><text x="115" y="81" class="sans" font-size="12" fill="${t.text}">${esc(lang.name)}</text>` : ''}
<text x="${W - 22}" y="44" class="sans" font-size="12.5" fill="${t.muted}" text-anchor="end">★ ${fmt(repo.stargazerCount)} on record</text>
<text x="${W - 22}" y="63" class="sans" font-size="12.5" fill="${t.muted}" text-anchor="end">last updated ${esc(shortDate(repo.pushedAt))}</text>
<text x="${W - 22}" y="82" class="mono" font-size="11" fill="${t.accentText}" text-anchor="end">view repo →</text>`;
  const style = `
  .win{animation:win 3s steps(1) infinite}@keyframes win{50%{fill:${t.border}}}
  .wobble{transform-box:fill-box;transform-origin:bottom;animation:wob 2.4s ease-in-out infinite}
  @keyframes wob{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
  .dot{transform-box:fill-box;transform-origin:center;animation:dot 1.2s ease-in-out infinite}
  @keyframes dot{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-4px)}}`;
  return svg({ h: H, title: `${display}. ${desc}${lang ? ` ${lang.name}.` : ''} Last updated ${shortDate(repo.pushedAt)}.`, body, style });
}
