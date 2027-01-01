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

/** @font-face rules for a set of families, inlined as base64 (the renderer has no files). */
export function fontFacesCss(families = ['Cairo', 'Tajawal']) {
  const faces = [];
  for (const family of families) {
    const list = FONT_FILES[family];
    if (!list) continue;
    for (const [file, weight] of list) {
      const b64 = fs.readFileSync(path.join(ASSETS, 'fonts', file)).toString('base64');
      faces.push(`@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;` +
        `font-display:block;src:url(data:font/ttf;base64,${b64}) format('truetype');}`);
    }
  }
  return faces.join('\n');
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
const SCENE_CYCLE = ['figure'];
import { pickFigure, figureSvg } from './illustrations.mjs';
import { composeMotionHtml } from './motion.mjs';
import { composeReelHtml, STYLE as REEL_STYLE } from './style-reel.mjs';

function splitLines(text, max) {
  const w = String(text).trim().split(/\s+/).filter(Boolean);
  if (w.length <= max) return w;
  const per = Math.ceil(w.length / max), out = [];
  for (let i = 0; i < w.length; i += per) out.push(w.slice(i, i + per).join(' '));
  return out.slice(0, max);
}

function sceneBody(kind, s, index) {
  // كل مشهد: عنوان فوق + رسمة مركّبة كبيرة في النص بتترسم على مدى المشهد + الكابشن تحت
  const words = String(s.text).trim().split(/\s+/).filter(Boolean);
  const title = (s.title && String(s.title).trim()) || words.slice(0, 4).join(' ');
  const durMs = Math.max(1500, (s.endMs || 0) - (s.startMs || 0));
  const fig = pickFigure(s, index);
  const svg = figureSvg(fig, { fromMs: 260, toMs: Math.max(1200, durMs - 700), size: 78 });
  return `<div class="stage center figscene">
    <h1 class="ttl" data-in="120" data-anim="rise" data-dur="560">${esc(title)}</h1>
    <div class="fig" style="color:var(--ink);display:flex;align-items:center;justify-content:center;margin:calc(26 * var(--u)) 0">${svg}</div>
  </div>`;
}

const FIG_CSS = `<style>
  .figscene{justify-content:center;padding-top:calc(120 * var(--u));padding-bottom:calc(330 * var(--u))}
  .figscene .kicker{font-size:calc(30 * var(--u));font-weight:800;color:var(--accent);letter-spacing:.5px;margin-bottom:calc(10 * var(--u))}
  .figscene .ttl{font-size:calc(92 * var(--u));font-weight:900;line-height:1.3;text-align:center;max-width:calc(900 * var(--u));margin:0}
  .figscene .fig svg{stroke:var(--ink);display:block}
  .figscene .fig{margin:calc(18 * var(--u)) 0 0}
</style>`;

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
/**
 * خطوط الريل: Cairo variable + Tajawal من fonts/ جوه المستودع.
 * خط Cairo المدمج في التطبيق بيطلع الحروف العربية مفككة، فمش بنستخدمه هنا.
 */
export function reelFontCss() {
  const dir = new URL('./fonts/', import.meta.url).pathname;
  const faces = [
    ['Cairo', 'cairo-var.ttf', '200 1000'],
    ['Tajawal', 'Tajawal-Regular.ttf', '400'],
    ['Tajawal', 'Tajawal-Bold.ttf', '700 900'],
  ];
  let css = '';
  for (const [fam, file, weight] of faces) {
    const f = path.join(dir, file);
    if (!fs.existsSync(f)) continue;
    css += `@font-face{font-family:'${fam}';src:url(data:font/ttf;base64,${fs.readFileSync(f).toString('base64')}) format('truetype');font-weight:${weight};font-display:block}\n`;
  }
  return css;
}

export function composeSceneHtml({ scenes, title = 'فريم', fps = 30, width = 1080, height = 1920, withFonts = true, template = 'whiteboard', audioMs = 0, timing = '', motion = true, style = '' }) {
  // هوية «فلات كارد»: كادر أفقي وإيقاع سريع
  if (style === 'flatcards' || template === 'flatcards') {
    return composeReelHtml({
      scenes, title, fps,
      width: Number(width) || 1920, height: Number(height) || 1080,
      fontCss: withFonts ? reelFontCss() : '',
      engine: ENGINE,
    });
  }
  if (motion) {
    return composeMotionHtml({
      scenes, title, fps, width, height,
      audioMs: Number(audioMs) || 0,
      // محاذاة Whisper توقيتاتها مطلقة على الصوت، فمش بنعيد مطّها
      fitToAudio: timing !== 'aligned',
      fontCss: withFonts ? fontFacesCss(['Cairo', 'Tajawal']) : '',
      engine: ENGINE,
    });
  }
  if (!Array.isArray(scenes) || scenes.length === 0) throw new Error('مفيش مشاهد');
  const total = Math.max(...scenes.map(s => s.endMs));
  const durationSec = (total / 1000).toFixed(3);
  const parts = [];
  parts.push('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">');
  parts.push(`<meta name="viewport" content="width=${width},height=${height}">`);
  parts.push('<style>' + styleWithFonts({ withFonts, template }) + FIG_CSS + '</style>');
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
    // نوع المشهد بقى رسمة مركّبة؛ الـvisual لو اتبعت بيختار الرسمة نفسها
    const kind = 'figure';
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
