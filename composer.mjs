import fs from 'fs';
import path from 'path';

const ASSETS = process.env.FREAM_ASSETS || '/workspace/framek/app/src/main/assets';
const ENGINE = fs.readFileSync(path.join(ASSETS, 'engine/fream.js'), 'utf8');

/**
 * Every font the app ships, inlined into the page and declared to the renderer.
 * A template that asks for a family we do not have fails loudly instead of falling back
 * to a system font: that fallback is what made the video look wrong.
 */
// CSS family name -> the files that provide it, with the weight each file carries
const FONT_FILES = {
  'Cairo': [['Cairo-400.ttf', 400], ['Cairo-700.ttf', 700], ['Cairo-900.ttf', 900]],
  'Tajawal': [['Tajawal-400.ttf', 400], ['Tajawal-700.ttf', 700], ['Tajawal-900.ttf', 900]],
  'Amiri': [['Amiri-400.ttf', 400], ['Amiri-700.ttf', 700]],
  'Aref Ruqaa': [['ArefRuqaa-Regular.ttf', 400], ['ArefRuqaa-Bold.ttf', 700]],
  'Cabin Sketch': [['CabinSketch-Regular.ttf', 400], ['CabinSketch-Bold.ttf', 700]],
  'Schoolbell': [['Schoolbell-Regular.ttf', 400]],
};

export const TEMPLATES = [
  { id: 'whiteboard', name: 'سبورة بيضاء' },
  { id: 'chalk', name: 'طباشير' },
  { id: 'cartoon', name: 'كرتون' },
  { id: 'night', name: 'ليل' },
  { id: 'paper', name: 'ورق' },
  { id: 'typogrid', name: 'شبكة حروف' },
  { id: 'typeword', name: 'كلمة كبيرة' },
  { id: 'promo', name: 'برومو' },
  { id: 'data', name: 'بيانات' },
  { id: 'math', name: 'رياضة' },
  { id: 'micro', name: 'ميكرو' },
  { id: 'docu', name: 'دوكو' },
  { id: 'scroll', name: 'سكرول' },
];

function templateCss(templateId) {
  const f = new URL('./template-' + (templateId || 'whiteboard') + '.css', import.meta.url).pathname;
  const fallback = new URL('./template.css', import.meta.url).pathname;
  return fs.readFileSync(fs.existsSync(f) ? f : fallback, 'utf8');
}

function allFonts() {
  const dir = path.join(ASSETS, 'fonts');
  if (!fs.existsSync(dir)) throw new Error('مجلد الخطوط مش موجود: ' + dir);
  return fs.readdirSync(dir).filter(f => /\.(ttf|otf)$/i.test(f)).sort();
}

function fontFamily(file) {
  const stem = file.replace(/\.(ttf|otf)$/i, '');
  const i = stem.lastIndexOf('-');
  return i > 0 ? stem.slice(0, i) : stem;
}

function styleWithFonts({ withFonts = true, template = 'whiteboard' } = {}) {
  let css = process.env.FREAM_CSS ? fs.readFileSync(process.env.FREAM_CSS, 'utf8') : templateCss(template);
  if (!withFonts) return css;                       // the "before" state: no faces, system fallback
  // the stylesheet's own @font-face rules point at relative files the renderer does not have;
  // they are replaced by the inlined faces below
  css = css.replace(/@font-face\{[^}]*\}/g, '');
  const wanted = new Set();
  for (const m of css.matchAll(/font-family:\s*'([^']+)'/g)) wanted.add(m[1]);
  // templates set the family through a custom property (--font) rather than a literal rule
  for (const m of css.matchAll(/--[a-z-]+\s*:\s*'([^']+)'/g)) wanted.add(m[1]);
  const picked = [];
  for (const [family, list] of Object.entries(FONT_FILES)) {
    if (wanted.has(family)) for (const [file, weight] of list) picked.push([family, file, weight]);
  }
  if (!picked.length) {
    for (const file of allFonts()) {
      const m = file.match(/-(\d{3})\.(ttf|otf)$/i);
      picked.push([fontFamily(file), file, m ? Number(m[1]) : (/Bold/i.test(file) ? 700 : 400)]);
    }
  }
  const faces = [];
  for (const [family, file, weight] of picked) {
    const b64 = fs.readFileSync(path.join(ASSETS, 'fonts', file)).toString('base64');
    faces.push(`@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;` +
      `font-display:block;src:url(data:font/ttf;base64,${b64}) format('truetype');}`);
  }
  return faces.join('\n') + '\n' + css;
}

