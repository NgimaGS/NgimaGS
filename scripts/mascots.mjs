// Original animated mascot cards in a bold, outlined style.
// Built into assets/mascot-*.svg by build-static.mjs.
import { NOW_PLAYING } from './content.mjs';

const S = 280;
const INK = '#131b2e';
const NIGHT = '#1b263b';
const FUR = '#f08c3c';
const CREAM = '#fff4e6';

const escText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const wrap = (title, body, style) => `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}" role="img" aria-labelledby="title">
<title id="title">${title}</title>
<style>
  .tw1{animation:tw 2.4s ease-in-out infinite}
  .tw2{animation:tw 3.1s ease-in-out infinite 1.2s}
  @keyframes tw{0%,100%{opacity:.25}50%{opacity:1}}
  ${style}
  @media (prefers-reduced-motion: reduce){*{animation:none!important}}
</style>
<defs><clipPath id="r"><rect width="${S}" height="${S}" rx="22"/></clipPath></defs>
<g clip-path="url(#r)">
<rect width="${S}" height="${S}" fill="${NIGHT}"/>
<g fill="#fff3b0">
  <rect class="tw1" x="26" y="26" width="4" height="4"/><rect class="tw2" x="70" y="48" width="3" height="3"/>
  <rect class="tw1" x="214" y="22" width="4" height="4"/><rect class="tw2" x="248" y="60" width="3" height="3"/>
  <g class="tw2" transform="translate(150 30)"><rect x="4" y="0" width="3" height="11"/><rect x="0" y="4" width="11" height="3"/></g>
</g>
${body}
</g>
<rect x="1.5" y="1.5" width="${S - 3}" height="${S - 3}" rx="21" fill="none" stroke="${INK}" stroke-width="3"/>
</svg>
`;

// ---------------------------------------------------------------- 1. lo-fi fox
function lofiFox() {
  const notes = [0, 1.1].map((d, i) => `<g class="note" style="animation-delay:${d}s" fill="${i ? '#ff006e' : '#ffbe0b'}">
  <path d="M232 ${120 + i * 16} v-18 l10 -3 v16" fill="none" stroke="${i ? '#ff006e' : '#ffbe0b'}" stroke-width="3"/>
  <circle cx="229" cy="${120 + i * 16}" r="4"/><circle cx="239" cy="${115 + i * 16}" r="4"/></g>`).join('');
  const body = `
<path d="M0 228 Q90 204 170 222 T280 214 V280 H0 Z" fill="#2d6a4f"/>
<path d="M0 252 Q110 236 200 250 T280 246 V280 H0 Z" fill="#40916c"/>
<path d="M176 236 C236 238 246 176 208 164 C228 190 208 220 172 220 Z" fill="${FUR}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M208 164 C222 170 226 182 222 192 C214 184 210 176 208 164 Z" fill="${CREAM}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<ellipse cx="140" cy="220" rx="44" ry="40" fill="${FUR}" stroke="${INK}" stroke-width="4"/>
<ellipse cx="140" cy="228" rx="25" ry="27" fill="${CREAM}"/>
<ellipse cx="118" cy="256" rx="13" ry="8" fill="${CREAM}" stroke="${INK}" stroke-width="3.5"/>
<ellipse cx="162" cy="256" rx="13" ry="8" fill="${CREAM}" stroke="${INK}" stroke-width="3.5"/>
<g class="bob">
  <path d="M100 124 L94 70 L132 104 Z" fill="${FUR}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M180 124 L186 70 L148 104 Z" fill="${FUR}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M104 112 L101 82 L122 102 Z M176 112 L179 82 L158 102 Z" fill="#3a2618"/>
  <path d="M90 140 Q94 102 140 98 Q186 102 190 140 Q184 166 140 184 Q96 166 90 140 Z" fill="${FUR}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M110 152 Q140 140 170 152 Q162 174 140 182 Q118 174 110 152 Z" fill="${CREAM}"/>
  <ellipse cx="140" cy="158" rx="6" ry="4.5" fill="${INK}"/>
  <path d="M134 168 q6 5 12 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  <path d="M110 136 q9 -9 18 0 M152 136 q9 -9 18 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <circle cx="108" cy="150" r="6" fill="#ff8fa3" opacity="0.7"/><circle cx="172" cy="150" r="6" fill="#ff8fa3" opacity="0.7"/>
  <path d="M92 132 C94 62 186 62 188 132" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>
  <path d="M94 130 C97 68 183 68 186 130" fill="none" stroke="#3a5a8c" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="88" cy="140" rx="14" ry="20" fill="#1d2d44" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="192" cy="140" rx="14" ry="20" fill="#1d2d44" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="88" cy="140" rx="7" ry="12" fill="#240046" stroke="#ffbe0b" stroke-width="3" class="cup"/>
  <ellipse cx="192" cy="140" rx="7" ry="12" fill="#240046" stroke="#ffbe0b" stroke-width="3" class="cup"/>
</g>
${notes}
<rect x="18" y="12" width="244" height="38" rx="12" fill="#0d1424" stroke="${INK}" stroke-width="2"/>
<g class="eq" fill="#ffbe0b"><rect x="30" y="21" width="3" height="20"/><rect x="35" y="21" width="3" height="20" style="animation-delay:.2s"/><rect x="40" y="21" width="3" height="20" style="animation-delay:.4s"/></g>
<text x="54" y="27" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="8.5" letter-spacing="1.2" fill="#ffbe0b">NOW PLAYING</text>
<text x="54" y="42" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif" font-size="12" font-weight="600" fill="#e6edf3">${escText(NOW_PLAYING.length > 30 ? NOW_PLAYING.slice(0, 29) + '…' : NOW_PLAYING)}</text>`;
  const style = `
  .eq rect{transform-box:fill-box;transform-origin:bottom;animation:eq .9s ease-in-out infinite alternate}
  @keyframes eq{from{transform:scaleY(.25)}to{transform:scaleY(1)}}
  .bob{transform-box:view-box;transform-origin:140px 200px;animation:bob 1.1s cubic-bezier(.45,.05,.55,.95) infinite}
  @keyframes bob{0%,100%{transform:translateY(0) rotate(0)}45%{transform:translateY(5px) rotate(-3deg)}75%{transform:translateY(-2px) rotate(1.5deg)}}
  .cup{animation:cup 1.1s ease-in-out infinite}
  @keyframes cup{0%,100%{stroke:#ffbe0b}45%{stroke:#ff006e}}
  .note{opacity:0;animation:note 2.2s ease-out infinite}
  @keyframes note{0%{opacity:0;transform:translate(0,0)}25%{opacity:1}100%{opacity:0;transform:translate(16px,-40px)}}`;
  return wrap(`A fox wearing headphones bobs its head to music as notes float up. Now playing: ${escText(NOW_PLAYING)}.`, body, style);
}

