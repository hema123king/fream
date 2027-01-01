/**
 * هوية «فاصلة موشن» — ١٦:٩، كريمي باستيل، كارت مسطح مائل على الشمال،
 * كلمة عربية كبيرة على اليمين بهايلايت ملون، ماسكوت تحت يمين، إيقاع سريع.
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
  rhythm: { hookMs: 800, cardEnterMs: 240, wordEnterMs: 200, bobMs: 1200 },
  // ألوان المجالات (مسحوبة من المرجع)
  domains: {
    food:    { bg: '#371A14', fg: '#F1EAE0', soft: '#5A2C22' },
    clinic:  { bg: '#E1F2DE', fg: '#3B7A4E', soft: '#CFE7CB' },
    gym:     { bg: '#F9E9B8', fg: '#7E7843', soft: '#F1DD9C' },
    salon:   { bg: '#F7DDDA', fg: '#823437', soft: '#F0C9C5' },
    shop:    { bg: '#1B4562', fg: '#236780', soft: '#2C5A7A' },
    app:     { bg: '#FFFFFF', fg: '#9FCE70', soft: '#EFF5E6' },
  },
};

export const MASTER_PROMPT = `# هوية «فاصلة موشن» — فريم

## الكادر
١٩٢٠×١٠٨٠ (١٦:٩) · ٣٠ إطار · آمن: هامش ٥٪ أفقياً و١٢٪ فوق وتحت.
الكارت على الشمال (٧٪–٦٠٪ عرض)، الكلمة على اليمين (٦٨٪–٨٥٪ عرض عند ارتفاع ٤٢٪–٥٢٪)، الماسكوت تحت يمين (٧٢٪–٨٢٪ عرض، ٦٨٪–٨٨٪ ارتفاع).

## الألوان (متغيرات CSS)
--paper #F1EAE0 · --paper-lift #F8F4EB · --lav #EDE6EE · --mint #E8F0E3 · --rose #F5E4E0
--ink #3E2318 (بني دافي، ممنوع الأسود) · --muted #8A7365
--green #1B9F4C · --green-2 #33ED68 · --pill #90EAAB
ألوان المجالات: مطعم #371A14 · عيادة #E1F2DE/#3B7A4E · جيم #F9E9B8/#7E7843 · صالون #F7DDDA/#823437 · محل #1B4562/#236780 · تطبيق #FFFFFF/#9FCE70
الخلفية: كريمي مسطح + بقع باستيل خفيفة في الأطراف (لافندر/منت/وردي) + نقط كل ٤٠ بكسل بقطر ٢ بكسل وشفافية ٦٪. ممنوع جراديينت قوي أو خلفية غامقة.

## الخط
عربي ديسبلاي هندسي Black/ExtraBold (Cairo Black أو Almarai ExtraBold أو Alexandria Bold). الكلمة ١٠٠–١١٠ بكسل. الليبل والملاحظات Tajawal 700.

## الكارت
مستطيل أبيض بحواف ٢٦ بكسل وإطار أبيض ٦ بكسل، ميل ثابت من -٤° لـ-٦°، ظل ناعم واسع 0 30px 60px rgba(62,35,24,.12).
فوق: شريط براوزر وهمي رفيع (لوجو صغير + دومين مزيف). جوه: رسمة flat vector بلون المجال، بلا خطوط خارجية.
فوق شمال الكارت: pill صغير «برانشك هنا» بخلفية بيضاء ونص بني.

## الكلمة
كلمة واحدة كبيرة بلون المجال على اليمين + علامة «؟» + هايلايت مستطيل بلون المجال بيقعد تحت نص الكلمة (٥٥٪ من ارتفاعها) ويتكوّن من اليمين للشمال في ٠٫٢ ثانية.

## الماسكوت
كائن flat ثابت تحت يمين في كل مشهد (ارتفاع ~١٣٠ بكسل) بحركة bob: فوق/تحت ٨ بكسل كل ١٫٢ ثانية. هو الخيط اللي بيربط الريل — نفس المكان ونفس الحركة في كل مشهد.

## الحركة
- easing: out cubic-bezier(.16,1,.3,1) · back cubic-bezier(.34,1.4,.64,1). ممنوع linear أو حركة أبطأ من ٠٫٣ ثانية.
- الكارت الجديد بيزحف من الشمال (translateX -٦٠ → ٠) فوق القديم في ٠٫٢٤ ثانية، والقديم بيفضل تحته.
- الكلمة: fade + rise ١٢ بكسل في ٠٫٢ ثانية. الهايلايت بعده بـ٦٠ مللي.
- مفيش كت جاف غير عند القطعات الكبيرة، ومفيش خروج تدريجي طويل.

## الإيقاع
الهوك: ٦ كروت في ٤٫٨ ثانية (٠٫٧٥–٠٫٨ لكل كارت). بعدها المشاهد بتطول: ٣٫١ / ٣٫٣ / ٤٫٠ / ٢٫٨ / ٤٫٧ ثانية.

## الصوت
تعليق مصري + موسيقى هادية تحت -٢٢ dB. whoosh عند كل قطعة (-١٢ dB). كل قطعة بتقع على بداية جملة في التعليق — التعليق هو اللي بيمشي القطع، مش العكس.

## قواعد
١. الهوية ألوان وخطوط وحركة وإيقاع — مش عناصر الفيديو المرجعي. المحتوى بيتغيّر.
٢. ممنوع كلام تقني أو أرقام إصدارات على الشاشة.
٣. العربي RTL، والأرقام لاتينية مسموحة داخل النص العربي.
٤. كل مشهد فيه عنصر مرئي غير النص (كارت/رسمة/موك أب).`;

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const norm = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const words = (t) => norm(t).split(' ').filter(Boolean);
const sec = (n) => (Math.max(0, n) / 1000).toFixed(3);

/* رسمات flat لكل مجال — أشكال من عندي، مش منسوخة من المرجع */
const ART = {
  food: (c) => `<g>
    <rect x="120" y="150" width="440" height="230" rx="26" fill="#F6E7D2"/>
    <path d="M120 190h440l-40 70H160z" fill="#E4703F"/>
    <rect x="200" y="270" width="120" height="110" rx="12" fill="#5A2C22"/>
    <rect x="360" y="270" width="150" height="80" rx="12" fill="#E4703F"/>
    <circle cx="470" cy="120" r="34" fill="#F2C75C"/>
    <rect x="250" y="60" width="180" height="60" rx="16" fill="#371A14" opacity=".85"/>
  </g>`,
  clinic: (c) => `<g>
    <rect x="180" y="180" width="380" height="230" rx="20" fill="#FFFFFF"/>
    <path d="M150 190l220-110 220 110z" fill="#8FC79A"/>
    <circle cx="370" cy="200" r="42" fill="#FFFFFF" stroke="#3B7A4E" stroke-width="10"/>
    <path d="M370 176v48M346 200h48" stroke="#D6455B" stroke-width="14" stroke-linecap="round"/>
    <rect x="330" y="300" width="80" height="110" rx="10" fill="#3B7A4E"/>
    <rect x="215" y="250" width="60" height="46" rx="8" fill="#CFE7CB"/>
    <rect x="465" y="250" width="60" height="46" rx="8" fill="#CFE7CB"/>
    <path d="M180 440h140l30-40 40 70 30-30h130" stroke="#3B7A4E" stroke-width="9" fill="none" stroke-linecap="round"/>
  </g>`,
  gym: (c) => `<g>
    <rect x="140" y="300" width="460" height="26" rx="13" fill="#7E7843"/>
    <rect x="170" y="240" width="46" height="146" rx="14" fill="#5F5A33"/>
    <rect x="524" y="240" width="46" height="146" rx="14" fill="#5F5A33"/>
    <rect x="230" y="196" width="46" height="234" rx="16" fill="#7E7843"/>
    <rect x="464" y="196" width="46" height="234" rx="16" fill="#7E7843"/>
    <circle cx="370" cy="130" r="46" fill="#F9E9B8" stroke="#7E7843" stroke-width="10"/>
  </g>`,
  salon: (c) => `<g>
    <circle cx="300" cy="290" r="30" fill="none" stroke="#823437" stroke-width="14"/>
    <circle cx="440" cy="290" r="30" fill="none" stroke="#823437" stroke-width="14"/>
    <path d="M320 270L470 150M420 270L270 150" stroke="#823437" stroke-width="16" stroke-linecap="round"/>
    <rect x="160" y="380" width="420" height="40" rx="20" fill="#F0C9C5"/>
  </g>`,
  shop: (c) => `<g>
    <rect x="150" y="220" width="440" height="220" rx="20" fill="#FFFFFF"/>
    <path d="M150 220h440l-30 70H180z" fill="#9FCE70"/>
    <rect x="200" y="310" width="140" height="130" rx="10" fill="#236780"/>
    <rect x="400" y="310" width="140" height="130" rx="10" fill="#236780"/>
    <rect x="330" y="120" width="80" height="80" rx="16" fill="#F2C75C"/>
  </g>`,
  app: (c) => `<g>
    <rect x="270" y="90" width="220" height="400" rx="36" fill="#3E2318"/>
    <rect x="286" y="110" width="188" height="360" rx="26" fill="#F8F4EB"/>
    <rect x="306" y="140" width="148" height="60" rx="12" fill="#9FCE70"/>
    <rect x="306" y="220" width="148" height="18" rx="9" fill="#D8E6CC"/>
    <rect x="306" y="252" width="110" height="18" rx="9" fill="#D8E6CC"/>
    <rect x="306" y="320" width="148" height="70" rx="16" fill="#1B9F4C"/>
    <circle cx="380" cy="470" r="10" fill="#3E2318"/>
  </g>`,
};

