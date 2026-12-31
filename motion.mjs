/**
 * موشن جرافيك — مش رسم وايت بورد.
 *
 * كل مشهد = خلفية متحركة + كاميرا (زوم/بان) + تايبوجرافي حركي (دخول بالكلمات،
 * أقنعة، زوم، تتبّع) + عنصر رئيسي (رسمة / رقم بيعد / شرايط / كروت مقارنة) +
 * انتقال بين المشاهد (wipe قطري / iris). كل بكسل دالة في الزمن t، والرندر
 * بينادي seek(t) لكل فريم، فمفيش أي مؤقتات أو عشوائية.
 */
import { pickFigure, figureSvg } from './illustrations.mjs';

/* ألوان: خلفية متدرجة غامقة + أكسنت فاتح. بالتبديل بين المشاهد. */
export const PALETTES = [
  { bg1: '#080B1A', bg2: '#121A3A', ink: '#FFFFFF', muted: '#A9B6DA', a1: '#4D6BFF', a2: '#8B5CF6', a3: '#22E0C0' },
  { bg1: '#0A0F14', bg2: '#0E2430', ink: '#FFFFFF', muted: '#9FC3CE', a1: '#00C2A8', a2: '#00A3FF', a3: '#FFD166' },
  { bg1: '#140A1C', bg2: '#2A1038', ink: '#FFFFFF', muted: '#D2B4E6', a1: '#FF4D8D', a2: '#B14CFF', a3: '#FFC93C' },
  { bg1: '#1A0F08', bg2: '#33200C', ink: '#FFFFFF', muted: '#E6C9A8', a1: '#FF8A3D', a2: '#FF4D4D', a3: '#FFD166' },
];

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();

function words(text) { return norm(text).split(' ').filter(Boolean); }

/** يقسم النص لسطور متوازنة (مش كلمات ساقطة). */
function linesOf(text, maxLines = 3) {
  const w = words(text);
  if (!w.length) return [''];
  if (w.length <= maxLines) return w;
  const per = Math.ceil(w.length / maxLines);
  const out = [];
  for (let i = 0; i < w.length; i += per) out.push(w.slice(i, i + per).join(' '));
  return out.slice(0, maxLines);
}

/** كلمة واحدة داخل قناع: تطلع من تحت. */
function kinWord(word, delay, extraClass = '') {
  return `<span class="mw"><b class="kw ${extraClass}" data-in="${delay}" data-anim="rise" data-distance="150" data-dur="620" data-ease="expo.out">${esc(word)}</b></span>`;
}

/** سطر كامل ككلمات متتابعة. */
function kinLine(text, baseDelay, step = 70) {
  return words(text).map((w, i) => kinWord(w, baseDelay + i * step)).join(' ');
}

/* ---------- أنواع المشاهد ---------- */

function heroScene(s, i, durMs) {
  const ws = words(s.text);
  // العنوان = أول ٣ سطر، والباقي سطر داعم صغير تحته
  const head = linesOf(ws.slice(0, Math.min(ws.length, 9)).join(' '), 3);
  const rest = ws.slice(Math.min(ws.length, 9)).join(' ');
  let d = 60;
  const body = head.map((ln) => {
    const html = `<span class="hline">${kinLine(ln, d)}</span>`;
    d += Math.max(120, Math.min(420, Math.round(durMs * 0.09)));
    return html;
  }).join('');
  const bars = Array.from({ length: 9 }, (_, k) => `<i style="height:${28 + ((k * 37) % 72)}%"></i>`).join('');
  const arIdx = String(i + 1).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d]);
  return `<div class="stage k-hero">
    <div class="ghostnum" data-float="2">${arIdx}</div>
    <div class="kick"><span class="kchip" data-in="0" data-anim="wipe" data-dur="380">${esc(norm(s.kicker) || 'فريم')}</span></div>
    <h1 class="hero">${body}</h1>
    <div class="rule" data-in="${d + 120}" data-anim="grow" data-dur="700" data-ease="power2.inOut"></div>
    ${rest ? `<div class="sub" data-in="${d + 260}" data-anim="rise" data-distance="60" data-dur="620">${esc(rest)}</div>` : ''}
    <div class="bars">${bars}</div>
    <div class="glowring" data-float="1"></div>
  </div>`;
}

function figureScene(s, i, durMs) {
  const fig = pickFigure(s, i);
  const ttl = norm(s.title || '') && norm(s.title) !== norm(s.text) ? norm(s.title) : linesOf(s.text, 1)[0];
  const svg = figureSvg(fig, { fromMs: 200, toMs: Math.max(1200, durMs - 600), size: 62 });
  const tWords = words(ttl).length;
  const chips = words(s.text).slice(tWords, tWords + 3).filter((w) => w.length > 2);
  return `<div class="stage k-fig">
    <h2 class="fttl">${kinLine(ttl, 40, 55)}</h2>
    <div class="figwrap">
      <div class="figring" data-float="1"></div>
      <div class="figpop" data-in="160" data-anim="pop" data-dur="700" data-ease="back.out">${svg}</div>
    </div>
    ${chips.length ? `<div class="chips">${chips.map((c, k) => `<span class="chip" data-in="${500 + k * 110}" data-anim="rise" data-distance="60" data-dur="520">${esc(c)}</span>`).join('')}</div>` : ''}
  </div>`;
}

