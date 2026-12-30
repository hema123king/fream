# ملفات الريبو (GitHub) — فريم ويب + رندر

## الملفات اللي تتحط في الريبو
```
template.css                      ستايل المشهد (نفس قوالب التطبيق)
editor.html                       صفحة المحرر
web/compose.js                    يبني الـHTML في المتصفح من نفس الستايل والخطوط والمحرك
web/github.js                     رفع الـjob + إطلاق الـworkflow + تنزيل الناتج
composer.mjs                      نفس البناء لكن للسيرفر/الـworkflow
render.mjs                        كروم headless + ffmpeg
server.mjs                        سيرفر محلي اختياري (معاينة/تجربة)
ci-render.mjs                     تشغيل من الـworkflow
package.json                      puppeteer-core
assets/engine/fream.js            محرك الرسم (نفس اللي في التطبيق)
assets/fonts/*.ttf                خطوط التطبيق (١٢ ملف)
.github/workflows/render.yml      الـworkflow: يجيب الـjob، يرندر، ينشر MP4 كـrelease
jobs/.gitkeep                     مكان ملفات الـjobs المؤقتة
```
- الخطوة المطلوبة من إبراهيم: إنشاء ريبو **public** (عشان لينك الـMP4 يفتح من غير توكن) وتوكن fine-grained
  بصلاحيات **Actions: write** و**Contents: write** على الريبو ده بس.
- GitHub Pages: Settings → Pages → Source = Deploy from branch → `main` / root. اللينك يبقى
  `https://<owner>.github.io/<repo>/editor.html`.
- صفحة المحرر بتشتغل من غير سيرفر: بتبني المشهد في المتصفح، والتصدير بيمشي على الـworkflow
  (job → release asset → لينك تنزيل).