const MASCOT = `<svg viewBox="0 0 200 240" width="calc(200 * var(--u))" height="calc(240 * var(--u))" fill="none">
  <ellipse cx="100" cy="214" rx="58" ry="14" fill="rgba(62,35,24,.10)"/>
  <circle cx="100" cy="120" r="72" fill="#FFFFFF"/>
  <circle cx="100" cy="120" r="72" stroke="rgba(62,35,24,.08)" stroke-width="3"/>
  <circle cx="76" cy="112" r="26" fill="none" stroke="#3E2318" stroke-width="6"/>
  <circle cx="124" cy="112" r="26" fill="none" stroke="#3E2318" stroke-width="6"/>
  <path d="M102 112h-2" stroke="#3E2318" stroke-width="6"/>
  <circle cx="76" cy="112" r="6" fill="#3E2318"/>
  <circle cx="124" cy="112" r="6" fill="#3E2318"/>
  <path d="M86 150q14 14 28 0" stroke="#3E2318" stroke-width="6" stroke-linecap="round"/>
  <path d="M78 178l22 16 22-16-22 34z" fill="#E4703F"/>
  <rect x="86" y="196" width="28" height="16" rx="8" fill="#E4703F"/>
  <circle cx="60" cy="66" r="14" fill="#F5C9C4"/>
  <circle cx="140" cy="66" r="14" fill="#F5C9C4"/>
</svg>`;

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
.cwrap{position:absolute;left:calc(120 * var(--u));top:50%;transform:translateY(-50%) rotate(-5deg);
  width:calc(980 * var(--u));height:calc(590 * var(--u));will-change:transform}
