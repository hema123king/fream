/**
 * هوية «فاصلة موشن» — v2
 * ١٦:٩، كريمي باستيل، كارت بيدخل بحركة على مستوى العنصر، رسمات SVG بتترسم،
 * ماسكوت بيرمش ويتحرك، إيقاع ماشي على الفويس.
 *
 * الهوية قابلة للنقل: توكنز CSS + مكتبة easing + برومبت ماستر.
 */

export const STYLE = {
  id: 'flatcards',
  name: 'فاصلة موشن',
  aspect: '16:9',
  width: 1920,
  height: 1080,
  tokens: {
    '--paper': '#F1EAE0',
    '--paper-lift': '#F8F4EB',
    '--lav': '#EDE6EE',
    '--mint': '#E8F0E3',
    '--rose': '#F5E4E0',
    '--ink': '#3E2318',
    '--muted': '#8A7365',
    '--green': '#1B9F4C',
    '--green-2': '#33ED68',
    '--pill': '#90EAAB',
    '--card': '#FFFFFF',
    '--radius': '26px',
    '--shadow': '0 30px 60px rgba(62,35,24,.12)',
    '--font-head': "'Cairo'",
    '--font-body': "'Tajawal'",
  },
  easing: { out: 'cubic-bezier(.16,1,.3,1)', back: 'cubic-bezier(.34,1.4,.64,1)' },
  rhythm: { hookMs: 750, cardEnterMs: 260, wordEnterMs: 200, bobMs: 1200 },
  domains: {
    food:    { bg: '#371A14', fg: '#F1EAE0', soft: '#E4703F', deep: '#5A2C22' },
    clinic:  { bg: '#E1F2DE', fg: '#3B7A4E', soft: '#8FC79A', deep: '#2F6B4A' },
    gym:     { bg: '#F9E9B8', fg: '#7E7843', soft: '#D9C46B', deep: '#5F5A33' },
    salon:   { bg: '#F7DDDA', fg: '#823437', soft: '#E2A5A0', deep: '#6B2A2D' },
    shop:    { bg: '#1B4562', fg: '#236780', soft: '#5FA8C4', deep: '#12303F' },
    app:     { bg: '#EFF5E6', fg: '#3E2318', soft: '#9FCE70', deep: '#2F6B4A' },
  },
};

export const MASTER_PROMPT = `# هوية «فاصلة موشن» — فريم

## الكادر
١٩٢٠×١٠٨٠ (١٦:٩) · ٣٠ إطار · آمن: هامش ٥٪ أفقياً و١٢٪ فوق وتحت.
الكارت على الشمال (٧٪–٦٠٪ عرض)، الكلمة على اليمين (٦٦٪–٨٨٪ عرض عند ارتفاع ٤٠٪–٥٤٪)، الماسكوت تحت يمين (٧٢٪–٨٢٪ عرض، ٦٦٪–٨٨٪ ارتفاع).

## الألوان (متغيرات CSS)
--paper #F1EAE0 · --paper-lift #F8F4EB · --lav #EDE6EE · --mint #E8F0E3 · --rose #F5E4E0
--ink #3E2318 (بني دافي، ممنوع الأسود) · --muted #8A7365
--green #1B9F4C · --green-2 #33ED68 · --pill #90EAAB
ألوان المجالات: مطعم #371A14/#E4703F · عيادة #E1F2DE/#3B7A4E · جيم #F9E9B8/#7E7843 · صالون #F7DDDA/#823437 · محل #1B4562/#236780 · تطبيق #EFF5E6/#9FCE70
الخلفية: كريمي مسطح + بقع باستيل خفيفة في الأطراف + نقط كل ٤٠ بكسل قطر ٢ بكسل شفافية ٨٪. ممنوع جراديينت قوي أو خلفية غامقة.

## الخط
عربي ديسبلاي هندسي Black (Cairo Black). الكلمة ١١٠–١٢٠ بكسل. الليبل والملاحظات Tajawal 700.
النص قصير: ٢–٥ كلمات في السطر، بلا حشو، بلا علامات ترقيم زايدة.

## الكارت
أبيض، حواف ٣٠ بكسل، إطار أبيض ٦ بكسل، ميل ثابت -٥°، ظل واسع 0 30px 60px rgba(62,35,24,.14).
فوق: شريط براوزر رفيع (٣ نقط + دومين مزيف + قفل صغير).
جوه: **رسمة كارتون لشخصية كاملة** بلون المجال (وش + عينين + رمش + خدود + أيدين + أداة المهنة)، مش أيقونة مسطحة.
حول الشخصية: نجوم لامعة (sparkles) + دايرة فاتحة ورا الراس + ظل أرضي.
فوق شمال الكارت: pill أبيض «برانشك هنا».

## الكلمة
كلمة واحدة كبيرة بلون المجال على اليمين + «؟» لو سؤال + هايلايت مستطيل تحت نص الكلمة (٥٥٪ من ارتفاعها) بيتكوّن من اليمين للشمال في ٠٫٢ ثانية.

## الماسكوت
خروف أبيض flat تحت يمين (ارتفاع ~٢٦٠ بكسل) شايل كلابر بورد.
حركة دايمة: تنفّس (فوق/تحت ٨ بكسل كل ١٫٢ ث)، **رمشة** كل ٣ ثواني (العين scaleY 0.1 في ١٤٠ مللي)، رعشة ودن عند القطعات، ونطة صغيرة عند ظهوره.

## الحركة — القاعدة الأولى
**ممنوع إن العنصر كله يتحرك كوحدة واحدة وبس.** كل عنصر جوه المشهد له حركة خاصة:
- الخطوط والأشكال بتترسم: SVG pathLength=1 + stroke-dashoffset من ١ لـ٠.
- الأيقونات بتتبني قطعة قطعة: كل شكل له data-in متأخر ٤٠–٦٠ مللي عن اللي قبله.
- الكارت بيدخل بـ3D flip (rotateY -٢٢° → ٠) + سكيل ٠٫٩٤ → ١، مش سلايد.
- الكلمة بتطلع كلمة كلمة (stagger ٧٠ مللي) والهايلايت بعدها بـ٦٠ مللي.
- الشخصية: الراس تنزل، العين تفتح، اليد ترفع الأداة، sparkles تلمع.
- easing: out cubic-bezier(.16,1,.3,1) · back cubic-bezier(.34,1.4,.64,1). ممنوع linear أو أبطأ من ٠٫٣ ث.

## الإيقاع
الفويس هو الميترونوم: كل مشهد يبدأ وينتهي مع سطر الفويس، والحركة تخلص مع آخر كلمة في السطر.

## الصوت
فويس واحد + **مؤثر واحد خفيف** (whoosh) على القطعات الكبيرة بس — مش على كل قطعة. مفيش موسيقى.`;

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const sec = (n) => (Math.max(0, n) / 1000).toFixed(3);

