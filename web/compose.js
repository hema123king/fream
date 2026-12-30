/**
 * Builds the scene HTML in the browser, from the repo's own stylesheet, fonts and engine.
 * Same markup and same engine the app renders with; nothing here is a second implementation
 * of the look.
 */
const FONT_FILES = {
  'Cairo': [['Cairo-400.ttf', 400], ['Cairo-700.ttf', 700], ['Cairo-900.ttf', 900]],
  'Tajawal': [['Tajawal-400.ttf', 400], ['Tajawal-700.ttf', 700], ['Tajawal-900.ttf', 900]],
  'Amiri': [['Amiri-400.ttf', 400], ['Amiri-700.ttf', 700]],
  'Aref Ruqaa': [['ArefRuqaa-Regular.ttf', 400], ['ArefRuqaa-Bold.ttf', 700]],
  'Cabin Sketch': [['CabinSketch-Regular.ttf', 400], ['CabinSketch-Bold.ttf', 700]],
  'Schoolbell': [['Schoolbell-Regular.ttf', 400]],
};

export const TEMPLATES = [
  { id: 'whiteboard', name: 'سبورة بيضاء' }, { id: 'chalk', name: 'طباشير' },
  { id: 'cartoon', name: 'كرتون' }, { id: 'night', name: 'ليل' },
  { id: 'paper', name: 'ورق' }, { id: 'typogrid', name: 'شبكة حروف' },
  { id: 'typeword', name: 'كلمة كبيرة' }, { id: 'promo', name: 'برومو' },
  { id: 'data', name: 'بيانات' }, { id: 'math', name: 'رياضة' },
  { id: 'micro', name: 'ميكرو' }, { id: 'docu', name: 'دوكو' },
  { id: 'scroll', name: 'سكرول' },
];

export async function composeInBrowser({ scenes, title = 'فريم', fps = 30, width = 1080, height = 1920, base = './', template = 'whiteboard' }) {
  const [cssRaw, engine] = await Promise.all([
    fetch(base + 'template-' + template + '.css').then(r => r.ok ? r.text() : fetch(base + 'template.css').then(x => x.text())),
    fetch(base + 'assets/engine/fream.js').then(r => r.text()),
  ]);
  const wanted = new Set();
  for (const m of cssRaw.matchAll(/font-family:\s*'([^']+)'/g)) wanted.add(m[1]);
  for (const m of cssRaw.matchAll(/--[a-z-]+\s*:\s*'([^']+)'/g)) wanted.add(m[1]);
  const picked = [];
  for (const [family, list] of Object.entries(FONT_FILES)) {
    if (wanted.has(family)) for (const [file, weight] of list) picked.push([family, file, weight]);
  }
  if (!picked.length) picked.push(['Cairo', 'Cairo-400.ttf', 400], ['Cairo', 'Cairo-900.ttf', 900]);
  const faces = [];
  for (const [family, f, weight] of picked) {
    const buf = await fetch(base + 'assets/fonts/' + f).then(r => r.arrayBuffer());
    const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
    faces.push(`@font-face{font-family:'${family}';font-weight:${weight};font-style:normal;font-display:block;` +
      `src:url(data:font/ttf;base64,${b64}) format('truetype');}`);
  }
  const css = cssRaw;
  const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const lines = (t, max = 2) => {
    const w = String(t).trim().split(/\s+/).filter(Boolean);
    if (w.length <= max) return w;
    const per = Math.ceil(w.length / max), out = [];
    for (let i = 0; i < w.length; i += per) out.push(w.slice(i, i + per).join(' '));
    return out.slice(0, max);
  };
  const total = Math.max(...scenes.map(s => s.endMs));
  const dur = (total / 1000).toFixed(3);
  const out = [];
  out.push('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">');
  out.push(`<meta name="viewport" content="width=${width},height=${height}">`);
  out.push('<style>' + faces.join('\n') + css.replace(/@font-face\{[^}]*\}/g, '') + '</style>');
  out.push('<script>' + engine + '</script></head><body>');
  out.push(`<div id="root" data-composition-id="web" data-template="${template}" data-duration="${dur}" data-width="${width}" data-height="${height}" data-fps="${fps}">`);
  const norm = x => String(x || '').replace(/\s+/g, ' ').trim();
  const titles = scenes.map(s => {
    const t = norm(s.title);
    if (!t || t === norm(s.text)) return '';
    return `<span class="brand" data-start="${(s.startMs/1000).toFixed(3)}" data-duration="${Math.max(0.3,(s.endMs-s.startMs)/1000).toFixed(3)}">${esc(t)}</span>`;
  }).join('');
  out.push(`<header class="top"><span class="dot"></span>${titles}</header>`);
  out.push(`<div class="bar"><b data-progress data-start="0" data-duration="${dur}"></b></div><div class="grain"></div>`);
  for (const s of scenes) {
    const ls = lines(s.text);
    const spans = ls.map((ln, i) => {
      const last = i === ls.length - 1;
      return `<span class="ln${last ? ' ln-last' : ''}" data-in="${120 + i * 200}" data-anim="rise" data-dur="620">${esc(ln)}${last ? '<i class="ul" data-in="760" data-anim="draw" data-dur="420"></i>' : ''}</span>`;
    }).join('');
    out.push(`<section class="clip scene" data-start="${(s.startMs/1000).toFixed(3)}" data-duration="${Math.max(0.3,(s.endMs-s.startMs)/1000).toFixed(3)}" data-scene-type="hook"><div class="stage center"><h1 class="head">${spans}</h1></div></section>`);
  }
  out.push('<div class="caption" id="caption">');
  for (const s of scenes) out.push(`<span class="cap" data-start="${(s.startMs/1000).toFixed(3)}" data-duration="${Math.max(0.3,(s.endMs-s.startMs)/1000).toFixed(3)}">${esc(s.text)}</span>`);
  out.push('</div></div></body></html>');
  return out.join('\n');
}
