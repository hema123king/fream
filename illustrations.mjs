/**
 * مكتبة رسمات مركّبة: كل رسمة SVG مبنية من أجزاء كتير، وكل جزء بيترسم بخط
 * (pathLength="1" + data-anim="drawpath") على مدى المشهد. مفيش أيقونات صغيرة.
 */

const P = (d, extra = '') =>
  `<path d="${d}" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" pathLength="1" ${extra}/>`;

const C = (cx, cy, r, extra = '') =>
  `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="9" pathLength="1" ${extra}/>`;

/** كل رسمة: أجزاء بالترتيب اللي بترسم بيه، viewBox 0 0 600 600 */
export const FIGURES = {
  // دماغ + شرارة: التفكير والحفظ
  brain: () => [
    P('M300 128c-34-30-96-30-124 6-22 4-42 24-42 52 0 14 6 26 14 36-10 12-14 26-12 40 4 30 30 52 60 52 8 18 26 30 48 30h56c22 0 40-12 48-30 30 0 56-22 60-52 2-14-2-28-12-40 8-10 14-22 14-36 0-28-20-48-42-52-28-36-90-36-124-6z'),
    P('M300 128v276'),
    P('M206 200c22-8 44 2 50 22s-6 40-26 40'),
    P('M394 200c-22-8-44 2-50 22s6 40 26 40'),
    P('M210 300c20-6 40 4 44 22s-6 34-24 34'),
    P('M390 300c-20-6-40 4-44 22s6 34 24 34'),
    P('M276 404v40c0 18 10 30 24 30s24-12 24-30v-40'),
    P('M300 60v-26M258 68l-14-24M342 68l14-24'),
    C(300, 268, 26),
  ],

  // كتاب مفتوح + مصباح فوقه: المعلومة
  book: () => [
    P('M120 300c60-30 120-30 180 0 60-30 120-30 180 0v180c-60-30-120-30-180 0-60-30-120-30-180 0z'),
    P('M300 300v180'),
    P('M160 350h90M160 390h90M160 430h70'),
    P('M350 350h90M350 390h90M370 430h70'),
    P('M300 250v-40'),
    C(300, 160, 60),
    P('M300 100v-30M232 130l-22-22M368 130l22-22M220 190h-30M380 190h30'),
  ],

  // ساعة: الوقت والتوقيت
  clock: () => [
    C(300, 300, 170),
    C(300, 300, 150),
    P('M300 180v120l80 60'),
    P('M300 140v-24M300 460v24M160 300h-24M460 300h24'),
    P('M186 186l-18-18M414 186l18-18M186 414l-18 18M414 414l18 18'),
    P('M120 520h360'),
  ],

  // ورقة امتحان + علامات: الاختبار
  exam: () => [
    P('M170 90h230l60 60v360H170z'),
    P('M400 90v60h60'),
    P('M215 220h180M215 270h180M215 320h120'),
    P('M225 400l26 26 46-56'),
    P('M330 400h80'),
    P('M470 380l60-60M500 350l30-30'),
    P('M120 200v200M120 200h30M120 400h30'),
  ],

  // شخص بيفكر + فقاعة: التخيل والنسيان
  person: () => [
    C(280, 140, 46),
    P('M280 186v150'),
    P('M280 230l-70 60M280 230l70 60'),
    P('M280 336l-56 120M280 336l56 120'),
    C(400, 150, 20),
    C(440, 110, 12),
    C(468, 82, 8),
    P('M280 430h140M280 460h90'),
  ],

  // رسم بياني صاعد: النمو والنتيجة
  chart: () => [
    P('M120 480h380'),
    P('M120 480V140'),
    `<rect x="160" y="360" width="70" height="120" fill="none" stroke="currentColor" stroke-width="9" pathLength="1" data-part="1"/>`,
    `<rect x="260" y="290" width="70" height="190" fill="none" stroke="currentColor" stroke-width="9" pathLength="1"/>`,
    `<rect x="360" y="200" width="70" height="280" fill="none" stroke="currentColor" stroke-width="9" pathLength="1"/>`,
    P('M150 330l110-60 100-70 110-70'),
    P('M470 130h50v50'),
  ],

  // هدف وسهم: الهدف والتركيز
  target: () => [
    C(300, 320, 160),
    C(300, 320, 100),
    C(300, 320, 40),
    P('M300 320L470 150'),
    P('M470 150l-60 6M470 150l-6 60'),
    P('M120 540h360'),
  ],

  // عدسة مكبّرة: البحث والمراجعة
  magnifier: () => [
    C(260, 260, 130),
    C(260, 260, 104),
    P('M352 352l110 110'),
    P('M200 260h120M260 220v80'),
    P('M150 470h160M150 510h110'),
  ],

  // كوباية قهوة: المثال
  coffee: () => [
    P('M170 260h230v140c0 50-40 90-115 90s-115-40-115-90z'),
    P('M400 290h40c30 0 50 20 50 45s-20 45-50 45h-40'),
    P('M200 530h260'),
    P('M240 200c0-30 24-30 24-60M300 190c0-30 24-30 24-60M360 200c0-30 24-30 24-60'),
  ],

  // لمبة + أشعة: الفكرة
  lamp: () => [
    C(300, 260, 110),
    P('M260 360h80v40h-80z'),
    P('M270 430h60M280 460h40'),
    P('M300 90v-40M180 130l-28-28M420 130l28-28M140 260h-40M460 260h40'),
    P('M240 300l40 40 80-80'),
  ],

  // دايرة أسهم: التكرار والاسترجاع
  loop: () => [
    P('M300 120c100 0 180 80 180 180s-80 180-180 180S120 400 120 300'),
    P('M300 120l-50-40M300 120l-50 40'),
    P('M120 300l-40 50M120 300l40 50'),
    C(300, 300, 60),
    P('M270 300h60M300 270v60'),
  ],

  // تقويم: الجدول والالتزام
  calendar: () => [
    P('M140 180h320v300H140z'),
    P('M140 260h320'),
    P('M200 180v-50M400 180v-50'),
    P('M190 320h60M280 320h60M370 320h60M190 380h60M280 380h60'),
    P('M360 400l30 30 50-60'),
  ],
};