/* ---------------- رسمات الشخصيات ---------------- */
/* كل شخصية: وش + عينين برمش + خدود + جسم + أداة المهنة. كل جزء له data-in خاص. */

const DEFS = `
<defs>
  <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE3CF"/><stop offset="1" stop-color="#F2C9AE"/></linearGradient>
  <linearGradient id="skinD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E8B394"/><stop offset="1" stop-color="#D79A7B"/></linearGradient>
  <linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4F6F8"/><stop offset="1" stop-color="#C7CDD6"/></linearGradient>
  <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".85"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
  <linearGradient id="warm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7B267"/><stop offset="1" stop-color="#E4703F"/></linearGradient>
</defs>`;

const FACE = (cx, cy, r, skin, o = {}) => `
  <ellipse cx="${cx}" cy="${cy + r * 0.02}" rx="${r}" ry="${r * 1.02}" fill="${skin}"/>
  <ellipse cx="${cx - r * 0.62}" cy="${cy + r * 0.22}" rx="${r * 0.16}" ry="${r * 0.11}" fill="#F09A8E" opacity=".55" data-in="${o.blush || 520}" data-anim="pop" data-dur="180"/>
  <ellipse cx="${cx + r * 0.62}" cy="${cy + r * 0.22}" rx="${r * 0.16}" ry="${r * 0.11}" fill="#F09A8E" opacity=".55" data-in="${o.blush || 520}" data-anim="pop" data-dur="180"/>
  <g data-blink data-start="0">
    <ellipse cx="${cx - r * 0.34}" cy="${cy - r * 0.06}" rx="${r * 0.09}" ry="${r * 0.12}" fill="#3E2318"/>
    <ellipse cx="${cx + r * 0.34}" cy="${cy - r * 0.06}" rx="${r * 0.09}" ry="${r * 0.12}" fill="#3E2318"/>
  </g>
  <path d="M${cx - r * 0.2} ${cy + r * 0.42} q${r * 0.2} ${r * 0.18} ${r * 0.4} 0" stroke="#3E2318" stroke-width="${r * 0.07}" fill="none" stroke-linecap="round" data-in="${o.mouth || 380}" data-anim="drawpath" data-dur="220"/>`;