// ---------------------------------------------------------------- 2. coding owl
function codingOwl() {
  const lines = [
    [56, 120, 52, '#ff7b72'], [56, 134, 76, '#79c0ff'], [66, 148, 60, '#a5d6ff'], [66, 162, 44, '#d2a8ff'], [56, 176, 30, '#79c0ff'],
  ].map(([x, y, w, col], i) => `<rect x="${x}" y="${y}" width="${w}" height="6" rx="3" fill="${col}" class="type" style="animation-delay:${(i * 0.6).toFixed(1)}s"/>`).join('');
  const body = `
<rect x="0" y="222" width="${S}" height="58" fill="#6b4a2f"/>
<rect x="0" y="222" width="${S}" height="7" fill="#8a6342"/>
<rect x="40" y="100" width="118" height="94" rx="10" fill="#0d1117" stroke="${INK}" stroke-width="4"/>
<rect x="48" y="108" width="102" height="78" rx="5" fill="#161b22" class="screen"/>
${lines}
<rect x="122" y="176" width="4" height="8" fill="#58a6ff" class="blink"/>
<rect x="88" y="194" width="22" height="18" fill="#30363d" stroke="${INK}" stroke-width="3"/>
<rect x="66" y="208" width="66" height="10" rx="4" fill="#30363d" stroke="${INK}" stroke-width="3"/>
<rect x="76" y="226" width="96" height="10" rx="4" fill="#484f58" stroke="${INK}" stroke-width="3"/>
<g>
  <ellipse cx="206" cy="168" rx="46" ry="56" fill="#f7f9fc" stroke="${INK}" stroke-width="4"/>
  <path d="M170 146 Q206 120 242 146 Q240 178 206 182 Q172 178 170 146 Z" fill="#ffffff"/>
  <g fill="#8d9bb0"><circle cx="190" cy="196" r="2"/><circle cx="210" cy="206" r="2"/><circle cx="224" cy="192" r="2"/><circle cx="200" cy="212" r="2"/></g>
  <circle cx="190" cy="150" r="14" fill="#f2b632" stroke="${INK}" stroke-width="3.5"/>
  <circle cx="222" cy="150" r="14" fill="#f2b632" stroke="${INK}" stroke-width="3.5"/>
  <circle cx="187" cy="152" r="6.5" fill="${INK}"/><circle cx="219" cy="152" r="6.5" fill="${INK}"/>
  <circle cx="185" cy="149" r="2" fill="#fff"/><circle cx="217" cy="149" r="2" fill="#fff"/>
  <g class="lid"><rect x="174" y="134" width="32" height="32" rx="14" fill="#f7f9fc" stroke="${INK}" stroke-width="3.5"/><rect x="206" y="134" width="32" height="32" rx="14" fill="#f7f9fc" stroke="${INK}" stroke-width="3.5"/></g>
  <path d="M200 164 L212 164 L206 176 Z" fill="#59636e" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M162 170 C140 180 140 206 150 222 C162 214 170 196 166 176 Z" fill="#e6ebf2" stroke="${INK}" stroke-width="4" stroke-linejoin="round" class="tap"/>
  <path d="M250 170 C266 186 264 206 256 218 C246 208 244 192 246 176 Z" fill="#e6ebf2" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
</g>
<rect x="234" y="198" width="26" height="26" rx="5" fill="#ff006e" stroke="${INK}" stroke-width="3.5"/>
<path d="M260 204 q9 0 9 8 q0 8 -9 8" fill="none" stroke="${INK}" stroke-width="3.5"/>
${[0, 1.2].map((d, i) => `<path d="M${242 + i * 8} 190 q-5 -8 0 -16 q5 -8 0 -16" fill="none" stroke="#c9d1d9" stroke-width="2.5" stroke-linecap="round" class="steam" style="animation-delay:${d}s"/>`).join('')}`;
  const style = `
  .type{transform-box:fill-box;transform-origin:left;animation:type 3.6s steps(6) infinite}
  @keyframes type{0%{transform:scaleX(0)}40%,100%{transform:scaleX(1)}}
  .blink{animation:blink 1s steps(1) infinite}@keyframes blink{50%{opacity:0}}
  .screen{animation:scr 4s ease-in-out infinite}@keyframes scr{0%,100%{fill:#161b22}50%{fill:#1b2330}}
  .lid{transform-box:fill-box;transform-origin:center top;animation:lid 4s infinite}
  @keyframes lid{0%,92%,100%{transform:scaleY(0)}95%{transform:scaleY(1)}}
  .tap{transform-box:fill-box;transform-origin:top;animation:tap .4s ease-in-out infinite alternate}
  @keyframes tap{to{transform:rotate(-6deg) translateY(2px)}}
  .steam{opacity:0;animation:steam 2.4s ease-out infinite}
  @keyframes steam{0%{opacity:0;transform:translateY(4px)}30%{opacity:.8}100%{opacity:0;transform:translateY(-14px)}}`;
  return wrap('A snow owl types code on a computer, blinking, with a steaming mug beside it.', body, style);
}