function statScene(s, i, durMs) {
  const raw = norm(s.text);
  const m = raw.match(/[٠-٩0-9]+([.,][٠-٩0-9]+)?/);
  const src = m ? m[0] : '87';
  const ar = /[٠-٩]/.test(src);
  const val = Number(src.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',', '.')) || 87;
  const suffix = /%/.test(raw) ? '%' : '';
  const label = linesOf(raw.replace(src + (suffix ? '%' : ''), ' ').replace(/\s+/g, ' ').replace(/^[\s:،-]+/, '').trim() || raw, 2);
  const frac = Math.min(1, Math.max(0.06, val > 100 ? 1 : val / 100));
  return `<div class="stage k-stat">
    <div class="gauge">
      <svg viewBox="0 0 400 400" aria-hidden="true">
        <circle class="track" cx="200" cy="200" r="170"/>
        <circle class="arc" cx="200" cy="200" r="170" data-arc="${frac}"/>
      </svg>
      <div class="gval"><span class="cnt" data-count="${val}" data-dec="0" data-ar="${ar ? 1 : 0}">0</span><i>${suffix}</i></div>
    </div>
    <div class="slabel">${label.map((ln, k) => `<span class="sline" data-in="${340 + k * 90}" data-anim="rise" data-distance="70" data-dur="560">${esc(ln)}</span>`).join('')}</div>
  </div>`;
}

function listScene(s, i, durMs) {
  const parts = norm(s.text).split(/[،,؛;]|\s+و\s+/).map((x) => x.trim()).filter((x) => x.length > 1).slice(0, 4);
  const rows = (parts.length >= 2 ? parts : words(s.text).reduce((acc, w, k) => {
    if (k % 3 === 0) acc.push(w); else acc[acc.length - 1] += ' ' + w;
    return acc;
  }, [])).slice(0, 4);
  const per = Math.max(180, Math.min(520, (durMs - 400) / Math.max(1, rows.length)));
  return `<div class="stage k-list">
    <div class="lrail"><b class="lfill" data-in="120" data-anim="grow" data-dur="${Math.round(rows.length * per)}" data-ease="power2.inOut"></b></div>
    <div class="rows">${rows.map((r, k) => `<div class="row" data-in="${160 + k * per}" data-anim="slide" data-distance="110" data-dur="560" data-ease="power4.out">
        <i class="n">${k + 1}</i><span class="rt">${esc(r)}</span></div>`).join('')}</div>
  </div>`;
}

function compareScene(s, i, durMs) {
  const raw = norm(s.text);
  let a = '', b = '';
  const m = raw.match(/قبل\s*:\s*(.+?)\s*بعد\s*:\s*(.+)$/);
  if (m) { a = m[1]; b = m[2]; }
  else {
    const sp = raw.split(/\s+(?:لكن|بس|عكس|بينما|vs)\s+/i);
    a = sp[0] || raw; b = sp[1] || raw;
  }
  return `<div class="stage k-cmp">
    <div class="ctitle" data-in="0" data-anim="wipe" data-dur="420">الفرق</div>
    <div class="cmprow">
    <div class="c2 cA" data-in="80" data-anim="slideL" data-distance="200" data-dur="640" data-ease="power4.out">
      <span class="ctag">قبل</span><span class="ctxt">${esc(linesOf(a, 3).join(' '))}</span></div>
    <div class="vs" data-in="380" data-anim="pop" data-dur="460" data-ease="back.out">VS</div>
    <div class="c2 cB" data-in="220" data-anim="slide" data-distance="200" data-dur="640" data-ease="power4.out">
      <span class="ctag">بعد</span><span class="ctxt">${esc(linesOf(b, 3).join(' '))}</span></div>
    </div>
  </div>`;
}

function quoteScene(s, i, durMs) {
  const ls = linesOf(s.text, 3);
  return `<div class="stage k-quote">
    <div class="qmark" data-in="0" data-anim="pop" data-dur="480" data-ease="back.out">&rdquo;</div>
    <div class="qbody">${ls.map((ln, k) => `<span class="qline"><span class="qblock" data-in="${160 + k * 200}" data-anim="grow" data-dur="640" data-ease="power2.inOut"></span><span class="qtext">${kinLine(ln, 220 + k * 200, 60)}</span></span>`).join('')}</div>
  </div>`;
}