const ART = {
  /* مطعم: شيف بعمة وطبق فيه ستيم */
  food: () => `
    <circle cx="350" cy="250" r="190" fill="#FFFFFF" opacity=".07"/>
    <g data-in="0" data-anim="pop" data-dur="300" data-ease="back.out">
      <path d="M120 470h460" stroke="#FFFFFF" stroke-opacity=".18" stroke-width="6" stroke-linecap="round"/>
    </g>
    <!-- طبق -->
    <g data-in="120" data-anim="drop" data-distance="26" data-dur="300" data-ease="back.out">
      <ellipse cx="500" cy="404" rx="150" ry="46" fill="#2A120D"/>
      <ellipse cx="500" cy="392" rx="150" ry="46" fill="#F6E7D2"/>
      <ellipse cx="500" cy="386" rx="112" ry="33" fill="#FFF8EC"/>
      <path d="M440 380q28-34 56 0z" fill="#E4703F"/>
      <circle cx="500" cy="372" r="12" fill="#F2C75C"/>
      <path d="M540 384q22-26 44 0" stroke="#7FB069" stroke-width="9" fill="none" stroke-linecap="round"/>
    </g>
    <!-- ستيم -->
    <g data-in="420" data-anim="drawpath" data-dur="500" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="7" fill="none" stroke-linecap="round">
      <path pathLength="1" d="M478 330c-14-22 12-34 0-56"/>
      <path pathLength="1" d="M512 326c-14-22 12-34 0-56"/>
    </g>
    <!-- شيف -->
    <g data-in="60" data-anim="rise" data-distance="24" data-dur="320">
      <path d="M232 470v-96c0-46 34-78 78-78s78 32 78 78v96z" fill="#FFFFFF"/>
      <path d="M232 470v-96c0-46 34-78 78-78v174z" fill="#F1EAE0" opacity=".55"/>
      <path d="M286 356h48v40a24 24 0 0 1-48 0z" fill="url(#skinD)" opacity=".0"/>
      <circle cx="310" cy="316" r="60" fill="url(#skin)"/>
      ${FACE(310, 320, 58, 'url(#skin)', { blush: 520 })}
      <path d="M300 350q10 8 20 0" stroke="#3E2318" stroke-width="5" fill="none" stroke-linecap="round" opacity=".0"/>
      <!-- عمة -->
      <g data-in="200" data-anim="drop" data-distance="18" data-dur="300" data-ease="back.out">
        <circle cx="272" cy="252" r="30" fill="#FFFFFF"/>
        <circle cx="310" cy="242" r="34" fill="#FFFFFF"/>
        <circle cx="348" cy="252" r="30" fill="#FFFFFF"/>
        <rect x="264" y="262" width="94" height="26" rx="10" fill="#F6F1E8"/>
      </g>
      <!-- شنب -->
      <path d="M292 344q18-10 36 0" stroke="#5A2C22" stroke-width="9" fill="none" stroke-linecap="round" data-in="600" data-anim="drawpath" data-dur="200"/>
    </g>
    <!-- شوكة وسكينة -->
    <g data-in="520" data-anim="slideL" data-distance="40" data-dur="280">
      <rect x="654" y="330" width="10" height="86" rx="5" fill="url(#steel)"/>
      <path d="M646 330v26M658 330v26M670 330v26" stroke="#C7CDD6" stroke-width="7" stroke-linecap="round"/>
      <path d="M700 330c14 0 14 30 0 30v56" stroke="#C7CDD6" stroke-width="11" fill="none" stroke-linecap="round"/>
    </g>
    <g data-twinkle data-start="0">
      <path d="M170 210l10 26 26 10-26 10-10 26-10-26-26-10 26-10z" fill="#F2C75C" opacity=".9"/>
    </g>
    <g data-twinkle data-start="900" data-phase="1.7">
      <path d="M600 160l8 20 20 8-20 8-8 20-8-20-20-8 20-8z" fill="#FFFFFF" opacity=".75"/>
    </g>`,

  /* عيادة: دكتورة بسماعة وصليب */
  clinic: () => `
    <circle cx="360" cy="250" r="190" fill="#FFFFFF" opacity=".5"/>
    <g data-in="80" data-anim="rise" data-distance="22" data-dur="320">
      <path d="M258 470v-92c0-44 32-74 74-74s74 30 74 74v92z" fill="#FFFFFF"/>
      <path d="M330 312h-6v158h-66v-92c0-44 32-74 72-74z" fill="#EAF4E8"/>
      <circle cx="332" cy="322" r="56" fill="url(#skin)"/>
      ${FACE(332, 326, 54, 'url(#skin)', { blush: 500 })}
      <!-- شعر -->
      <path d="M276 316c-6-52 30-84 56-84s62 32 56 84c-8-30-24-44-56-44s-48 14-56 44z" fill="#4A2A1E" data-in="160" data-anim="drop" data-distance="14" data-dur="280"/>
      <!-- سماعة -->
      <g data-in="360" data-anim="drawpath" data-dur="420" stroke="#3B7A4E" stroke-width="8" fill="none" stroke-linecap="round">
        <path pathLength="1" d="M286 330c-10 46 16 74 46 74s56-28 46-74"/>
      </g>
      <circle cx="384" cy="404" r="16" fill="url(#steel)" data-in="700" data-anim="pop" data-dur="200" data-ease="back.out"/>
      <!-- بادج -->
      <g data-in="520" data-anim="pop" data-dur="220" data-ease="back.out">
        <rect x="296" y="392" width="72" height="72" rx="18" fill="#FFFFFF" opacity=".92"/>
        <path d="M332 408v40M312 428h40" stroke="#D6455B" stroke-width="12" stroke-linecap="round" data-in="620" data-anim="drawpath" data-dur="240"/>
      </g>
    </g>
    <!-- كل립 بورد -->
    <g data-in="300" data-anim="slideL" data-distance="46" data-dur="300" data-ease="back.out">
      <rect x="474" y="286" width="150" height="184" rx="18" fill="#FFFFFF"/>
      <rect x="512" y="272" width="74" height="26" rx="10" fill="#8FC79A"/>
      <rect x="500" y="330" width="98" height="12" rx="6" fill="#DCEBDA"/>
      <rect x="500" y="360" width="76" height="12" rx="6" fill="#DCEBDA"/>
      <rect x="500" y="390" width="88" height="12" rx="6" fill="#DCEBDA"/>
      <path d="M500 424l12 12 22-24" stroke="#3B7A4E" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round" data-in="720" data-anim="drawpath" data-dur="260"/>
    </g>
    <g data-twinkle data-start="200">
      <path d="M180 220l9 24 24 9-24 9-9 24-9-24-24-9 24-9z" fill="#8FC79A" opacity=".85"/>
    </g>`,

  /* جيم: لاعب رافع دمبل */
  gym: () => `
    <circle cx="360" cy="240" r="196" fill="#FFFFFF" opacity=".55"/>
    <g data-in="60" data-anim="rise" data-distance="26" data-dur="320">
      <path d="M262 470v-88c0-40 30-68 70-68s70 28 70 68v88z" fill="#FFFFFF"/>
      <circle cx="332" cy="330" r="54" fill="url(#skin)"/>
      ${FACE(332, 334, 52, 'url(#skin)', { blush: 480 })}
      <path d="M280 322c-4-46 26-74 52-74s56 28 52 74c-6-24-22-36-52-36s-46 12-52 36z" fill="#3E2318" data-in="140" data-anim="drop" data-distance="12" data-dur="260"/>
      <!-- عصابة راس -->
      <rect x="282" y="286" width="100" height="18" rx="9" fill="#E4703F" data-in="220" data-anim="grow" data-dur="240"/>
    </g>
    <!-- دمبل مرفوع -->
    <g data-in="260" data-anim="drop" data-distance="40" data-dur="360" data-ease="back.out">
      <rect x="200" y="212" width="270" height="20" rx="10" fill="#7E7843"/>
      <rect x="176" y="176" width="34" height="92" rx="12" fill="#5F5A33"/>
      <rect x="212" y="160" width="34" height="124" rx="12" fill="#7E7843"/>
      <rect x="424" y="176" width="34" height="92" rx="12" fill="#5F5A33"/>
      <rect x="460" y="160" width="34" height="124" rx="12" fill="#7E7843"/>
    </g>
    <!-- ذراع -->
    <path d="M300 420c-14-40 6-70 40-84" stroke="url(#skin)" stroke-width="26" fill="none" stroke-linecap="round" data-in="380" data-anim="drawpath" data-dur="320"/>
    <!-- قطرات عرق -->
    <g data-in="700" data-anim="pop" data-dur="200">
      <path d="M386 300c10 12 10 22 0 26-10-4-10-14 0-26z" fill="#8FC9E8"/>
    </g>
    <g data-twinkle data-start="300">
      <path d="M540 300l8 22 22 8-22 8-8 22-8-22-22-8 22-8z" fill="#FFFFFF" opacity=".9"/>
    </g>`,

  /* صالون: ست كبيرة ومقص */
  salon: () => `
    <circle cx="330" cy="250" r="196" fill="#FFFFFF" opacity=".55"/>
    <!-- شعر -->
    <g data-in="40" data-anim="drop" data-distance="20" data-dur="320">
      <path d="M232 470c-18-96-6-190 96-190s114 94 96 190z" fill="#6B2A2D"/>
      <path d="M232 470c-18-96-6-190 96-190-30 40-34 110-24 190z" fill="#5A2225"/>
    </g>
    <!-- وش -->
    <circle cx="326" cy="318" r="54" fill="url(#skin)"/>
    ${FACE(326, 322, 52, 'url(#skin)', { blush: 480 })}
    <path d="M272 306c0-46 24-70 54-70s54 24 54 70c-10-26-26-38-54-38s-44 12-54 38z" fill="#6B2A2D" data-in="140" data-anim="drop" data-distance="12" data-dur="260"/>
    <!-- جسم -->
    <path d="M258 470v-64c0-34 30-56 68-56s68 22 68 56v64z" fill="#FFFFFF" data-in="200" data-anim="rise" data-distance="16" data-dur="300"/>
    <!-- مقص -->
    <g data-in="420" data-anim="slideL" data-distance="44" data-dur="300" data-ease="back.out">
      <circle cx="520" cy="300" r="22" fill="none" stroke="#823437" stroke-width="11" data-in="520" data-anim="pop" data-dur="220"/>
      <circle cx="520" cy="372" r="22" fill="none" stroke="#823437" stroke-width="11" data-in="580" data-anim="pop" data-dur="220"/>
      <path d="M534 318L640 250" stroke="#823437" stroke-width="13" stroke-linecap="round" data-in="640" data-anim="drawpath" data-dur="260"/>
      <path d="M534 356L640 420" stroke="#823437" stroke-width="13" stroke-linecap="round" data-in="700" data-anim="drawpath" data-dur="260"/>
      <circle cx="540" cy="336" r="7" fill="#F1EAE0"/>
    </g>
    <g data-twinkle data-start="0">
      <path d="M600 190l9 24 24 9-24 9-9 24-9-24-24-9 24-9z" fill="#FFFFFF"/>
    </g>
    <g data-twinkle data-start="700" data-phase="1.3">
      <path d="M186 340l7 18 18 7-18 7-7 18-7-18-18-7 18-7z" fill="#E2A5A0" opacity=".9"/>
    </g>`,

  /* محل: كاشير وأكياس */
  shop: () => `
    <circle cx="350" cy="250" r="190" fill="#FFFFFF" opacity=".10"/>
    <g data-in="60" data-anim="rise" data-distance="22" data-dur="320">
      <path d="M256 470v-88c0-42 30-70 72-70s72 28 72 70v88z" fill="#FFFFFF"/>
      <circle cx="328" cy="324" r="54" fill="url(#skin)"/>
      ${FACE(328, 328, 52, 'url(#skin)', { blush: 480 })}
      <path d="M274 318c-4-44 26-72 54-72s58 28 54 72c-8-24-24-36-54-36s-46 12-54 36z" fill="#3E2318" data-in="150" data-anim="drop" data-distance="12" data-dur="260"/>
      <rect x="288" y="392" width="82" height="58" rx="14" fill="#5FA8C4" data-in="380" data-anim="pop" data-dur="220"/>
    </g>
    <g data-in="300" data-anim="slideL" data-distance="46" data-dur="320" data-ease="back.out">
      <path d="M470 470v-92h116v92z" fill="#F1EAE0"/>
      <path d="M470 378l58-34 58 34z" fill="#FFFFFF"/>
      <path d="M528 344v126" stroke="#5FA8C4" stroke-width="10"/>
      <circle cx="528" cy="410" r="16" fill="#5FA8C4"/>
    </g>
    <g data-twinkle data-start="250">
      <path d="M600 250l9 24 24 9-24 9-9 24-9-24-24-9 24-9z" fill="#5FA8C4" opacity=".9"/>
    </g>`,

  /* تطبيق: تليفون */
  app: () => `
    <g data-in="80" data-anim="pop" data-dur="320" data-ease="back.out">
      <rect x="252" y="70" width="250" height="420" rx="42" fill="#3E2318"/>
      <rect x="268" y="92" width="218" height="376" rx="32" fill="#F8F4EB"/>
      <rect x="318" y="102" width="118" height="18" rx="9" fill="#3E2318"/>
      <rect x="292" y="150" width="170" height="96" rx="20" fill="#9FCE70" data-in="260" data-anim="rise" data-distance="16" data-dur="260"/>
      <rect x="292" y="266" width="170" height="16" rx="8" fill="#DCEBDA" data-in="340" data-anim="grow" data-dur="240"/>
      <rect x="292" y="298" width="120" height="16" rx="8" fill="#DCEBDA" data-in="400" data-anim="grow" data-dur="240"/>
      <rect x="292" y="356" width="170" height="62" rx="18" fill="#1B9F4C" data-in="460" data-anim="pop" data-dur="240" data-ease="back.out"/>
      <circle cx="377" cy="450" r="10" fill="#3E2318" data-in="520" data-anim="pop" data-dur="180"/>
    </g>
    <g data-twinkle data-start="400">
      <path d="M560 200l9 24 24 9-24 9-9 24-9-24-24-9 24-9z" fill="#9FCE70"/>
    </g>`,
};

