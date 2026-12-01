// Cards rebuilt by the scheduled Action from live GitHub data:
// the contributions mountain range, the fox status strip, and project cards.
import { W, esc, svg, delay, card, titleBar, textWidth } from './theme.mjs';
import { SCENE, fox, sleepingFox, hikerFigure } from './scene.mjs';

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
    ? Array.from({ length: 18 }, (_, i) => `<circle cx="${40 + ((i * 97) % 760)}" cy="${56 + ((i * 53) % 70)}" r="${i % 3 ? 0.8 : 1.3}" fill="#ffffff" class="tw" style="animation-delay:-${(i * 0.7) % 4}s"/>`).join('')
    : '';

  const body = `${card(t, H)}
<g clip-path="url(#card)">
  <rect x="0" y="41" width="${W}" height="${H - 41}" fill="${c.sky}"/>
  ${sky}
  <g class="rise"><path d="${area(back)}" fill="${night ? '#1f2f4b' : c.far}" opacity="${night ? 1 : 0.7}"/><path d="${area(front)}" fill="${night ? '#34507a' : c.mid}"/>${caps}</g>
  <rect x="0" y="${base}" width="${W}" height="${H - base}" fill="${c.near}"/>
</g>
${titleBar(t, 'trail.log', `highest week · ${fmt(peak)} contributions`)}
<g class="fade" ${delay(1.1)}>
  <line x1="${f1(hx + 2)}" y1="${f1(hy - 1)}" x2="${f1(hx + 2)}" y2="${f1(hy - 22)}" stroke="${c.hiker}" stroke-width="1.4"/>
  <g transform="translate(${f1(hx + 2)} ${f1(hy - 22)})"><path d="M0 0 L14 4 L0 8 Z" fill="${c.accent}"><animateTransform attributeName="transform" type="skewY" values="0;10;0;-8;0" dur="1.4s" repeatCount="indefinite"/></path></g>
  <g transform="translate(${f1(hx - 8)} ${f1(hy + 1)}) scale(1.6)">${hikerFigure(c, night)}</g>
</g>
<text x="${x0}" y="${H - 14}" class="mono" font-size="11" fill="${night ? '#9fb0c8' : '#e6edf3'}">12 months ago</text>
<text x="${x1}" y="${H - 14}" class="mono" font-size="11" fill="${night ? '#9fb0c8' : '#e6edf3'}" text-anchor="end">this week</text>`;
  const style = `
  .rise{transform-box:fill-box;transform-origin:bottom;animation:rise 1.1s cubic-bezier(.2,.7,.2,1) both}
  @keyframes rise{from{transform:scaleY(0)}}
  .tw{animation:tw 3s ease-in-out infinite}@keyframes tw{0%,100%{opacity:.9}50%{opacity:.2}}`;
  const title = `Contributions over the last 12 months drawn as a mountain range. The highest peak is ${fmt(peak)} contributions in one week, where a hiker plants a flag.`;
  return svg({ h: H, title, body, style });
}

// ---------------------------------------------------------------- fox status strip
export function foxStatusCard(t, today, checkedAt) {
  const c = SCENE[t.name];
  const H = 92;
  const awake = today > 0;
  const title = awake ? 'The fox is awake' : 'The fox is napping';
  const sub = awake
    ? `${fmt(today)} contribution${today === 1 ? '' : 's'} today. Keep it up.`
    : 'No contributions yet today. One commit wakes it up.';
  const figure = awake
    ? `<g transform="translate(58 70) scale(2.7)">${fox()}</g>
<g class="spark" fill="${t.accentText}"><path d="M96 26 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z"/></g>`
    : `<g transform="translate(40 70) scale(2.5)">${sleepingFox(0, 0, c)}</g>`;
  const body = `${card(t, H)}
${figure}
<text x="124" y="42" class="sans" font-size="17" font-weight="700" fill="${t.text}">${esc(title)}</text>
<text x="124" y="66" class="sans" font-size="13.5" fill="${t.muted}">${esc(sub)}</text>
<text x="${W - 24}" y="56" class="mono" font-size="11" fill="${t.muted}" text-anchor="end">checked ${esc(checkedAt)} UTC</text>`;
  const style = `
  .spark{transform-box:fill-box;transform-origin:center;animation:spark 1.6s ease-in-out infinite}
  @keyframes spark{0%,100%{transform:scale(.6);opacity:.4}50%{transform:scale(1.1);opacity:1}}
  .zz{opacity:0;animation:zz 3.6s ease-out infinite}
  @keyframes zz{0%{opacity:0;transform:translate(0,0)}25%{opacity:.9}100%{opacity:0;transform:translate(6px,-10px)}}`;
  return svg({ h: H, title: `${title}. ${sub}`, body, style });
}

