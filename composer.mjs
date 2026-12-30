import fs from 'fs';
import path from 'path';

const ASSETS = process.env.FREAM_ASSETS || '/workspace/framek/app/src/main/assets';
const ENGINE = fs.readFileSync(path.join(ASSETS, 'engine/fream.js'), 'utf8');

/**
 * Every font the app ships, inlined into the page and declared to the renderer.
 * A template that asks for a family we do not have fails loudly instead of falling back
 * to a system font: that fallback is what made the video look wrong.
 */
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

function styleWithFonts({ withFonts = true } = {}) {
  let css = fs.readFileSync(process.env.FREAM_CSS || new URL('./template.css', import.meta.url).pathname, 'utf8');
  if (!withFonts) return css;                       // the "before" state: no faces, system fallback
  // the stylesheet's own @font-face rules point at relative files the renderer does not have;
  // they are replaced by the inlined faces below
  css = css.replace(/@font-face\{[^}]*\}/g, '');
  const faces = [];
  const only = process.env.FREAM_FONTS_ONLY === 'used';
  const used = only ? new Set(requiredFamilies()) : null;
  for (const file of allFonts()) {
    if (used && !used.has(fontFamily(file))) continue;
    const b64 = fs.readFileSync(path.join(ASSETS, 'fonts', file)).toString('base64');
    const m = file.match(/-(\d{3})\.(ttf|otf)$/i);
    const weight = m ? Number(m[1]) : (/Bold/i.test(file) ? 700 : 400);
    faces.push(`@font-face{font-family:'${fontFamily(file)}';font-weight:${weight};font-style:normal;` +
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
export function composeSceneHtml({ scenes, title = 'فريم', fps = 30, width = 1080, height = 1920, withFonts = true }) {
  if (!Array.isArray(scenes) || scenes.length === 0) throw new Error('مفيش مشاهد');
  const total = Math.max(...scenes.map(s => s.endMs));
  const durationSec = (total / 1000).toFixed(3);
  const parts = [];
  parts.push('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">');
  parts.push(`<meta name="viewport" content="width=${width},height=${height}">`);
  parts.push('<style>' + styleWithFonts({ withFonts }) + '</style>');
  parts.push('<script>' + ENGINE + '</script></head><body>');
  parts.push(`<div id="root" data-composition-id="web" data-template="whiteboard" data-duration="${durationSec}" data-width="${width}" data-height="${height}" data-fps="${fps}">`);
  // the header carries the scene that is on screen right now, and nothing else
  const titles = scenes.map((s, i) => {
    const t = String(s.title || '').trim();
    return t ? `<span class="brand" data-start="${(s.startMs / 1000).toFixed(3)}" data-duration="${Math.max(0.3, (s.endMs - s.startMs) / 1000).toFixed(3)}">${esc(t)}</span>` : '';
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