/** اختيار نوع المشهد من محتواه: رقم → إحصائية، مقارنة → كروت، أول مشهد → هيرو، إلخ. */
export function pickKind(s, index, total) {
  const raw = norm(s.text);
  if (s.kind && ['hero', 'figure', 'stat', 'list', 'compare', 'quote'].includes(s.kind)) return s.kind;
  if (index === 0) return 'hero';
  if (/(قبل|بعد)\s*:|\s(لكن|بس|عكس|بينما|vs)\s/i.test(raw)) return 'compare';
  const wc = words(raw).length;
  if (/[٠-٩0-9]\s*%/.test(raw) || (/^\s*[٠-٩0-9]/.test(raw) && wc <= 9) || (wc <= 6 && /[٠-٩0-9]/.test(raw))) return 'stat';
  if (/(دماغ|ذاكرة|نسيان|مخ|كتاب|مذاكرة|امتحان|هدف|تكرار|جدول|فكرة|ضوء|ساعة|وقت|قهوة|رسم بياني|أرقام)/.test(raw)) return 'figure';
  if (raw.length > 90) return 'list';
  if (index === total - 1) return 'quote';
  return index % 2 === 0 ? 'figure' : 'list';
}

const BUILDERS = { hero: heroScene, figure: figureScene, stat: statScene, list: listScene, compare: compareScene, quote: quoteScene };
export { BUILDERS };