/* ---------------- الماسكوت: خروف بكلابر بورد ---------------- */
const MASCOT = `<svg viewBox="0 0 260 320" width="calc(260 * var(--u))" height="calc(320 * var(--u))" fill="none">
  <ellipse cx="130" cy="296" rx="72" ry="16" fill="rgba(62,35,24,.12)"/>
  <g data-mascot>
    <!-- جسم صوف -->
    <g data-in="0" data-anim="pop" data-dur="340" data-ease="back.out">
      <circle cx="86" cy="196" r="34" fill="#FFFFFF"/>
      <circle cx="130" cy="188" r="40" fill="#FFFFFF"/>
      <circle cx="174" cy="196" r="34" fill="#FFFFFF"/>
      <circle cx="104" cy="228" r="32" fill="#FFFFFF"/>
      <circle cx="156" cy="228" r="32" fill="#FFFFFF"/>
      <ellipse cx="130" cy="206" rx="58" ry="52" fill="#FFFFFF"/>
    </g>
    <!-- ودنين -->
    <g data-ear="l"><ellipse cx="52" cy="132" rx="24" ry="13" fill="#F6D7D3" transform="rotate(-18 52 132)"/></g>
    <g data-ear="r"><ellipse cx="208" cy="132" rx="24" ry="13" fill="#F6D7D3" transform="rotate(18 208 132)"/></g>
    <!-- وش -->
    <g data-in="120" data-anim="pop" data-dur="300" data-ease="back.out">
      <ellipse cx="130" cy="136" rx="60" ry="54" fill="#FFFFFF"/>
      <ellipse cx="130" cy="136" rx="60" ry="54" stroke="rgba(62,35,24,.07)" stroke-width="3"/>
      <g data-blink data-start="700">
        <ellipse cx="108" cy="132" rx="9" ry="12" fill="#3E2318"/>
        <ellipse cx="152" cy="132" rx="9" ry="12" fill="#3E2318"/>
      </g>
      <circle cx="111" cy="127" r="3.4" fill="#FFFFFF"/>
      <circle cx="155" cy="127" r="3.4" fill="#FFFFFF"/>
      <path d="M84 118q10-12 22-6M154 112q12-6 22 6" stroke="#3E2318" stroke-width="4.5" stroke-linecap="round"/>
      <ellipse cx="86" cy="150" rx="12" ry="8" fill="#F2B8B4" opacity=".8"/>
      <ellipse cx="174" cy="150" rx="12" ry="8" fill="#F2B8B4" opacity=".8"/>
      <path d="M124 152q6 7 12 0" stroke="#3E2318" stroke-width="5" stroke-linecap="round"/>
    </g>
    <!-- كلابر بورد -->
    <g data-in="320" data-anim="drop" data-distance="18" data-dur="300" data-ease="back.out">
      <rect x="78" y="244" width="104" height="66" rx="12" fill="#2E2A28"/>
      <rect x="78" y="244" width="104" height="18" rx="9" fill="#FFFFFF"/>
      <g stroke="#2E2A28" stroke-width="4" stroke-linecap="round">
        <path d="M88 258l14-12"/><path d="M104 258l14-12"/><path d="M120 258l14-12"/><path d="M136 258l14-12"/><path d="M152 258l14-12"/>
      </g>
      <path d="M118 288l26 16-26 16z" fill="#FFFFFF"/>
      <circle cx="96" cy="290" r="0" fill="#fff"/>
    </g>
    <!-- رجلين -->
    <g data-in="420" data-anim="rise" data-distance="10" data-dur="220">
      <rect x="104" y="286" width="14" height="18" rx="7" fill="#3E2318"/>
      <rect x="142" y="286" width="14" height="18" rx="7" fill="#3E2318"/>
    </g>
  </g>
</svg>`;