/** كلمات مفتاحية عربية → رسمة. أول تطابق بيفوز. */
const KEYWORDS = [
  [/دماغ|مخ|تفكير|بتفكر|ذاكرة|بتفتكر|نسيان|نسيت|حفظ|تذكر/, 'brain'],
  [/كتاب|قرا|قراءة|درس|مذاكرة|معلومة|معلومات|صفحة/, 'book'],
  [/وقت|ساعة|دقيقة|ثانية|توقيت|بسرعة|بطيء/, 'clock'],
  [/امتحان|اختبار|ورقة|درجة|نتيجة|سؤال|أسئلة/, 'exam'],
  [/تخيل|تخيّل|شخص|انسان|إنسان|طالب|مدرس|معلم|انت|أنت/, 'person'],
  [/نمو|زيادة|أكتر|اكتر|أعلى|تطور|نتائج|إحصاء|رقم|أرقام|نسبة/, 'chart'],
  [/هدف|تركيز|خطة|تخطيط|وصول|نجاح/, 'target'],
  [/بحث|راجع|مراجعة|دور|اكتشف|تحقق/, 'magnifier'],
  [/قهوة|كافيين|شرب|كوباية|فنجان/, 'coffee'],
  [/فكرة|أفكار|إبداع|ابداع|ضوء|وضوح|فهم/, 'lamp'],
  [/تكرار|استرجاع|رجوع|دايرة|دورة|تعود|اعادة|إعادة/, 'loop'],
  [/يوم|أسبوع|شهر|جدول|موعد|التزام|روتين/, 'calendar'],
];

const ORDER = ['brain', 'book', 'clock', 'exam', 'person', 'chart', 'target', 'magnifier', 'coffee', 'lamp', 'loop', 'calendar'];

export function pickFigure(scene, index = 0) {
  const hint = String(scene.visual || scene.figure || '').toLowerCase().trim();
  if (hint && FIGURES[hint]) return hint;
  const text = String(scene.text || '') + ' ' + String(scene.title || '');
  for (const [re, name] of KEYWORDS) if (re.test(text)) return name;
  return ORDER[index % ORDER.length];
}

/**
 * الرسمة كاملة: كل جزء بيترسم لوحده، والتوقيتات بتتوزّع على مدة المشهد
 * عشان الحركة تفضل شغالة من أول ثانية لآخر ثانية.
 */
export function figureSvg(name, { fromMs = 150, toMs = 4000, size = 62 } = {}) {
  const parts = (FIGURES[name] || FIGURES.brain)();
  const span = Math.max(600, toMs - fromMs);
  const per = span / parts.length;
  const body = parts
    .map((part, i) => {
      const delay = Math.round(fromMs + i * per);
      const dur = Math.round(Math.max(420, per * 0.95));
      const withAnim = part.includes('data-anim')
        ? part
        : part.replace(/\/>$/, ` data-in="${delay}" data-anim="drawpath" data-dur="${dur}"/>`);
      return withAnim.includes('data-in')
        ? withAnim
        : part.replace(/\/>$/, ` data-in="${delay}" data-anim="drawpath" data-dur="${dur}"/>`);
    })
    .join('');
  const px = Math.round(size * 18);
  return `<svg viewBox="0 0 600 600" width="calc(${px} * var(--u))" height="calc(${px} * var(--u))"
    style="max-width:calc(1360 * var(--u));max-height:calc(1360 * var(--u));overflow:visible" fill="none"
    stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}
