/**
 * Reads the scene list out of a model's reply. The reply may be a bare JSON array, a fenced
 * ```json block, or JSON followed by the HTML it wrote; we take the first array whose items
 * carry a caption (and usually a short name and timings).
 */
export function scenesFromReply(text) {
  if (!text || typeof text !== 'string') return null;
  const candidates = [];
  // fenced blocks first, then the raw text
  for (const m of text.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)) candidates.push(m[1]);
  candidates.push(text);
  for (const c of candidates) {
    const arr = firstJsonArray(c);
    if (!arr) continue;
    const scenes = arr.map(toScene).filter(Boolean);
    if (scenes.length) return scenes;
  }
  return null;
}

function firstJsonArray(text) {
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== '[') continue;
    const slice = balanced(text, i);
    if (!slice) continue;
    try {
      const v = JSON.parse(slice);
      if (Array.isArray(v) && v.length) return v;
    } catch (e) { /* keep looking */ }
  }
  return null;
}

function balanced(text, start) {
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') { inStr = true; continue; }
    if (ch === '[' || ch === '{') depth++;
    else if (ch === ']' || ch === '}') {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  return null;
}

function num(v) {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const n = Number(v.replace(/[^\d.]/g, ''));
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

function toScene(o) {
  if (!o || typeof o !== 'object') return null;
  const caption = o.caption || o.text || o.script || o.line;
  if (!caption) return null;
  const name = o.name || o.title || o.scene_name || '';
  const start = num(o.start ?? o.startMs ?? o.start_time);
  const end = num(o.end ?? o.endMs ?? o.end_time);
  const startMs = start === null ? null : (start < 1000 ? Math.round(start * 1000) : Math.round(start));
  const endMs = end === null ? null : (end < 1000 ? Math.round(end * 1000) : Math.round(end));
  return { text: String(caption).trim(), title: String(name).trim(), startMs, endMs };
}