// ---------------------------------------------------------------- 3. stargazing goat
function stargazingGoat() {
  const body = `
<g class="aurora"><path d="M-20 110 Q70 60 150 96 T300 80" fill="none" stroke="#2ec4b6" stroke-width="14" stroke-linecap="round" opacity="0.35"/>
<path d="M-20 132 Q80 92 160 118 T300 104" fill="none" stroke="#7b2cbf" stroke-width="10" stroke-linecap="round" opacity="0.3"/></g>
<g transform="translate(220 40)"><g class="shoot"><path d="M0 0 L-30 -10" stroke="#fff3b0" stroke-width="3" stroke-linecap="round"/></g></g>
<path d="M0 280 V214 L46 178 L84 200 L112 152 L152 152 L176 196 L214 172 L280 212 V280 Z" fill="#3c4f6e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
<path d="M112 152 L152 152 L159 165 L148 161 L138 169 L128 161 L118 166 L106 162 Z" fill="#e9ecef" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M0 280 V244 Q70 226 140 240 T280 236 V280 Z" fill="#2b3a55"/>
<g transform="translate(132 150)">
  <g class="hop">
    <rect x="-24" y="-30" width="44" height="24" rx="12" fill="#f7f9fc" stroke="${INK}" stroke-width="4"/>
    <g stroke="${INK}" stroke-width="4" stroke-linecap="round"><line x1="-16" y1="-8" x2="-16" y2="2"/><line x1="-6" y1="-8" x2="-6" y2="2"/><line x1="6" y1="-8" x2="6" y2="2"/><line x1="14" y1="-8" x2="14" y2="2"/></g>
    <path d="M-24 -20 q-8 -4 -4 -12" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <g class="look">
      <path d="M10 -28 L20 -46 L32 -40 L24 -24 Z" fill="#f7f9fc" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      <ellipse cx="30" cy="-46" rx="11" ry="8" fill="#f7f9fc" stroke="${INK}" stroke-width="4"/>
      <path d="M32 -39 L34 -30 L28 -38 Z" fill="#f7f9fc" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M24 -53 Q20 -66 10 -66" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M32 -54 Q32 -66 24 -70" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="33" cy="-48" r="2.2" fill="${INK}"/>
    </g>
  </g>
</g>`;
  const style = `
  .aurora{animation:aur 6s ease-in-out infinite alternate}
  @keyframes aur{from{transform:translateX(-12px)}to{transform:translateX(12px)}}
  .shoot{opacity:0;animation:shoot 5s ease-out infinite 1s}
  @keyframes shoot{0%{opacity:0;transform:translate(0,0)}4%{opacity:1}14%{opacity:0;transform:translate(-120px,40px)}100%{opacity:0}}
  .look{transform-box:view-box;transform-origin:154px 124px;animation:look 5s ease-in-out infinite}
  @keyframes look{0%,40%,100%{transform:rotate(0)}50%,85%{transform:rotate(-18deg)}}
  .hop{animation:hop 5s ease-in-out infinite}
  @keyframes hop{0%,88%,100%{transform:translateY(0)}93%{transform:translateY(-12px)}}`;
  return wrap('A mountain goat on a snowy peak looks up at the aurora and a shooting star, then does a little hop.', body, style);
}

export const MASCOTS = { 'lofi-fox': lofiFox, 'coding-owl': codingOwl, 'stargazing-goat': stargazingGoat };