.cardin{position:relative;width:100%;height:100%;background:#fff;border-radius:calc(30 * var(--u));
  box-shadow:0 calc(30 * var(--u)) calc(60 * var(--u)) rgba(62,35,24,.14);overflow:hidden;border:calc(6 * var(--u)) solid #fff}
.chrome{height:calc(52 * var(--u));display:flex;align-items:center;gap:calc(10 * var(--u));
  padding:0 calc(18 * var(--u));background:#F6F1E8;border-bottom:calc(2 * var(--u)) solid rgba(62,35,24,.06)}
.chrome i{width:calc(14 * var(--u));height:calc(14 * var(--u));border-radius:50%;background:#DCCFC0;display:block}
.chrome .dom{font-size:calc(22 * var(--u));font-weight:700;color:#A08D7D;font-family:'Tajawal',sans-serif;letter-spacing:.5px}
.art{position:absolute;inset:calc(52 * var(--u)) 0 0 0;display:flex;align-items:center;justify-content:center}
.art svg{width:100%;height:100%}
.brand{position:absolute;top:calc(74 * var(--u));left:calc(22 * var(--u));background:#fff;border-radius:99px;
  padding:calc(8 * var(--u)) calc(20 * var(--u));font-size:calc(24 * var(--u));font-weight:800;color:var(--ink);
  box-shadow:0 calc(6 * var(--u)) calc(16 * var(--u)) rgba(62,35,24,.10)}

/* الكلمة */
.word{position:absolute;right:calc(190 * var(--u));top:calc(400 * var(--u));text-align:right;will-change:transform}
.word .tw{position:relative;display:inline-block}
.word .t{position:relative;display:inline-block;font-size:calc(112 * var(--u));font-weight:900;line-height:1.05;color:var(--ink);z-index:2}
.word .hl{position:absolute;right:calc(-8 * var(--u));left:calc(-8 * var(--u));bottom:calc(6 * var(--u));height:calc(34 * var(--u));
  border-radius:calc(5 * var(--u));transform-origin:right center;z-index:0;opacity:.95}
.word .sub{margin-top:calc(18 * var(--u));font-size:calc(34 * var(--u));font-weight:700;color:var(--muted);font-family:'Tajawal',sans-serif}

/* الماسكوت */
.mascot{position:absolute;right:calc(150 * var(--u));bottom:calc(70 * var(--u));will-change:transform}

/* محادثة واتساب */
.chwrap{position:absolute;left:calc(150 * var(--u));top:50%;transform:translateY(-50%);width:calc(700 * var(--u));height:calc(820 * var(--u))}
.chatcard{position:relative;width:100%;height:100%;background:#fff;border-radius:calc(34 * var(--u));
  box-shadow:0 calc(30 * var(--u)) calc(60 * var(--u)) rgba(62,35,24,.16);overflow:hidden}
.chatcard .head{height:calc(120 * var(--u));background:linear-gradient(120deg,var(--green),var(--green-2));
  display:flex;align-items:center;gap:calc(16 * var(--u));padding:0 calc(24 * var(--u))}
.chatcard .head .av{width:calc(66 * var(--u));height:calc(66 * var(--u));border-radius:50%;background:#F6F1E8;display:flex;
  align-items:center;justify-content:center;font-weight:900;color:var(--ink);font-size:calc(30 * var(--u))}
.chatcard .head .nm{color:#fff;font-size:calc(34 * var(--u));font-weight:900}
.chatcard .head .st{color:rgba(255,255,255,.85);font-size:calc(22 * var(--u));font-weight:700;font-family:'Tajawal',sans-serif}
.chatcard .body{position:absolute;inset:calc(120 * var(--u)) 0 calc(150 * var(--u)) 0;padding:calc(28 * var(--u));
  display:flex;flex-direction:column;gap:calc(18 * var(--u));background:#F1EAE0}
.bub{max-width:80%;padding:calc(20 * var(--u)) calc(24 * var(--u));border-radius:calc(20 * var(--u));
  font-size:calc(30 * var(--u));font-weight:700;font-family:'Tajawal',sans-serif;line-height:1.4;box-shadow:0 calc(6 * var(--u)) calc(16 * var(--u)) rgba(62,35,24,.08)}
.bub.in{background:#fff;align-self:flex-start}
.bub.out{background:#DCF8C6;align-self:flex-end}
.chatcard .cta{position:absolute;left:calc(28 * var(--u));right:calc(28 * var(--u));bottom:calc(30 * var(--u));height:calc(96 * var(--u));
  border-radius:99px;background:linear-gradient(120deg,var(--green),var(--green-2));display:flex;align-items:center;justify-content:center;
  gap:calc(12 * var(--u));color:#fff;font-size:calc(34 * var(--u));font-weight:900;box-shadow:0 calc(10 * var(--u)) calc(24 * var(--u)) rgba(27,159,76,.35)}

/* حيطة أعمال */
.wallgrid{position:absolute;left:calc(90 * var(--u));top:50%;transform:translateY(-50%) perspective(calc(1800 * var(--u))) rotateX(9deg) rotateZ(-3deg);
  display:grid;grid-template-columns:repeat(3,calc(340 * var(--u)));gap:calc(26 * var(--u))}
.tile{height:calc(210 * var(--u));background:#fff;border:calc(2 * var(--u)) solid rgba(62,35,24,.07);border-radius:calc(22 * var(--u));box-shadow:0 calc(16 * var(--u)) calc(34 * var(--u)) rgba(62,35,24,.12);
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(8 * var(--u))}
.tile .lbl{font-size:calc(26 * var(--u));font-weight:700;font-family:'Tajawal',sans-serif;color:var(--ink)}
.tile .dot{width:calc(76 * var(--u));height:calc(76 * var(--u));border-radius:calc(20 * var(--u))}

/* إند كارد */
.endwrap{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:calc(30 * var(--u));padding-bottom:calc(40 * var(--u))}
.endwrap .mark{display:flex;align-items:center;justify-content:center;gap:calc(22 * var(--u));line-height:1}
.endwrap .logo{width:calc(130 * var(--u));height:calc(130 * var(--u));border-radius:calc(36 * var(--u));
  background:linear-gradient(140deg,var(--green),var(--green-2));display:flex;align-items:center;justify-content:center;
  box-shadow:0 calc(20 * var(--u)) calc(44 * var(--u)) rgba(27,159,76,.32);color:#fff;font-size:calc(70 * var(--u));font-weight:900}
.endwrap .ebrand{font-size:calc(104 * var(--u));font-weight:900;color:var(--ink);line-height:1.1}
.endwrap .tag{font-size:calc(52 * var(--u));font-weight:700;color:var(--muted);font-family:'Tajawal',sans-serif}
.endwrap .cta{margin-top:calc(8 * var(--u));background:linear-gradient(120deg,var(--green),var(--green-2));color:#fff;
  font-size:calc(40 * var(--u));font-weight:900;padding:calc(24 * var(--u)) calc(60 * var(--u));border-radius:99px;
  box-shadow:0 calc(16 * var(--u)) calc(36 * var(--u)) rgba(27,159,76,.35)}
.endwrap .link{font-size:calc(30 * var(--u));font-weight:700;color:var(--muted);font-family:'Tajawal',sans-serif}
`;

/* ---------- المشاهد ---------- */
const mascot = `<div class="mascot" data-bob>${MASCOT}</div>`;

const wordBlock = (text, color, sub) => `<div class="word" data-in="140" data-anim="rise" data-distance="12" data-dur="200">
    <span class="tw"><span class="hl" data-in="210" data-anim="grow" data-dur="220" data-ease="power2.inOut" style="background:${color}"></span><span class="t">${esc(text)}</span></span>
    ${sub ? `<div class="sub">${esc(sub)}</div>` : ''}
  </div>`;

function cardScene(s) {
  const d = STYLE.domains[s.domain || 'food'];
  const art = (ART[s.domain || 'food'] || ART.food)(d);
  return `<div class="stage">
    <div class="cwrap"><div class="cardin" data-in="0" data-anim="slideL" data-distance="160" data-dur="240" data-ease="power4.out">
      <div class="chrome"><i></i><i></i><span class="dom">${esc(s.domain_ || 'brand.com')}</span></div>
      <div class="art" style="background:${d.bg}"><svg viewBox="0 0 700 480" preserveAspectRatio="xMidYMid meet">${art}</svg></div>
      <div class="brand">برانشك هنا</div>
    </div></div>
    ${wordBlock(s.text, d.soft, s.sub)}
    ${mascot}
  </div>`;
}

function chatScene(s) {
  const bubs = s.bubbles || [{ t: 'عايز فيديو لمجالي', in: false }, { t: 'ابعته وأنا أعمله', in: true }];
  return `<div class="stage">
    <div class="chwrap"><div class="chatcard" data-in="0" data-anim="slideL" data-distance="160" data-dur="260" data-ease="power4.out">
      <div class="head"><span class="av">${esc((s.brand || 'ف').slice(0, 1))}</span>
        <div><div class="nm">${esc(s.brand || 'فريم')}</div><div class="st">متصل دلوقتي</div></div></div>
      <div class="body">
        ${bubs.map((b, i) => `<div class="bub ${b.in ? 'in' : 'out'}" data-in="${320 + i * 240}" data-anim="pop" data-dur="220" data-ease="back.out">${esc(b.t)}</div>`).join('')}
      </div>
      <div class="cta" data-in="${320 + bubs.length * 240}" data-anim="pop" data-dur="240" data-ease="back.out">${esc(s.cta || 'ابعت اسم مجالك')}</div>
    </div></div>
    ${wordBlock(s.text, '#90EAAB', s.sub)}
    ${mascot}
  </div>`;
}

function wallScene(s) {
  const tiles = (s.items || ['مطعم', 'عيادة', 'جيم', 'صالون', 'محل', 'تطبيق']).map((label, i) =>
    `<div class="tile"><div class="dot" data-in="${60 + i * 70}" data-anim="pop" data-dur="220" data-ease="back.out"
        style="background:${(function(d){return d.bg === '#FFFFFF' ? d.soft : d.bg})(Object.values(STYLE.domains)[i % 6])};border:calc(2 * var(--u)) solid rgba(62,35,24,.08)"></div>
      <span class="lbl">${esc(label)}</span></div>`).join('');
  return `<div class="stage">
    <div class="wallgrid">${tiles}</div>
    ${wordBlock(s.text, '#CFE7CB', s.sub)}
    ${mascot}
  </div>`;
}

function endScene(s) {
  return `<div class="stage">
    <div class="endwrap">
      <div class="mark" data-in="40" data-anim="pop" data-dur="300" data-ease="back.out">
        <div class="logo">${esc((s.brand || 'ف').slice(0, 1))}</div>
        <div class="ebrand">${esc(s.brand || 'فريم')}</div>
      </div>
      <div class="tag" data-in="200" data-anim="rise" data-distance="14" data-dur="240">${esc(s.text || '')}</div>
      ${s.cta ? `<div class="cta" data-in="340" data-anim="pop" data-dur="260" data-ease="back.out">${esc(s.cta)}</div>` : ''}
      ${s.link ? `<div class="link" data-in="440" data-anim="rise" data-distance="10" data-dur="220">${esc(s.link)}</div>` : ''}
    </div>
  </div>`;
}

const BUILD = { card: cardScene, chat: chatScene, wall: wallScene, end: endScene };

const BOB = `(function(){var els=[].slice.call(document.querySelectorAll('[data-bob]'));
  if(window.fream&&window.fream.onFrame)window.fream.onFrame(function(t){
    for(var i=0;i<els.length;i++){els[i].style.transform='translateY('+(Math.sin(t*Math.PI*2/1.2)*8*((window.innerWidth||1920)/1920)).toFixed(2)+'px)'}
  });})();`;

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
  out.push('<script>' + BOB + '</script></body></html>');
  return out.join('\n');
}

/** ستوري بورد الريل: ٢٢٫٨ ثانية بنفس إيقاع المرجع. */
export function reelStoryboard() {
  const beats = [
    { kind: 'card', domain: 'food', text: 'مطعم؟', domain_: 'restaurant.com', dur: 800 },
    { kind: 'card', domain: 'clinic', text: 'عيادة؟', domain_: 'clinic.com', dur: 800 },
    { kind: 'card', domain: 'gym', text: 'جيم؟', domain_: 'gym.com', dur: 800 },
    { kind: 'card', domain: 'salon', text: 'صالون؟', domain_: 'salon.com', dur: 800 },
    { kind: 'card', domain: 'shop', text: 'محل؟', domain_: 'shop.com', dur: 800 },
    { kind: 'card', domain: 'app', text: 'تطبيق؟', domain_: 'app.com', dur: 800 },
    { kind: 'chat', text: 'ابعتلنا؟', sub: 'اسم مجالك وبس', brand: 'فريم', cta: 'ابعت اسم مجالك', dur: 3100 },
    { kind: 'wall', text: 'شغلنا؟', sub: '٢٤ بيزنس في شهر', dur: 3300 },
    { kind: 'chat', text: 'فيديو بيبيع؟', sub: 'مش موشن حلو وبس', brand: 'فريم', cta: 'ابدأ من غير مونتاج', dur: 4000 },
    { kind: 'card', domain: 'app', text: 'تطبيقك؟', sub: 'جاهز في دقايق', domain_: 'yourbrand.com', dur: 2800 },
    { kind: 'end', text: 'فيديو بيبيع لبيزنسك', brand: 'فريم', cta: 'ابدأ مجانًا', link: 'frame.app', dur: 4700 },
  ];
  let t = 0;
  return beats.map((b) => {
    const startMs = t;
    t += b.dur;
    return { ...b, startMs, endMs: t };
  });
}
