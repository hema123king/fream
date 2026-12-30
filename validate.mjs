/**
 * Checks a composition the way a person would: does each scene actually draw something,
 * or is it a wall of text? A scene with no svg/canvas/img and no shape element is text only.
 */
const SHAPE_TAGS = /<(svg|canvas|img|path|circle|rect|line|polygon|polyline|ellipse)\b/i;
const SHAPE_CLASS = /class="[^"]*\b(ico|card|pill|figure|browser|stick|chart|bar|dot|grid|ring|arrow|shape|diagram|markline|num)\b/i;

export function sceneReport(html) {
  const sections = [...html.matchAll(/<section[^>]*data-scene-type="([^"]*)"[^>]*>([\s\S]*?)<\/section>/g)];
  const out = sections.map((m, i) => {
    const body = m[2];
    const shapes = (body.match(new RegExp(SHAPE_TAGS.source, 'gi')) || []).length;
    const classShapes = (body.match(new RegExp(SHAPE_CLASS.source, 'gi')) || []).length;
    const text = body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const textOnly = shapes === 0 && classShapes === 0;
    return { index: i + 1, type: m[1], shapes, classShapes, chars: text.length, textOnly };
  });
  const textOnly = out.filter(s => s.textOnly).length;
  return { scenes: out, textOnly, ok: textOnly === 0, message: textOnly === 0
    ? 'كل المشاهد فيها عناصر مرسومة'
    : `${textOnly} مشهد نص بس من غير أي رسم` };
}