/* ---------- CSS ---------- */
const CSS = `
:root{--u:calc(100vw / 1080);--bg1:#080B1A;--bg2:#121A3A;--ink:#fff;--muted:#A9B6DA;--a1:#4D6BFF;--a2:#8B5CF6;--a3:#22E0C0}
*{margin:0;padding:0;box-sizing:border-box}
[hidden]{display:none!important}
html,body{width:100%;height:100%;background:#05070F;color:var(--ink);font-family:'Cairo',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
#root{position:relative;width:100%;height:100%;overflow:hidden;background:radial-gradient(120% 90% at 80% 0%,var(--bg2) 0%,var(--bg1) 62%)}
#root .bg{position:absolute;inset:-12%;z-index:0}
#root .bg .blob{position:absolute;display:block;border-radius:50%;filter:blur(calc(90 * var(--u)));opacity:.55;will-change:transform}
#root .bg .b1{width:calc(820 * var(--u));height:calc(820 * var(--u));left:calc(-160 * var(--u));top:calc(-120 * var(--u));background:radial-gradient(circle,var(--a1),transparent 66%)}
#root .bg .b2{width:calc(760 * var(--u));height:calc(760 * var(--u));right:calc(-200 * var(--u));top:calc(420 * var(--u));background:radial-gradient(circle,var(--a2),transparent 66%)}
#root .bg .b3{width:calc(680 * var(--u));height:calc(680 * var(--u));left:calc(60 * var(--u));bottom:calc(-260 * var(--u));background:radial-gradient(circle,var(--a3),transparent 68%);opacity:.38}
#root .bg .mesh{position:absolute;inset:0;opacity:.16;
  background-image:linear-gradient(to right,rgba(255,255,255,.5) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.5) 1px,transparent 1px);
  background-size:calc(90 * var(--u)) calc(90 * var(--u));mask-image:radial-gradient(70% 60% at 50% 45%,#000 20%,transparent 78%)}
#cam{position:absolute;inset:0;z-index:2;will-change:transform}
.clip{position:absolute;inset:0}
.stage{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
  padding:calc(150 * var(--u)) calc(80 * var(--u)) calc(390 * var(--u));text-align:center}

/* تايبوجرافي حركي: كل كلمة داخل قناع */
.mw{display:inline-block;overflow:hidden;vertical-align:bottom;padding-bottom:calc(6 * var(--u));margin:0 calc(7 * var(--u))}
.kw{display:inline-block;will-change:transform;font-weight:900}
.kick{margin-bottom:calc(34 * var(--u))}
.kchip{display:inline-block;font-size:calc(28 * var(--u));font-weight:800;letter-spacing:1px;padding:calc(10 * var(--u)) calc(26 * var(--u));
  border-radius:99px;color:#06101F;background:linear-gradient(90deg,var(--a3),var(--a1));box-shadow:0 calc(10 * var(--u)) calc(34 * var(--u)) rgba(0,0,0,.35)}
.hero{font-size:calc(124 * var(--u));line-height:1.14;font-weight:900;letter-spacing:-1px;max-width:calc(950 * var(--u));position:relative;z-index:2}
.sub{font-size:calc(46 * var(--u));font-weight:700;line-height:1.5;color:var(--muted);max-width:calc(860 * var(--u));margin-top:calc(34 * var(--u))}
.bars{display:flex;align-items:flex-end;gap:calc(16 * var(--u));height:calc(150 * var(--u));margin-top:calc(96 * var(--u));margin-bottom:calc(20 * var(--u))}
.ghostnum{position:absolute;top:calc(120 * var(--u));left:0;right:0;text-align:center;font-size:calc(700 * var(--u));line-height:.8;font-weight:900;
  color:transparent;-webkit-text-stroke:calc(3 * var(--u)) rgba(255,255,255,.085);z-index:0;pointer-events:none}
.bars i{display:block;width:calc(16 * var(--u));height:100%;border-radius:99px;transform-origin:bottom center;
  background:linear-gradient(180deg,var(--a3),var(--a1));opacity:.85}
.hero .hline{display:block}
.rule{width:calc(300 * var(--u));height:calc(9 * var(--u));border-radius:99px;margin-top:calc(44 * var(--u));
  background:linear-gradient(90deg,var(--a3),var(--a2));transform-origin:right center;box-shadow:0 0 calc(40 * var(--u)) color-mix(in srgb,var(--a3) 60%,transparent)}
.glowring{position:absolute;width:calc(1000 * var(--u));height:calc(1000 * var(--u));border-radius:50%;
  background:radial-gradient(circle,color-mix(in srgb,var(--a1) 26%,transparent) 0%,transparent 62%);opacity:.9}

/* مشهد رسمة */
.k-fig{gap:calc(30 * var(--u))}
.fttl{font-size:calc(64 * var(--u));line-height:1.24;font-weight:900;max-width:calc(920 * var(--u))}
.figwrap{position:relative;display:flex;align-items:center;justify-content:center;width:calc(760 * var(--u));height:calc(760 * var(--u));margin:calc(10 * var(--u)) 0}
.figring{position:absolute;inset:calc(20 * var(--u));border-radius:50%;
  background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--a1) 42%,transparent),transparent 68%);
  border:calc(2 * var(--u)) solid color-mix(in srgb,var(--a3) 34%,transparent)}
.figpop{position:relative;color:#fff;filter:drop-shadow(0 calc(18 * var(--u)) calc(48 * var(--u)) rgba(0,0,0,.45))}
.figpop svg{stroke:#fff}
.chips{display:flex;gap:calc(16 * var(--u));flex-wrap:wrap;justify-content:center;max-width:calc(900 * var(--u))}
.chip{font-size:calc(28 * var(--u));font-weight:800;padding:calc(12 * var(--u)) calc(26 * var(--u));border-radius:99px;
  color:#fff;background:rgba(255,255,255,.09);border:calc(2 * var(--u)) solid rgba(255,255,255,.18)}

/* مشهد رقم */
.k-stat{gap:calc(30 * var(--u))}
.gauge{position:relative;width:calc(760 * var(--u));height:calc(760 * var(--u));display:flex;align-items:center;justify-content:center}
.gauge svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}
.gauge .track{fill:none;stroke:rgba(255,255,255,.13);stroke-width:calc(26 * var(--u));stroke-linecap:round}
.gauge .arc{fill:none;stroke:var(--a3);stroke-width:calc(26 * var(--u));stroke-linecap:round;stroke-dasharray:1068;stroke-dashoffset:1068;
  filter:drop-shadow(0 0 calc(18 * var(--u)) color-mix(in srgb,var(--a3) 70%,transparent))}
.gval{position:relative;display:flex;align-items:baseline;gap:calc(6 * var(--u));font-weight:900;line-height:1;
  font-size:calc(240 * var(--u));letter-spacing:-6px;color:#fff;text-shadow:0 calc(10 * var(--u)) calc(40 * var(--u)) rgba(0,0,0,.45)}
.gval i{font-size:calc(110 * var(--u));font-style:normal;font-weight:900;color:var(--a3)}
.slabel{display:flex;flex-direction:column;gap:calc(4 * var(--u));max-width:calc(880 * var(--u))}
.sline{font-size:calc(48 * var(--u));font-weight:800;line-height:1.35;color:#fff}

/* مشهد قائمة */
.k-list{flex-direction:row;align-items:center;justify-content:center;gap:calc(30 * var(--u))}
.lrail{width:calc(8 * var(--u));height:calc(560 * var(--u));border-radius:99px;background:rgba(255,255,255,.12);position:relative;overflow:hidden}
.lfill{display:block;width:100%;height:100%;background:linear-gradient(180deg,var(--a3),var(--a1));transform-origin:top center}
.rows{display:flex;flex-direction:column;gap:calc(22 * var(--u));width:calc(820 * var(--u))}
.row{display:flex;align-items:center;gap:calc(22 * var(--u));padding:calc(26 * var(--u)) calc(30 * var(--u));border-radius:calc(26 * var(--u));
  background:rgba(255,255,255,.08);border:calc(2 * var(--u)) solid rgba(255,255,255,.16);text-align:right}
.row .n{flex:none;width:calc(56 * var(--u));height:calc(56 * var(--u));border-radius:50%;display:flex;align-items:center;justify-content:center;
  font-style:normal;font-weight:900;font-size:calc(28 * var(--u));color:#06101F;background:linear-gradient(135deg,var(--a3),var(--a1))}
.row .rt{font-size:calc(38 * var(--u));font-weight:800;line-height:1.35}

/* مقارنة */
.k-cmp{flex-direction:column;gap:calc(24 * var(--u))}
.cmprow{display:flex;flex-direction:row;gap:calc(26 * var(--u));align-items:center;justify-content:center}
.ctitle{width:100%;text-align:center;font-size:calc(40 * var(--u));font-weight:900;color:var(--a3);letter-spacing:3px;margin-bottom:calc(10 * var(--u))}
.c2{width:calc(400 * var(--u));min-height:calc(700 * var(--u));border-radius:calc(34 * var(--u));padding:calc(34 * var(--u)) calc(28 * var(--u));
  display:flex;flex-direction:column;gap:calc(18 * var(--u));justify-content:center;text-align:center;border:calc(2 * var(--u)) solid rgba(255,255,255,.18)}
.cA{background:rgba(255,255,255,.06)}
.cB{background:linear-gradient(160deg,color-mix(in srgb,var(--a1) 55%,transparent),color-mix(in srgb,var(--a3) 30%,transparent))}
.ctag{font-size:calc(26 * var(--u));font-weight:900;letter-spacing:2px;color:var(--a3)}
.ctxt{font-size:calc(46 * var(--u));font-weight:900;line-height:1.4}
.vs{font-size:calc(44 * var(--u));font-weight:900;color:#fff;padding:calc(14 * var(--u)) calc(20 * var(--u));border-radius:calc(20 * var(--u));
  background:rgba(0,0,0,.35);border:calc(2 * var(--u)) solid rgba(255,255,255,.2)}

/* اقتباس */
.k-quote{gap:calc(10 * var(--u))}
.qmark{font-size:calc(200 * var(--u));line-height:.6;font-weight:900;color:var(--a3);opacity:.85}
.qbody{display:flex;flex-direction:column;gap:calc(16 * var(--u))}
.qline{position:relative;display:block;padding:calc(6 * var(--u)) calc(18 * var(--u))}
.qblock{position:absolute;inset:calc(4 * var(--u)) calc(-6 * var(--u));border-radius:calc(16 * var(--u));background:color-mix(in srgb,var(--a1) 30%,transparent);transform-origin:right center;z-index:0}
.qtext{position:relative;z-index:1;font-size:calc(94 * var(--u));font-weight:900;line-height:1.32}

/* انتقال بين المشاهد */
.trans{position:absolute;inset:0;z-index:20;pointer-events:none;overflow:hidden}
.trans i{position:absolute;top:calc(-30 * var(--u));bottom:calc(-30 * var(--u));width:calc(1300 * var(--u));display:block;
  background:linear-gradient(100deg,var(--a1),var(--a2));box-shadow:0 0 calc(120 * var(--u)) rgba(0,0,0,.45)}

/* كابشن + شريط + علامة */
.caption{position:absolute;left:calc(60 * var(--u));right:calc(60 * var(--u));bottom:calc(120 * var(--u));z-index:12;text-align:center}
.cap{display:inline-block;font-size:calc(42 * var(--u));font-weight:800;line-height:1.45;color:#fff;
  padding:calc(16 * var(--u)) calc(28 * var(--u));border-radius:calc(20 * var(--u));background:rgba(6,10,22,.55);
  border:calc(2 * var(--u)) solid rgba(255,255,255,.10);backdrop-filter:blur(calc(8 * var(--u)))}
.cap .w{opacity:.62;transition:none}
.cap .w.on{opacity:1;color:var(--a3)}
.bar{position:absolute;left:calc(50 * var(--u));right:calc(50 * var(--u));bottom:calc(56 * var(--u));height:calc(8 * var(--u));z-index:14;
  border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}
.bar b{display:block;height:100%;width:100%;border-radius:99px;transform:scaleX(0);transform-origin:right center;
  background:linear-gradient(90deg,var(--a3),var(--a2))}
.top{position:absolute;top:calc(52 * var(--u));right:calc(56 * var(--u));z-index:14;display:flex;align-items:center;gap:calc(12 * var(--u));
  font-size:calc(24 * var(--u));font-weight:800;color:rgba(255,255,255,.72)}
.top .dot{width:calc(14 * var(--u));height:calc(14 * var(--u));border-radius:50%;background:var(--a3);box-shadow:0 0 calc(20 * var(--u)) var(--a3)}
.top .brand{font-weight:900;font-size:calc(26 * var(--u));color:#fff}
`;
export { CSS };