/* ---------------- CSS ---------------- */
const CSS = `
:root{--u:calc(100vw / 1920);--paper:#F1EAE0;--paper-lift:#F8F4EB;--lav:#EDE6EE;--mint:#E8F0E3;--rose:#F5E4E0;
  --ink:#3E2318;--muted:#8A7365;--green:#1B9F4C;--green-2:#33ED68;--pill:#90EAAB;--card:#FFFFFF}
*{margin:0;padding:0;box-sizing:border-box}
[hidden]{display:none!important}
html,body{width:100%;height:100%;background:var(--paper);color:var(--ink);font-family:'Cairo',system-ui,sans-serif;-webkit-font-smoothing:antialiased}
#root{position:relative;width:100%;height:100%;overflow:hidden;
  background:radial-gradient(90% 70% at 18% 10%,var(--rose) 0%,transparent 55%),
             radial-gradient(80% 70% at 82% 8%,var(--mint) 0%,transparent 58%),
             radial-gradient(90% 80% at 8% 88%,var(--lav) 0%,transparent 60%),
             linear-gradient(160deg,var(--paper-lift),var(--paper) 55%)}
#root .dots{position:absolute;inset:0;
  background-image:radial-gradient(circle,rgba(62,35,24,.10) calc(1.6 * var(--u)),transparent calc(1.8 * var(--u)));
  background-size:calc(40 * var(--u)) calc(40 * var(--u))}
.clip{position:absolute;inset:0}
.stage{position:absolute;inset:0}

/* الكارت */
.cwrap{position:absolute;left:calc(110 * var(--u));top:50%;transform:translateY(-50%);width:calc(1000 * var(--u));height:calc(600 * var(--u));perspective:calc(1600 * var(--u))}
.cardin{position:relative;width:100%;height:100%;background:#fff;border-radius:calc(30 * var(--u));
  box-shadow:0 calc(30 * var(--u)) calc(70 * var(--u)) rgba(62,35,24,.16);overflow:hidden;border:calc(6 * var(--u)) solid #fff;
  transform:rotate(-5deg);transform-style:preserve-3d}
.chrome{height:calc(54 * var(--u));display:flex;direction:ltr;align-items:center;gap:calc(10 * var(--u));
  padding:0 calc(18 * var(--u));background:#F6F1E8;border-bottom:calc(2 * var(--u)) solid rgba(62,35,24,.06)}
.chrome i{width:calc(13 * var(--u));height:calc(13 * var(--u));border-radius:50%;background:#DCCFC0;display:block}
.chrome .dom{font-size:calc(22 * var(--u));font-weight:700;color:#A08D7D;font-family:'Tajawal',sans-serif;letter-spacing:.5px}
.art{position:absolute;inset:calc(54 * var(--u)) 0 0 0;display:flex;align-items:center;justify-content:center}
.art svg{width:100%;height:100%}
.brand{position:absolute;top:calc(78 * var(--u));left:calc(24 * var(--u));background:#fff;border-radius:99px;
  padding:calc(8 * var(--u)) calc(20 * var(--u));font-size:calc(24 * var(--u));font-weight:800;color:var(--ink);
  box-shadow:0 calc(6 * var(--u)) calc(16 * var(--u)) rgba(62,35,24,.10)}

/* الكلمة */
.word{position:absolute;right:calc(140 * var(--u));top:calc(360 * var(--u));text-align:right;will-change:transform}
.word .tw{position:relative;display:inline-block;vertical-align:top}
.word .t{position:relative;display:inline-block;font-weight:900;line-height:1.18;color:var(--ink);z-index:2;padding-bottom:calc(6 * var(--u))}
.word .hl{position:absolute;right:calc(-12 * var(--u));left:calc(-12 * var(--u));bottom:calc(34 * var(--u));height:calc(40 * var(--u));
  border-radius:calc(6 * var(--u));transform-origin:right center;z-index:0;opacity:.95}
.word .sub{margin-top:calc(20 * var(--u));font-size:calc(36 * var(--u));font-weight:700;color:var(--muted);font-family:'Tajawal',sans-serif}

/* الماسكوت */
.mascot{position:absolute;right:calc(120 * var(--u));bottom:calc(40 * var(--u));will-change:transform}

/* تليفون / فيد */
.phone{position:absolute;left:calc(120 * var(--u));top:calc(50% - 360 * var(--u));width:calc(360 * var(--u));height:calc(720 * var(--u));
  background:#2E2A28;border-radius:calc(58 * var(--u));padding:calc(14 * var(--u));box-shadow:0 calc(34 * var(--u)) calc(70 * var(--u)) rgba(62,35,24,.22)}
.pscreen{position:relative;width:100%;height:100%;border-radius:calc(46 * var(--u));overflow:hidden;background:#F8F4EB}
.feed{position:absolute;left:0;right:0;top:0;display:flex;flex-direction:column;gap:calc(16 * var(--u));padding:calc(18 * var(--u))}
.fcard{height:calc(420 * var(--u));border-radius:calc(24 * var(--u));display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden}
.fcard .fname{position:absolute;bottom:calc(16 * var(--u));right:calc(18 * var(--u));color:#fff;font-size:calc(30 * var(--u));font-weight:900}
.thumb{position:absolute;right:calc(26 * var(--u));bottom:calc(40 * var(--u));width:calc(70 * var(--u));height:calc(70 * var(--u));border-radius:50%;
  background:rgba(255,255,255,.92);box-shadow:0 calc(8 * var(--u)) calc(20 * var(--u)) rgba(0,0,0,.18)}
.play{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:calc(150 * var(--u));height:calc(150 * var(--u));border-radius:50%;
  background:rgba(255,255,255,.94);display:flex;align-items:center;justify-content:center;box-shadow:0 calc(14 * var(--u)) calc(34 * var(--u)) rgba(0,0,0,.18)}
.play i{display:block;width:0;height:0;border-left:calc(38 * var(--u)) solid var(--ink);border-top:calc(24 * var(--u)) solid transparent;border-bottom:calc(24 * var(--u)) solid transparent;margin-left:calc(8 * var(--u))}
.pbar{position:absolute;left:calc(26 * var(--u));right:calc(26 * var(--u));bottom:calc(30 * var(--u));height:calc(8 * var(--u));border-radius:99px;background:rgba(255,255,255,.4);overflow:hidden}
.pbar b{display:block;height:100%;background:#fff;transform-origin:right center}

/* إحصائيات */
.stats{position:absolute;left:calc(120 * var(--u));top:calc(50% - 150 * var(--u));display:flex;gap:calc(26 * var(--u))}
.stat{width:calc(290 * var(--u));background:#fff;border-radius:calc(28 * var(--u));padding:calc(26 * var(--u));
  box-shadow:0 calc(22 * var(--u)) calc(50 * var(--u)) rgba(62,35,24,.12);display:flex;flex-direction:column;gap:calc(12 * var(--u))}
.stat .num{font-size:calc(72 * var(--u));font-weight:900;line-height:1;color:var(--green)}
.stat .lbl{font-size:calc(28 * var(--u));font-weight:700;color:var(--muted);font-family:'Tajawal',sans-serif}
.stat .bar{height:calc(12 * var(--u));border-radius:99px;background:#EAF1E6;overflow:hidden}
.stat .bar b{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--green),var(--green-2));transform-origin:right center}

/* مارك */
.markwrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(26 * var(--u))}
.markwrap .logo{width:calc(190 * var(--u));height:calc(190 * var(--u));border-radius:calc(52 * var(--u));
  background:linear-gradient(140deg,var(--green),var(--green-2));display:flex;align-items:center;justify-content:center;
  box-shadow:0 calc(22 * var(--u)) calc(48 * var(--u)) rgba(27,159,76,.30);color:#fff;font-size:calc(104 * var(--u));font-weight:900}
.markwrap .ebrand{font-size:calc(120 * var(--u));font-weight:900;color:var(--ink);line-height:1.05}

/* إند كارد */
.endwrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(26 * var(--u));padding-bottom:calc(30 * var(--u))}
.endwrap .mark{display:flex;align-items:center;justify-content:center;gap:calc(22 * var(--u));line-height:1}
.endwrap .logo{width:calc(140 * var(--u));height:calc(140 * var(--u));border-radius:calc(38 * var(--u));
  background:linear-gradient(140deg,var(--green),var(--green-2));display:flex;align-items:center;justify-content:center;
  box-shadow:0 calc(20 * var(--u)) calc(44 * var(--u)) rgba(27,159,76,.32);color:#fff;font-size:calc(76 * var(--u));font-weight:900}
.endwrap .ebrand{font-size:calc(112 * var(--u));font-weight:900;color:var(--ink);line-height:1.1}
.endwrap .tag{font-size:calc(54 * var(--u));font-weight:700;color:var(--muted);font-family:'Tajawal',sans-serif}
.endwrap .cta{margin-top:calc(6 * var(--u));background:linear-gradient(120deg,var(--green),var(--green-2));color:#fff;
  font-size:calc(42 * var(--u));font-weight:900;padding:calc(24 * var(--u)) calc(62 * var(--u));border-radius:99px;
  box-shadow:0 calc(16 * var(--u)) calc(36 * var(--u)) rgba(27,159,76,.35)}
`;

