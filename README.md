# منصة اختبار تحميل اللوح (Plate Load Test)
index.html = الرئيسية. ecp.html / bs.html / astm.html / din.html = صفحة لكل كود. sources.html = مصدر كل رقم.
النشر على GitHub Pages: ارفع المجلد كما هو إلى مستودع، ثم Settings > Pages > Branch main / root. لا يحتاج أي خادم ولا إنترنت (Chart.js والخط محليان).
القاعدة: كل رقم أو معادلة من ملفات الأكواد المرفقة فقط (assets/js/standards.js مع رقم البند). ما لم ينص عليه الكود حقل يحدده المستخدم.

## التحقق بالباركود (QR) والنشر
verify.html + assets/js/verify.js + assets/js/firebase-config.js. الخطوات في SETUP-NIGHT.txt. بدون ضبط Firebase يظهر مكان الباركود فقط ولا يتعطل شيء.
## وحدات الإدخال
وضع "إجهاد مباشر": اختر kPa / MPa / bar / kg/cm² / t/m² (core.js: C.stressUnits، 1 bar = 100 kPa، 1 kg/cm² = 98.0665 kPa، 1 t/m² = 9.80665 kPa، 1 MPa = 1000 kPa).

## اللغة (عربي / English)
زر تبديل اللغة في أعلى كل صفحة. الاختيار يُحفظ في المتصفح (localStorage: plate-lang) ويقلب الاتجاه RTL/LTR. كل نصوص الواجهة والرسائل والرسوم مترجمة في الاتجاهين، والتقرير المطبوع إنجليزي دائما.
الترجمة: assets/js/i18n.js (المحرك) + assets/js/ui-dict.js (القاموس: الجملة كاملة، # مكان أي رقم) + assets/js/lang-en.js (قاموس التقرير). لإضافة نص جديد أضف سطرا في UI_EXACT_EN.
لا تغيير في أي رقم أو معادلة أو منطق حساب.