/** Families the composition actually asks for, so the page can prove they all loaded. */
export function requiredFamilies() {
  const css = fs.readFileSync(process.env.FREAM_CSS || new URL('./template.css', import.meta.url).pathname, 'utf8');
  const names = new Set(allFonts().map(fontFamily));
  const used = new Set();
  for (const m of css.matchAll(/font-family:\s*'([^']+)'/g)) {
    if (names.has(m[1])) used.add(m[1]);
  }
  return [...used];
}


const ICONS = {
  circle: '<circle cx="12" cy="12" r="8"/>',
  square: '<rect x="4" y="4" width="16" height="16" rx="3"/>',
  arrow: '<path d="M20 12H4"/><path d="M10 6l-6 6 6 6"/>',
  chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
  book: '<path d="M4 5h7v15H4z"/><path d="M13 5h7v15h-7z"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3"/><path d="M12 4v16"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M4 13l5 5L20 6"/>',
  bulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3 11v4h6v-4a6 6 0 0 0-3-11z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
};

const iconSvg = (name, size, delay) =>
  `<div class="ico" data-in="${delay}" data-anim="pop" data-dur="520"><svg viewBox="0 0 24 24" width="calc(${size} * var(--u))" height="calc(${size} * var(--u))" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.circle}</svg></div>`;

/** Scene types: every one of them draws real elements on screen, not only text. */
const SCENE_CYCLE = ['hook', 'cards', 'icon', 'pills', 'number', 'chart'];

function splitLines(text, max) {
  const w = String(text).trim().split(/\s+/).filter(Boolean);
  if (w.length <= max) return w;
  const per = Math.ceil(w.length / max), out = [];
  for (let i = 0; i < w.length; i += per) out.push(w.slice(i, i + per).join(' '));
  return out.slice(0, max);
}