/* ---------- مساعدات ---------- */
const mascot = `<div class="mascot" data-bob>${MASCOT}</div>`;

const wordSize = (t) => { const n = norm(t).length; return n > 22 ? 84 : n > 15 ? 100 : n > 9 ? 124 : 148; };
const wordBlock = (text, color, sub, base = 140) => {
  const fs = wordSize(text);
  return `<div class="word">
    <span class="tw"><span class="hl" data-in="${base + 160}" data-anim="grow" data-dur="240" data-ease="power2.inOut" style="background:${color}"></span><span class="t" style="font-size:calc(${fs} * var(--u))" data-in="${base}" data-anim="rise" data-distance="18" data-dur="240">${esc(text)}</span></span>
    ${sub ? `<div class="sub" data-in="${base + 260}" data-anim="rise" data-distance="12" data-dur="240">${esc(sub)}</div>` : ''}
  </div>`;
};

const svgArt = (domain, d) => `<svg viewBox="0 0 720 480" preserveAspectRatio="xMidYMid meet">${DEFS}${(ART[domain] || ART.food)()}</svg>`;

/* ---------- المشاهد ---------- */
function cardScene(s) {
  const d = STYLE.domains[s.domain || 'food'];
  return `<div class="stage">
    <div class="cwrap"><div class="cardin" data-in="0" data-anim="pop" data-dur="300" data-ease="back.out" data-flip="1">
      <div class="chrome"><i></i><i></i><i></i><span class="dom">${esc(s.domain_ || 'brand.com')}</span></div>
      <div class="art" style="background:${d.bg}">${svgArt(s.domain || 'food', d)}</div>
      <div class="brand" data-in="300" data-anim="pop" data-dur="220" data-ease="back.out">برانشك هنا</div>
    </div></div>
    ${wordBlock(s.text, d.soft, s.sub)}
    ${mascot}
  </div>`;
}

