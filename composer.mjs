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

  for (const s of scenes) {
    const start = (s.startMs / 1000).toFixed(3);
    const dur = Math.max(0.3, (s.endMs - s.startMs) / 1000).toFixed(3);
    const ls = lines(s.text);
    const spans = ls.map((ln, i) => {
      const last = i === ls.length - 1;
      const underline = last ? `<i class="ul" data-in="760" data-anim="draw" data-dur="420"></i>` : '';
      return `<span class="ln${last ? ' ln-last' : ''}" data-in="${120 + i * 200}" data-anim="rise" data-dur="620">${esc(ln)}${underline}</span>`;
    }).join('');
    parts.push(`<section class="clip scene" data-start="${start}" data-duration="${dur}" data-scene-type="hook">` +
      `<div class="stage center"><h1 class="head">${spans}</h1></div></section>`);
  }

  parts.push('<div class="caption" id="caption">');
  for (const s of scenes) {
    parts.push(`<span class="cap" data-start="${(s.startMs / 1000).toFixed(3)}" data-duration="${Math.max(0.3, (s.endMs - s.startMs) / 1000).toFixed(3)}">${esc(s.text)}</span>`);
  }
  parts.push('</div></div></body></html>');
  return parts.join('\n');
}