function sceneBody(kind, s, index) {
  const words = String(s.text).trim().split(/\s+/).filter(Boolean);
  const short = (n) => words.slice(0, n).join(' ');
  const rest = (n) => words.slice(n).join(' ');

  if (kind === 'cards') {
    const cut = Math.max(2, Math.ceil(words.length / 2));
    return `<div class="stage center"><div class="cards">
      <div class="card" data-in="120" data-anim="pop" data-dur="520">${iconSvg('brain', 42, 160)}<div class="clabel">${esc(short(cut))}</div></div>
      <div class="card" data-in="420" data-anim="pop" data-dur="520">${iconSvg('bulb', 42, 460)}<div class="clabel">${esc(rest(cut) || s.text)}</div></div>
    </div></div>`;
  }
  if (kind === 'pills') {
    const parts = splitLines(s.text, 3);
    return `<div class="stage center"><div class="pills">${parts.map((t, i) =>
      `<div class="pill" data-in="${140 + i * 220}" data-anim="slide" data-dur="520"><span class="num">${i + 1}</span><span class="ptext">${esc(t)}</span></div>`).join('')}</div></div>`;
  }
  if (kind === 'chart') {
    const bars = [0.45, 0.7, 0.9, 0.6].map((h, i) =>
      `<rect x="${40 + i * 70}" y="${180 - h * 140}" width="44" height="${h * 140}" rx="8" fill="currentColor" opacity="0.9" data-in="${140 + i * 160}" data-anim="grow" data-dur="560"/>`).join('');
    return `<div class="stage center"><div class="figure" style="color:var(--ink);text-align:center">
      <svg viewBox="0 0 320 200" width="calc(340 * var(--u))" height="calc(212 * var(--u))">${bars}
      <line x1="20" y1="182" x2="300" y2="182" stroke="currentColor" stroke-width="3" opacity="0.35"/></svg>
      <div class="clabel" data-in="900" data-anim="rise" data-dur="520">${esc(short(8))}</div></div></div>`;
  }
  if (kind === 'number') {
    return `<div class="stage center">
      <div class="num" style="font-size:calc(220 * var(--u));font-weight:900;line-height:1;color:var(--accent)" data-in="120" data-anim="pop" data-dur="620">${index + 1}</div>
      <div class="head" style="font-size:calc(52 * var(--u))"><span class="ln" data-in="480" data-anim="rise" data-dur="560">${esc(short(6))}</span></div>
    </div>`;
  }
  if (kind === 'icon') {
    return `<div class="stage center">${iconSvg('target', 150, 120)}
      <div class="head" style="font-size:calc(56 * var(--u))"><span class="ln ln-last" data-in="420" data-anim="rise" data-dur="560">${esc(short(7))}<i class="ul" data-in="820" data-anim="draw" data-dur="420"></i></span></div>
    </div>`;
  }
  // مشهد طويل من غير حركة = سلايد ثابت: بنضيف عناصر بترسم على مدى المشهد كله
  const beats = (s.endMs - s.startMs) / 1000;
  if (beats > 4.5) {
    const t = (sec) => Math.round(sec * 1000);
    return `<div class="stage center">
      <div class="head" style="font-size:calc(64 * var(--u))"><span class="ln" data-in="120" data-anim="rise" data-dur="620">${esc(short(7))}</span></div>
      <div class="row" style="display:flex;gap:calc(28 * var(--u));margin-top:calc(34 * var(--u))">
        ${iconSvg('brain', 74, t(1.4))}
        ${iconSvg('bulb', 74, t(2.2))}
        ${iconSvg('target', 74, t(3.0))}
      </div>
      <div class="head" style="font-size:calc(44 * var(--u));margin-top:calc(30 * var(--u))"><span class="ln ln-last" data-in="${t(Math.min(beats - 1.6, 4.2))}" data-anim="rise" data-dur="620">${esc(rest(7))}<i class="ul" data-in="${t(Math.min(beats - 0.8, 5))}" data-anim="draw" data-dur="560"></i></span></div>
    </div>`;
  }
  const ls = splitLines(s.text, 2);
  const spans = ls.map((ln, i) => {
    const last = i === ls.length - 1;
    return `<span class="ln${last ? ' ln-last' : ''}" data-in="${120 + i * 200}" data-anim="rise" data-dur="620">${esc(ln)}${last ? '<i class="ul" data-in="760" data-anim="draw" data-dur="420"></i>' : ''}</span>`;
  }).join('');
  return `<div class="stage center"><h1 class="head">${spans}</h1>
    <div class="row" style="display:flex;gap:calc(26 * var(--u));margin-top:calc(40 * var(--u))">${iconSvg('brain', 58, 1100)}${iconSvg('spark', 58, 1400)}</div>
  </div>`;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Splits a scene's words into at most two lines, the way the app's headline scene does. */
function lines(text, max = 2) {
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  if (words.length <= max) return words;
  const per = Math.ceil(words.length / max);
  const out = [];
  for (let i = 0; i < words.length; i += per) out.push(words.slice(i, i + per).join(' '));
  return out.slice(0, max);
}

/**
 * Builds a scene composition with the same markup and the same engine the app renders with.
 * scenes: [{ text, startMs, endMs }]
 */
export function composeSceneHtml({ scenes, title = 'فريم', fps = 30, width = 1080, height = 1920, withFonts = true, template = 'whiteboard' }) {
  if (!Array.isArray(scenes) || scenes.length === 0) throw new Error('مفيش مشاهد');
  const total = Math.max(...scenes.map(s => s.endMs));
  const durationSec = (total / 1000).toFixed(3);
  const parts = [];
  parts.push('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">');
  parts.push(`<meta name="viewport" content="width=${width},height=${height}">`);
  parts.push('<style>' + styleWithFonts({ withFonts, template }) + '</style>');
  parts.push('<script>' + ENGINE + '</script></head><body>');
  parts.push(`<div id="root" data-composition-id="web" data-template="${template}" data-duration="${durationSec}" data-width="${width}" data-height="${height}" data-fps="${fps}">`);
  // the header carries the scene that is on screen right now, and nothing else
  const norm = (x) => String(x || '').replace(/\s+/g, ' ').trim();
  const titles = scenes.map((s) => {
    const t = norm(s.title);
    // a title that only repeats the caption is not a name: the bar stays empty instead
    if (!t || t === norm(s.text)) return '';
    return `<span class="brand" data-start="${(s.startMs / 1000).toFixed(3)}" data-duration="${Math.max(0.3, (s.endMs - s.startMs) / 1000).toFixed(3)}">${esc(t)}</span>`;
  }).join('');
  parts.push(`<header class="top"><span class="dot"></span>${titles}</header>`);
  parts.push(`<div class="bar"><b data-progress data-start="0" data-duration="${durationSec}"></b></div>`);
  parts.push('<div class="grain"></div>');

  scenes.forEach((s, i) => {
    const start = (s.startMs / 1000).toFixed(3);
    const dur = Math.max(0.3, (s.endMs - s.startMs) / 1000).toFixed(3);
    const kind = (s.visual && String(s.visual).trim()) || SCENE_CYCLE[i % SCENE_CYCLE.length];
    parts.push(`<section class="clip scene" data-start="${start}" data-duration="${dur}" data-scene-type="${kind}">` +
      sceneBody(kind, s, i) + `</section>`);
  });

  parts.push('<div class="caption" id="caption">');
  for (const s of scenes) {
    parts.push(`<span class="cap" data-start="${(s.startMs / 1000).toFixed(3)}" data-duration="${Math.max(0.3, (s.endMs - s.startMs) / 1000).toFixed(3)}">${esc(s.text)}</span>`);
  }
  parts.push('</div></div></body></html>');
  return parts.join('\n');
}