function feedScene(s) {
  const cards = (s.items || [
    { n: 'مطعم', bg: '#371A14' }, { n: 'عيادة', bg: '#3B7A4E' }, { n: 'جيم', bg: '#7E7843' },
    { n: 'صالون', bg: '#823437' }, { n: 'محل', bg: '#236780' },
  ]).map((it) => `<div class="fcard" style="background:${it.bg}"><span class="fname">${esc(it.n)}</span></div>`).join('');
  return `<div class="stage">
    <div class="phone" data-in="0" data-anim="drop" data-distance="40" data-dur="320" data-ease="back.out">
      <div class="pscreen"><div class="feed" data-feed data-speed="${s.speed || 210}">${cards}${cards}</div>
        <div class="thumb" data-in="300" data-anim="pop" data-dur="240" data-ease="back.out"></div>
      </div>
    </div>
    ${wordBlock(s.text, '#E4703F', s.sub)}
    ${mascot}
  </div>`;
}

function videoScene(s) {
  const d = STYLE.domains[s.domain || 'food'];
  return `<div class="stage">
    <div class="phone" data-in="0" data-anim="pop" data-dur="320" data-ease="back.out">
      <div class="pscreen" style="background:${d.bg}">
        <div class="play" data-in="220" data-anim="pop" data-dur="280" data-ease="back.out"><i></i></div>
        <div class="pbar" data-in="380" data-anim="pop" data-dur="200"><b data-fill data-dur="${s.fill || 2400}"></b></div>
      </div>
    </div>
    ${wordBlock(s.text, d.soft, s.sub)}
    ${mascot}
  </div>`;
}

function statsScene(s) {
  const items = s.stats || [
    { num: '24', suf: '', lbl: 'بيزنس في شهر' },
    { num: '3', suf: '×', lbl: 'مشاهدات أكتر' },
  ];
  const tiles = items.map((it, i) => `<div class="stat" data-in="${i * 90}" data-anim="rise" data-distance="26" data-dur="300">
      <div class="num">${esc(it.num)}<span style="font-size:.6em">${esc(it.suf || '')}</span></div>
      <div class="lbl">${esc(it.lbl)}</div>
      <div class="bar"><b data-grow data-start="${i * 90 + 200}" data-dur="800" style="width:${72 + i * 12}%"></b></div>
    </div>`).join('');
  return `<div class="stage">
    <div class="stats">${tiles}</div>
    ${wordBlock(s.text, '#90EAAB', s.sub)}
    ${mascot}
  </div>`;
}

function markScene(s) {
  return `<div class="stage">
    <div class="markwrap">
      <div class="logo" data-in="40" data-anim="pop" data-dur="320" data-ease="back.out">${esc((s.brand || 'ف').slice(0, 1))}</div>
      <div class="ebrand" data-in="260" data-anim="rise" data-distance="18" data-dur="280">${esc(s.brand || 'فريم')}</div>
    </div>
    ${mascot}
  </div>`;
}

function endScene(s) {
  return `<div class="stage">
    <div class="endwrap">
      <div class="mark" data-in="40" data-anim="pop" data-dur="320" data-ease="back.out">
        <div class="logo">${esc((s.brand || 'ف').slice(0, 1))}</div>
        <div class="ebrand">${esc(s.brand || 'فريم')}</div>
      </div>
      <div class="tag" data-in="240" data-anim="rise" data-distance="16" data-dur="260">${esc(s.text || '')}</div>
      ${s.cta ? `<div class="cta" data-in="420" data-anim="pop" data-dur="280" data-ease="back.out">${esc(s.cta)}</div>` : ''}
    </div>
    ${mascot}
  </div>`;
}

const BUILD = { card: cardScene, feed: feedScene, video: videoScene, stats: statsScene, mark: markScene, end: endScene };