/* ---------- المحرك الحركي: كل حاجة دالة في t ---------- */
function runtimeJS(palettes) {
  return `
(function(){
  var P = ${JSON.stringify(palettes)};
  var root = document.getElementById('root');
  var cam = document.getElementById('cam');
  var scenes = [].slice.call(document.querySelectorAll('section[data-scene]')).map(function(s){
    return { el: s, start: parseFloat(s.getAttribute('data-start')) || 0,
             dur: parseFloat(s.getAttribute('data-duration')) || 0,
             pal: parseInt(s.getAttribute('data-pal'), 10) || 0,
             kind: s.getAttribute('data-kind') || '' };
  });
  var trans = [].slice.call(document.querySelectorAll('.trans')).map(function(e, i){
    return { el: e, band: e.querySelector('i'), start: parseFloat(e.getAttribute('data-start')) || 0,
             dur: parseFloat(e.getAttribute('data-duration')) || 0.6, dir: i % 2 === 0 ? 1 : -1 };
  });
  var cnts = [].slice.call(document.querySelectorAll('[data-count]')).map(function(e){
    return { el: e, to: parseFloat(e.getAttribute('data-count')) || 0, dec: parseInt(e.getAttribute('data-dec'), 10) || 0,
             scene: e.closest('section[data-scene]') };
  });
  var fills = [].slice.call(document.querySelectorAll('[data-fill]')).map(function(e){
    return { el: e, to: parseFloat(e.getAttribute('data-fill')) || 0, scene: e.closest('section[data-scene]') };
  });
  var floats = [].slice.call(document.querySelectorAll('[data-float]')).map(function(e, i){
    return { el: e, ph: i * 1.7 };
  });
  var heroes = [].slice.call(document.querySelectorAll('.hero'));
  var figpops = [].slice.call(document.querySelectorAll('.figpop'));
  var rings = [].slice.call(document.querySelectorAll('.glowring'));
  var arcs = [].slice.call(document.querySelectorAll('[data-arc]')).map(function(e){
    return { el: e, to: parseFloat(e.getAttribute('data-arc')) || 0, scene: e.closest('section[data-scene]') };
  });
  var dbars = [].slice.call(document.querySelectorAll('.bars i')).map(function(e, i){
    return { el: e, ph: i * 0.6 };
  });
  var blobs = [].slice.call(document.querySelectorAll('.bg .blob'));
  var mesh = document.querySelector('.bg .mesh');
  var lastPal = -1;

  function clamp(x, a, b){ return x < a ? a : x > b ? b : x; }
  function q01(t, s, d){ return d <= 0 ? (t >= s ? 1 : 0) : clamp((t - s) / d, 0, 1); }
  function ease(n, x){ return window.fream && window.fream.ease ? window.fream.ease(n, clamp(x, 0, 1)) : clamp(x, 0, 1); }

  function sceneAt(t){
    var cur = scenes[0], best = -1;
    for (var i = 0; i < scenes.length; i++) {
      var s = scenes[i];
      if (t >= s.start - 0.001 && t < s.start + s.dur + 0.001) return s;
      if (s.start <= t && s.start > best) { best = s.start; cur = s; }
    }
    return cur;
  }
  function applyPal(idx){
    if (idx === lastPal) return;
    lastPal = idx;
    var p = P[idx % P.length];
    root.style.setProperty('--bg1', p.bg1); root.style.setProperty('--bg2', p.bg2);
    root.style.setProperty('--ink', p.ink); root.style.setProperty('--muted', p.muted);
    root.style.setProperty('--a1', p.a1); root.style.setProperty('--a2', p.a2); root.style.setProperty('--a3', p.a3);
  }
  function fmt(v, dec){
    var n = dec > 0 ? v.toFixed(dec) : String(Math.round(v));
    return n.replace(/\\B(?=(\\d{3})+(?!\\d))/g, ',');
  }

  function frame(t){
    var u = (window.innerWidth || 1080) / 1080;
    var sc = sceneAt(t) || { start: 0, dur: 1, pal: 0, kind: '' };
    applyPal(sc.pal);
    var q = q01(t, sc.start, sc.dur);
    var e = ease('sine.inOut', q);

    /* كاميرا: زوم + بان خفيف على طول المشهد */
    if (cam) {
      var dir = (sc.pal % 2 === 0) ? 1 : -1;
      var z = 1.03 + 0.07 * e;
      var dx = (0.5 - e) * 46 * u * dir;
      var dy = (e - 0.5) * 34 * u;
      var rot = (e - 0.5) * 0.6 * dir;
      cam.style.transform = 'translate3d(' + dx.toFixed(2) + 'px,' + dy.toFixed(2) + 'px,0) scale(' + z.toFixed(4) + ') rotate(' + rot.toFixed(3) + 'deg)';
    }
    /* خلفية متحركة: ٣ بقع بتدور بسرعات مختلفة */
    for (var i = 0; i < blobs.length; i++) {
      var ph = i * 2.1, sp = 0.24 + i * 0.09;
      var bx = Math.sin(t * sp + ph) * 90 * u;
      var by = Math.cos(t * sp * 0.8 + ph) * 70 * u;
      var bs = 1 + 0.12 * Math.sin(t * 0.5 + ph);
      blobs[i].style.transform = 'translate3d(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px,0) scale(' + bs.toFixed(3) + ')';
    }
    if (mesh) mesh.style.transform = 'translate3d(' + (Math.sin(t * 0.12) * 18 * u).toFixed(1) + 'px,' + (t * 6 * u).toFixed(1) + 'px,0)';

    /* انتقالات بين المشاهد: شريط بيعدّي */
    for (var k = 0; k < trans.length; k++) {
      var tr = trans[k];
      var p = q01(t, tr.start, tr.dur);
      if (p <= 0 || p >= 1) { tr.el.style.opacity = '0'; continue; }
      tr.el.style.opacity = '1';
      var x = tr.dir > 0 ? (1 - 2 * p) : (-1 + 2 * p);
      tr.band.style.transform = 'translateX(' + (x * 1250 * u).toFixed(1) + 'px) skewX(' + (-8 * tr.dir) + 'deg)';
    }

    /* أرقام بتعدّ + شرايط بتتعبّى */
    for (var c = 0; c < cnts.length; c++) {
      var it = cnts[c];
      var s0 = it.scene ? parseFloat(it.scene.getAttribute('data-start')) || 0 : 0;
      var d0 = it.scene ? parseFloat(it.scene.getAttribute('data-duration')) || 1 : 1;
      var cp = ease('power2.inOut', q01(t, s0 + d0 * 0.10, d0 * 0.55));
      var v = it.to * cp;
      it.el.textContent = (it.el.getAttribute('data-ar') === '1')
        ? fmt(v, it.dec).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; })
        : fmt(v, it.dec);
    }
    for (var f = 0; f < fills.length; f++) {
      var fi = fills[f];
      var fs0 = fi.scene ? parseFloat(fi.scene.getAttribute('data-start')) || 0 : 0;
      var fd = fi.scene ? parseFloat(fi.scene.getAttribute('data-duration')) || 1 : 1;
      var fp = ease('power2.inOut', q01(t, fs0 + fd * 0.12, fd * 0.6));
      fi.el.style.transform = 'scaleX(' + (fi.to * fp).toFixed(4) + ')';
    }
    /* قوس المؤشر + أعمدة ديكورية بتتحرك */
    for (var a = 0; a < arcs.length; a++) {
      var ac = arcs[a];
      var as0 = ac.scene ? parseFloat(ac.scene.getAttribute('data-start')) || 0 : 0;
      var ad = ac.scene ? parseFloat(ac.scene.getAttribute('data-duration')) || 1 : 1;
      var ap = ease('power2.inOut', q01(t, as0 + ad * 0.08, ad * 0.62));
      ac.el.style.strokeDashoffset = (1068 * (1 - ac.to * ap)).toFixed(1);
    }
    for (var db = 0; db < dbars.length; db++) {
      var dbe = dbars[db];
      var h = 0.42 + 0.58 * Math.abs(Math.sin(t * 2.2 + dbe.ph));
      dbe.el.style.transform = 'scaleY(' + h.toFixed(3) + ')';
    }
    /* عوم خفيف: الرسمة والحلقة */
    for (var g = 0; g < floats.length; g++) {
      var fl = floats[g];
      fl.el.style.transform = 'translateY(' + (Math.sin(t * 1.1 + fl.ph) * 14 * u).toFixed(1) + 'px)';
    }
    for (var h = 0; h < figpops.length; h++) {
      var fq = sceneAt(t);
      var hq = q01(t, fq.start, fq.dur);
      figpops[h].style.setProperty('--tilt', ((hq - 0.5) * 3).toFixed(2) + 'deg');
      if (figpops[h].closest('section') === fq.el) {
        figpops[h].style.transform = (figpops[h].style.transform || '').replace(/ rotate\\([^)]*\\)/g, '') + ' rotate(' + ((hq - 0.5) * 3).toFixed(2) + 'deg)';
      }
    }
    /* تايبوجرافي: تتبّع الحروف بيضيق مع الوقت (tracking-in) */
    for (var n = 0; n < heroes.length; n++) {
      var hv = heroes[n];
      var hs = hv.closest('section[data-scene]');
      if (!hs) continue;
      var hstart = parseFloat(hs.getAttribute('data-start')) || 0;
      var hdur = parseFloat(hs.getAttribute('data-duration')) || 1;
      var hq2 = q01(t, hstart, hdur);
      hv.style.letterSpacing = (2.5 - 3.5 * ease('power2.inOut', hq2)).toFixed(2) + 'px';
    }
    for (var r = 0; r < rings.length; r++) {
      var rq = sceneAt(t);
      rings[r].style.opacity = String(0.35 + 0.35 * Math.sin(t * 1.4));
      rings[r].style.transform = 'scale(' + (1 + 0.06 * Math.sin(t * 0.9)).toFixed(3) + ')';
    }
  }

  if (window.fream && window.fream.onFrame) window.fream.onFrame(frame);
  else window.addEventListener('load', function(){ if (window.fream && window.fream.onFrame) window.fream.onFrame(frame); });
})();`;
}
export { runtimeJS };