// ---------------------------------------------------------------- project cards
const PW = 272;
const PH = 184;

function wrapText(str, size, maxW, maxLines) {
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

function projectIcon(t, name) {
  const key = name.toLowerCase();
  const a = t.accentText;
  if (/estate|house|home|real/.test(key)) {
    return `<path d="M10 22 L22 11 L34 22 V34 H10 Z" fill="${t.panel}" stroke="${a}" stroke-width="2.2" stroke-linejoin="round"/>
<rect x="15" y="24" width="6" height="6" rx="1" fill="#f2b632" class="win"/><rect x="25" y="26" width="5" height="8" rx="1" fill="${a}"/>`;
  }
  if (/fruit|vegetable|rot|food|apple/.test(key)) {
    return `<g class="wobble"><circle cx="22" cy="25" r="10" fill="#e5534b"/><path d="M22 15 q1 -5 5 -6" fill="none" stroke="#6b4a2f" stroke-width="2" stroke-linecap="round"/>
<path d="M23 14 q6 -4 9 1 q-5 3 -9 -1 Z" fill="#3fb950"/><circle cx="18" cy="22" r="2" fill="#ffffff" opacity="0.6"/></g>`;
  }
  if (/nlp|npl|language|text|chat|pkb|bros/.test(key)) {
    return `<path d="M9 13 H35 a3 3 0 0 1 3 3 V28 a3 3 0 0 1 -3 3 H20 L14 36 V31 H9 a3 3 0 0 1 -3 -3 V16 a3 3 0 0 1 3 -3 Z" fill="${t.panel}" stroke="${a}" stroke-width="2.2" stroke-linejoin="round"/>
${[14, 22, 30].map((x, i) => `<circle cx="${x}" cy="22" r="2.2" fill="${a}" class="dot" style="animation-delay:${i * 0.18}s"/>`).join('')}`;
  }
  return `<text x="22" y="28" class="mono" font-size="15" font-weight="700" fill="${a}" text-anchor="middle">&lt;/&gt;</text>`;
}

export function projectCard(t, repo) {
  const display = repo.name.replace(/[_-]+/g, ' ').trim();
  const nameLines = wrapText(display, 15, PW - 40, 2);
  const descLines = repo.description ? wrapText(repo.description, 12.5, PW - 40, 2) : [];
  const lang = repo.primaryLanguage;
  const nameY = 88;
  const descY = nameY + nameLines.length * 20 + 6;
  const body = `${card(t, PH, PW)}
<rect x="20.5" y="20.5" width="43" height="43" rx="11" fill="${t.panel}" stroke="${t.border}"/>
<g transform="translate(20 20)">${projectIcon(t, repo.name)}</g>
<text x="${PW - 20}" y="38" class="mono" font-size="11" fill="${t.muted}" text-anchor="end">★ ${fmt(repo.stargazerCount)}</text>
${nameLines.map((l, i) => `<text x="20" y="${nameY + i * 20}" class="sans" font-size="15" font-weight="700" fill="${t.text}">${esc(l)}</text>`).join('\n')}
${descLines.length
    ? descLines.map((l, i) => `<text x="20" y="${descY + i * 17}" class="sans" font-size="12.5" fill="${t.muted}">${esc(l)}</text>`).join('\n')
    : `<text x="20" y="${descY}" class="sans" font-size="12.5" font-style="italic" fill="${t.muted}">No description yet.</text>`}
${lang ? `<circle cx="25" cy="${PH - 22}" r="5" fill="${lang.color ?? t.muted}"/><text x="36" y="${PH - 17.5}" class="sans" font-size="12" fill="${t.text}">${esc(lang.name)}</text>` : ''}
<text x="${PW - 20}" y="${PH - 17.5}" class="mono" font-size="11" fill="${t.accentText}" text-anchor="end">view repo →</text>`;
  const style = `
  .win{animation:win 3s steps(1) infinite}@keyframes win{50%{fill:${t.border}}}
  .wobble{transform-box:fill-box;transform-origin:bottom;animation:wob 2.4s ease-in-out infinite}
  @keyframes wob{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
  .dot{transform-box:fill-box;transform-origin:center;animation:dot 1.2s ease-in-out infinite}
  @keyframes dot{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-4px)}}`;
  const title = `Project: ${display}. ${repo.description ?? 'No description yet.'}${lang ? ` Language: ${lang.name}.` : ''} ${repo.stargazerCount} stars.`;
  return svg({ w: PW, h: PH, title, body, style });
}