/* ---------- الحركة على مستوى العنصر (دالة في الزمن، بلا مؤقتات) ---------- */
const ANIM = `(function(){
  var blink=[].slice.call(document.querySelectorAll('[data-blink]'));
  var tw=[].slice.call(document.querySelectorAll('[data-twinkle]'));
  var feed=[].slice.call(document.querySelectorAll('[data-feed]'));
  var fill=[].slice.call(document.querySelectorAll('[data-fill]'));
  var grow=[].slice.call(document.querySelectorAll('[data-grow]'));
  var cnt=[].slice.call(document.querySelectorAll('[data-count]'));
  var ears=[].slice.call(document.querySelectorAll('[data-ear]'));
  var flip=[].slice.call(document.querySelectorAll('[data-flip]'));
  var bob=[].slice.call(document.querySelectorAll('[data-bob]'));
  function num(el,n,d){var v=parseFloat(el.getAttribute(n));return isNaN(v)?d:v}
  function local(el,t){var s=el.closest('[data-scene]');var st=s?num(s,'data-start',0):0;return t-st}
  function cl(v,a,b){return v<a?a:(v>b?b:v)}
  if(!window.fream||!window.fream.onFrame)return;
  window.fream.onFrame(function(tsec){
    var t=tsec*1000, i,el,L,u=(window.innerWidth||1920)/1920;
    for(i=0;i<blink.length;i++){el=blink[i];L=local(el,t);
      var ph=((L%3.0)+3.0)%3.0; var k=ph>2.86?Math.abs(ph-2.93)/0.07:1; k=cl(k,0.08,1);
      el.style.transform='scaleY('+k.toFixed(3)+')';el.style.transformOrigin='center';}
    for(i=0;i<tw.length;i++){el=tw[i];L=local(el,t);var ph2=(parseFloat(el.getAttribute('data-phase'))||1.4);
      var s2=0.85+0.15*Math.sin((L/1000)*Math.PI*2/ph2);el.style.transform='scale('+s2.toFixed(3)+')';el.style.opacity=(0.55+0.45*((s2-0.7)/0.3)).toFixed(2);}
    for(i=0;i<feed.length;i++){el=feed[i];L=cl(local(el,t),0,999);var sp=num(el,'data-speed',210);
      el.style.transform='translateY('+(-L*sp/1000).toFixed(1)+'px)';}
    for(i=0;i<fill.length;i++){el=fill[i];var st=num(el,'data-start',0),du=num(el,'data-dur',2400);L=local(el,t);
      var p=cl((L-st)/du,0,1);el.style.transform='scaleX('+p.toFixed(3)+')';}
    for(i=0;i<grow.length;i++){el=grow[i];var st2=num(el,'data-start',0),du2=num(el,'data-dur',800);L=local(el,t);
      var p2=cl((L-st2)/du2,0,1);var e2=1-Math.pow(1-p2,3);el.style.transform='scaleX('+e2.toFixed(3)+')';}
    for(i=0;i<cnt.length;i++){el=cnt[i];var st3=num(el,'data-start',0),du3=num(el,'data-dur',900);L=local(el,t);
      var p3=cl((L-st3)/du3,0,1);var e3=1-Math.pow(1-p3,3);el.textContent=String(Math.round(num(el,'data-count',0)*e3));}
    for(i=0;i<ears.length;i++){el=ears[i];L=local(el,t);var side=el.getAttribute('data-ear')==='l'?-1:1;
      el.style.transform='rotate('+(side*Math.sin(L/140)*5).toFixed(2)+'deg)';el.style.transformOrigin='130px 136px';}
    for(i=0;i<flip.length;i++){el=flip[i];L=local(el,t);var p4=cl(L/300,0,1);var e4=1-Math.pow(1-p4,3);
      var ry=-22*(1-e4);var sc=0.94+0.06*e4;
      el.style.transform='rotate(-5deg) perspective(1600px) rotateY('+ry.toFixed(2)+'deg) scale('+sc.toFixed(3)+')';el.style.opacity=String(cl(e4*1.4,0,1));}
    for(i=0;i<bob.length;i++){el=bob[i];L=local(el,t);
      var y=Math.sin((L/1000)*Math.PI*2/1.2)*8*u; var jump=L<420?(-26*u*Math.sin(Math.PI*cl(L/420,0,1))):0;
      el.style.transform='translateY('+(y+jump).toFixed(2)+'px)';}
  });
})();`;

export function composeReelHtml({ scenes, title = 'فريم', fps = 30, width = 1920, height = 1080, fontCss = '', engine = '' }) {
  if (!scenes || !scenes.length) throw new Error('مفيش مشاهد');
  const total = Math.max(...scenes.map((s) => s.endMs));
  const out = [];
  out.push('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">');
  out.push(`<meta name="viewport" content="width=${width},height=${height}">`);
  out.push('<style>' + fontCss + CSS + '</style>');
  if (engine) out.push('<script>' + engine + '</script>');
  out.push('</head><body>');
  out.push(`<div id="root" data-composition-id="reel" data-template="flatcards" data-duration="${sec(total)}" data-width="${width}" data-height="${height}" data-fps="${fps}">`);
  out.push('<div class="dots"></div>');
  scenes.forEach((s) => {
    const kind = BUILD[s.kind] ? s.kind : 'card';
    const dur = Math.max(200, s.endMs - s.startMs);
    out.push(`<section class="clip scene" data-scene data-start="${sec(s.startMs)}" data-duration="${sec(dur)}" data-kind="${kind}">${BUILD[kind](s)}</section>`);
  });
  out.push('</div>');
  out.push('<script>' + ANIM + '</script></body></html>');
  return out.join('\n');
}

/** ستوري بورد الريل — ماشي على الفويس (١٤٫٨ ثانية) + هولد صغير في الآخر. */
export function reelStoryboard() {
  const beats = [
    { kind: 'card', domain: 'food', text: 'مطعم؟', domain_: 'restaurant.com', dur: 780 },
    { kind: 'card', domain: 'clinic', text: 'عيادة؟', domain_: 'clinic.com', dur: 760 },
    { kind: 'card', domain: 'gym', text: 'جيم؟', domain_: 'gym.com', dur: 740 },
    { kind: 'card', domain: 'salon', text: 'صالون؟', domain_: 'salon.com', dur: 820 },
    { kind: 'feed', text: 'مفيش حاجة بتوقّف الإيد', sub: 'سكرول… سكرول… سكرول', dur: 3100 },
    { kind: 'video', text: 'فيديو يوقّفها', sub: 'بنعمله من الصفر', domain: 'food', fill: 1900, dur: 2300 },
    { kind: 'stats', text: 'موشن بيبيع', sub: 'مش بيتفرّج عليه وبس', dur: 3400 },
    { kind: 'mark', brand: 'فاصلة موشن', dur: 1200 },
    { kind: 'end', text: 'فيديو بيبيع لبيزنسك', brand: 'فاصلة موشن', cta: 'ابدأ دلوقتي', dur: 2300 },
  ];
  let t = 0;
  return beats.map((b) => {
    const startMs = t;
    t += b.dur;
    return { ...b, startMs, endMs: t };
  });
}