/* ---------- التجميع ---------- */
const sec = (n) => (Math.max(0, n) / 1000).toFixed(3);

/**
 * يبني صفحة كاملة: مشاهد موشن جرافيك + انتقالات + كابشن + شريط تقدم.
 * audioMs لو موجودة بتمطّط/تضغط المشاهد عشان الفيديو يساوي طول الصوت بالظبط.
 */
export function composeMotionHtml({
  scenes, title = 'فريم', fps = 30, width = 1080, height = 1920,
  audioMs = 0, fitToAudio = true, fontCss = '', engine = '',
}) {
  if (!Array.isArray(scenes) || !scenes.length) throw new Error('مفيش مشاهد');
  let list = scenes.map((s, i) => ({
    text: norm(s.text || s.caption || ''),
    title: norm(s.title || ''),
    startMs: Number(s.startMs) || 0,
    endMs: Number(s.endMs) || 0,
    kind: s.kind || s.visual || '',
    _i: i,
  })).filter((s) => s.text || s.title);
  if (!list.length) throw new Error('مفيش نص في المشاهد');
  list.sort((a, b) => a.startMs - b.startMs);
  // مشهد من غير نهاية: ياخد ٢.٥ ثانية
  list.forEach((s, i) => { if (!(s.endMs > s.startMs)) s.endMs = s.startMs + 2500; });

  let totalMs = list[list.length - 1].endMs;
  // طول الصوت هو الحاكم: المشاهد تتوزّع على طوله
  if (fitToAudio && audioMs > 500 && Math.abs(totalMs - audioMs) > 250) {
    const k = audioMs / totalMs;
    list = list.map((s) => ({ ...s, startMs: Math.round(s.startMs * k), endMs: Math.round(s.endMs * k) }));
    totalMs = audioMs;
  }
  const duration = sec(totalMs);

  const parts = [];
  parts.push('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">');
  parts.push(`<meta name="viewport" content="width=${width},height=${height}">`);
  parts.push('<style>' + fontCss + CSS + '</style>');
  if (engine) parts.push('<script>' + engine + '</script>');
  parts.push('</head><body>');
  parts.push(`<div id="root" data-composition-id="web" data-template="motion" data-duration="${duration}" data-width="${width}" data-height="${height}" data-fps="${fps}">`);
  parts.push('<div class="bg"><i class="blob b1"></i><i class="blob b2"></i><i class="blob b3"></i><div class="mesh"></div></div>');
  parts.push('<div id="cam">');

  list.forEach((s, i) => {
    const durMs = s.endMs - s.startMs;
    const kind = pickKind(s, i, list.length);
    const build = BUILDERS[kind] || figureScene;
    const pal = i % PALETTES.length;
    parts.push(`<section class="clip scene" data-scene data-start="${sec(s.startMs)}" data-duration="${sec(durMs)}" data-kind="${kind}" data-pal="${pal}">` +
      build(s, i, durMs) + '</section>');
  });
  parts.push('</div>');

  // انتقالات على حدود المشاهد (مش على أول مشهد)
  list.slice(1).forEach((s, i) => {
    parts.push(`<div class="trans" data-start="${sec(s.startMs - 280)}" data-duration="0.62"><i></i></div>`);
  });

  // الكابشن: نص المستخدم بالحرف، مع تلوين الكلمة اللي بتتقال
  parts.push('<div class="caption">');
  list.forEach((s) => {
    const w = words(s.text).map((x) => `<span class="w">${esc(x)}</span>`).join(' ');
    parts.push(`<span class="cap karaoke" data-start="${sec(s.startMs)}" data-duration="${sec(s.endMs - s.startMs)}">${w}</span>`);
  });
  parts.push('</div>');

  parts.push(`<div class="bar"><b data-progress data-start="0" data-duration="${duration}"></b></div>`);
  parts.push(`<header class="top"><span class="dot"></span><span class="brand">${esc(title)}</span></header>`);
  parts.push('</div>');
  parts.push('<script>' + runtimeJS(PALETTES) + '</script>');
  parts.push('</body></html>');
  return parts.join('\n');
}
