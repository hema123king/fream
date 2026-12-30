/**
 * Builds the scene HTML in the browser, from the repo's own stylesheet, fonts and engine.
 * Same markup and same engine the app renders with; nothing here is a second implementation
 * of the look.
 */
export async function composeInBrowser({ scenes, title = 'فريم', fps = 30, width = 1080, height = 1920, base = './' }) {
  const [css, engine] = await Promise.all([
    fetch(base + 'template.css').then(r => r.text()),
    fetch(base + 'assets/engine/fream.js').then(r => r.text()),
  ]);
  const fonts = ['Cairo-400.ttf', 'Cairo-700.ttf', 'Cairo-900.ttf'];
  const faces = [];
  for (const f of fonts) {
    const buf = await fetch(base + 'assets/fonts/' + f).then(r => r.arrayBuffer());
    const b64 = btoa(String.fromCharCode(...new Uint8Array(buf)));
    const weight = Number((f.match(/-(\d{3})\./) || [0, 400])[1]);
    faces.push(`@font-face{font-family:'Cairo';font-weight:${weight};font-style:normal;font-display:block;` +
      `src:url(data:font/ttf;base64,${b64}) format('truetype');}`);
  }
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
  out.push(`<div id="root" data-composition-id="web" data-template="whiteboard" data-duration="${dur}" data-width="${width}" data-height="${height}" data-fps="${fps}">`);
  const titles = scenes.map(s => {
    const t = String(s.title || '').trim();
    return t ? `<span class="brand" data-start="${(s.startMs/1000).toFixed(3)}" data-duration="${Math.max(0.3,(s.endMs-s.startMs)/1000).toFixed(3)}">${esc(t)}</span>` : '';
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
