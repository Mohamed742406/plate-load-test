/* lang-en.js - نسخة التقرير الإنجليزية: ترجمة نصوص التقرير (الأرقام لا تتغير) */
(function () {
  const D = [
['مثال تجريبي - بيانات افتراضية وليست قياسات حقيقية / DEMO DATA - NOT REAL MEASUREMENTS','DEMO DATA - ILLUSTRATIVE VALUES, NOT REAL MEASUREMENTS'],
['تقرير اختبار تحميل التربة باللوح','SOIL PLATE LOAD TEST REPORT'],['تقرير اختبار تحميل اللوح','PLATE LOAD TEST REPORT'],
['مثال DIN 18134 §9.1 (بيانات الكود)','DIN 18134 §9.1 example (code data)'],
['مثال DIN 18134 §9.2 (الصف 4: 1.53 بدل 2.53 المطبوعة، انظر الملاحظة)','DIN 18134 §9.2 example (row 4: 1.53 instead of printed 2.53, see note)'],
['الصف 4 في جدول 5 مطبوع 2.53 مم بينما الشكل 5 والمعادلة (6) تعطيان σ0 = 0.186 مما يتفق مع 1.53 مم.','Row 4 of Table 5 is printed as 2.53 mm, while Figure 5 and Eq. (6) give σ0 = 0.186, which agrees with 1.53 mm.'],
['بيانات تجريبية للعرض','Demo project'],['رمل غير متماسك','Loose sand'],['رمل متماسك','Dense sand'],['رمل جاف','Dry sand'],['مثال الكود','Code example'],['رمل','Sand'],
['كتل خرسانية على إطار تحميل','Concrete blocks on loading frame'],
['رقم الطلب','Order No.'],['العميل','Client'],['رقم الاختبار','Test No.'],['الموقع','Location'],['عمق الاختبار (م)','Test depth (m)'],['تاريخ الاختبار','Test date'],['تاريخ التقرير','Report date'],['نوع التربة','Soil type'],['مادة التسوية','Bedding'],['الطقس / الحرارة','Weather / temp.'],['الفني المنفذ','Tester'],['المشروع','Project'],
['قطر اللوح / Plate dia.','Plate dia.'],['مساحة اللوح / Area','Area'],['نسبة الرافعة hp:hM / Lever ratio','Lever ratio hp:hM'],['زمن التثبيت / Hold','Hold time'],['نصف القطر r','Radius r'],['نوع القياس','Measurement'],
['نتائج معامل التشوه Ev','DEFORMATION MODULUS Ev RESULTS'],['نتيجة معامل رد الفعل ks','MODULUS OF SUBGRADE REACTION ks RESULT'],['الدورة الأولى 1st','1st cycle'],['الدورة الثانية 2nd','2nd cycle'],['الدورة الأولى','First cycle'],['الدورة الثانية','Second cycle'],
['القراءات','MEASURED VALUES'],['مرحلة','Stage'],['التفريغ','Unloading'],['التحميل','Loading'],['تفريغ','Unload'],['تحميل','Load'],
['مطابقة متطلبات الكود','CODE COMPLIANCE'],['غير مطابق','Not compliant'],['لم يُدخل','Not entered'],['مطابق','Compliant'],['ملاحظة','Note'],['ملاحظات / Notes:','Notes:'],
['فحص بواسطة / Tested by','Tested by'],['راجعه / Checked by','Checked by'],['اعتمده / Approved by','Approved by'],
['قطر اللوح','Plate diameter'],['من الأقطار المسموحة','of the permitted diameters'],['من الأقطار','of the diameters'],['زمن التثبيت','Hold time'],['(المطلوب','(required'],['الحمل المسبق','Preload'],['عدد مراحل التحميل','Number of load stages'],['(لا يقل عن','(not less than'],['لا يقل عن','not less than'],['ضمن حد الطرق','within the road limit'],['ضمن حد','within limit'],['ضمن','within'],['أقصى هبوط','Max. settlement'],['مراحل التفريغ:','Unloading stages:'],['وحوالي','and about'],['أقصى إجهاد في الدورة الثانية','Max. stress in 2nd cycle'],['المرحلة قبل الأخيرة في الأولى','penultimate stage of the 1st cycle'],['والمطلوب المرحلة قبل الأخيرة','required penultimate stage of the 1st cycle'],
['الطريقة والمعادلات حسب DIN 18134:2012-04. الأرقام والحدود مأخوذة من نص الكود وموثقة في sources.html','Method and equations per DIN 18134:2012-04. Numbers and limits are taken from the code text and documented in sources.html'],
['σ0 عند s* = 1.25 مم','σ0 at s* = 1.25 mm'],['تصحيح الأصل 0*','Origin correction 0*'],['لوح 762 مم كما يشترط الكود لاختبار ks','762 mm plate as the code requires for the ks test'],['سُجّل معدل هبوط أقل من 0.02 مم/دقيقة','Settlement rate below 0.02 mm/min recorded'],['الإجهادات المسجّلة بعد الحمل المسبق','Stresses recorded after preload'],['(الكود:','(code:'],
['اللوح / Plate','Plate'],['قطر','Dia.'],['مربع','Square'],['المساحة A','Area A'],['كتلة المعدات We','Equipment mass We'],['حمل التسوية','Seating load'],['حمل رد الفعل','Reaction load'],['حافة اللوح لجدار الحفر','Plate edge to excavation wall'],['الكثافة / الرطوبة','Density / moisture'],['معدل الهبوط','Rate of penetration'],
['النتائج','RESULTS'],['أقصى ضغط تحت اللوح q','Max. pressure under plate q'],['قوة الانهيار P','Force at failure P'],['معيار P','Criterion for P'],['الحمل عند هبوط','Load at settlement'],['من عرض اللوح','of plate width'],
['النوع','Type'],['القوة kN','Force kN'],['الضغط kN/م²','Pressure kN/m²'],['الهبوط مم','Settlement mm'],
['متطلبات التقرير (6.1.7)','Report items (6.1.7)'],
['طريقة الاختبار المستخدمة / method of test used','method of test used'],['منحنى الضغط مع الهبوط (أو الهبوط مع الزمن) / pressure-penetration or deformation-time graphs','pressure-penetration or deformation-time graphs'],['أقصى ضغط مؤثر (kN/m²) / maximum applied pressure','maximum applied pressure'],['أقصى هبوط / maximum deformation','maximum deformation'],['الكثافة والرطوبة في الموقع إن طُلب / in-situ density and water content, if required','in-situ density and water content, if required'],['عمق مستوى الاختبار من سطح الأرض / depth of test level','depth of test level'],['وصف حمل رد الفعل / description of reaction load','description of reaction load'],['مقاس اللوح / plate size','plate size'],['المسافة بين حافة اللوح وجدار الحفر / distance plate edge to excavation wall','distance plate edge to excavation wall'],['حمل التسوية (kN/m² وثانية) إن وُجد / seating load applied','seating load applied'],
['دعامات المقياس على بعد لا يقل عن قطر اللوح من المحيط','Gauge supports not less than one plate diameter from the plate perimeter'],['عدد الزيادات','Number of increments'],['أكبر زيادة','Largest increment'],['لا تزيد عن 1/5 ضغط التصميم','does not exceed 1/5 of design pressure'],['حمل التسوية لا يزيد عن 5% من أقصى حمل','Seating load not more than 5% of max. load'],['حمل التسوية لا يزيد عن','Seating load not more than'],['مدة حمل التسوية','Seating load duration'],['ثانية','s'],['حوالي 5 ثوان','about 5 s'],
['دقة القوة 0.1 kN أو 0.1% ودقة الهبوط 0.05 مم ومساحة اللوح ±1%: تُتحقق من شهادات المعايرة','Force accuracy 0.1 kN or 0.1%, settlement accuracy 0.05 mm, plate area ±1%: verify from calibration certificates'],
['تم الاختبار وفق BS 1377-9:2025 بند 6.1. لا يحتوي البند معادلة لمعامل رد الفعل.','Test per BS 1377-9:2025 clause 6.1. The clause contains no equation for modulus of subgrade reaction.'],
['عدد المقاييس / دقتها','Gauges / accuracy'],['عدد المقاييس','Number of gauges'],['عدد مواقع الاختبار','Number of test locations'],['عدد المواقع','Number of locations'],['أقصى إجهاد','Max. stress'],['الإجهاد عند الذروة/الانهيار','Stress at peak/failure'],['نسبة الهبوط إلى القطر','Settlement / diameter'],['الإجهاد kPa','Stress kPa'],['الزمن (د)','Time (min)'],['قراءات','Readings'],
['عرض اللوح','Plate width'],['سمك اللوح','Plate thickness'],['بعد دعامات الحمل','Distance of load supports'],['بعد دعامة عارضة القياس','Distance of gauge beam support'],['المسافة بين المواقع لا تقل عن 5 أمثال القطر','Spacing between locations not less than 5 plate diameters'],['كل المراحل مثبتة 15 دقيقة أو أكثر','All stages held 15 min or more'],['كل المراحل فيها 6 قراءات أو أكثر','All stages have 6 or more readings'],['أقصى هبوط','Max. settlement'],['من القطر والمطلوب 10% ما لم يظهر انهيار واضح','of diameter; 10% required unless clear failure occurs'],['التفريغ على 3 مراحل','Unloading in 3 stages'],
['لا يحتوي النص معادلة لمعامل رد الفعل k أو لقدرة التحمل، والقيم الظاهرة هي قراءات الاختبار والمعالجة الموصوفة فقط.','The text contains no equation for modulus of subgrade reaction k or bearing capacity; values shown are test readings and the processing described only.'],
['الهبوط الباقي','Residual settlement'],['الارتداد','Rebound'],['سُجّل الارتداد بعد التفريغ','Rebound recorded after unloading'],['عدد نقاط الحمل','Number of load points'],['معدل الهبوط في نهاية كل مرحلة','Settlement rate at end of each stage'],['المستوى','Level'],['تكرارات','repetitions'],['التكرار','Repetition'],['هبوط التسوية','Seating settlement'],['نهاية كل تكرار عند معدل','End of each repetition at rate'],['لمدة 3 دقائق','for 3 minutes'],['مستويات الهبوط الاسمية:','Nominal settlement levels:'],
['المياه الجوفية','Groundwater'],['إجهاد الانهيار','Ultimate stress'],['معامل الأمان','Safety factor'],['الإجهاد المسموح','Allowable stress'],['معيار الانهيار','Failure criterion'],['طن/م²','t/m²'],['كجم/سم²','kg/cm²'],['كجم/سم³','kg/cm³'],
['تقاطع الخطين على المنحنى اللوغاريتمي عند هبوط','Intersection of two lines on log-log plot at settlement'],['المسافة بين الخطافات ≥ 8 أمثال القطر','Anchor spacing ≥ 8 plate widths'],['عرض الحفرة ≥ 5 أمثال عرض اللوح','Pit width ≥ 5 plate widths'],['الحمل التصميمي','design load'],['(الكود: حوالي)','(code: about)'],['حوالي 3 أمثال التصميمي','about 3 times design'],['مراحل معدل هبوطها الأخير >','Stages with final settlement rate >'],['عدد نقاط المنحنى','Number of curve points'],
['الكود المصري ECP 202-2001 الجزء الأول (دراسة الموقع) طبعة 2007، بند 6/8/1 كما هو مطبوع. الأرقام موثقة في sources.html','Egyptian Code ECP 202-2001 Part 1 (Site Investigation), 2007 edition, clause 6/8/1 as printed. Numbers are documented in sources.html'],
['معامل رد فعل التربة Ks','Modulus of subgrade reaction Ks'],['قدرة تحمل التربة','Soil bearing capacity'],['الإجهاد P','Stress P'],['الهبوط المرجعي S','Reference settlement S'],['رقم التكرار المعتمد','Repetition used'],['الهبوط المرجعي','Reference settlement'],['من الأقطار','of the diameters'],
['سُجّل معدل 0.02 مم/دقيقة في كل تكرار','Rate of 0.02 mm/min recorded in each repetition'],['إجهاد التسوية المستخدم','Seating stress used'],['المطبوع في الكود','printed in the code'],['كجم','kg'],['Ks عند التكرار رقم','Ks at repetition No.'],['كجم/سم','kg/cm'],
['قياس','measurement'],['دقة المقياس','Gauge accuracy'],
['مم/دقيقة','mm/min'],['مم/د','mm/min'],['kN/م³','kN/m³'],['kN/م²','kN/m²'],['kN/م','kN/m'],['م²','m²'],['مم','mm'],['ثوان','s'],['أو','or']
  ];
  (window.UI_EN || []).forEach((e) => D.push(e));
  const norm = (x) => x.replace(/،/g, ',');
  D.forEach((e) => { e[0] = norm(e[0]); });
  D.push(['الإدخال الأصلي','Original input'],['قراءة العداد','Gauge reading'],['الإجهاد (kPa) - لوغاريتمي','Stress (kPa) - log'],['الهبوط (مم) - لوغاريتمي','Settlement (mm) - log'],['الإجهاد (kPa)','Stress (kPa)'],['الضغط (kN/م²)','Pressure (kN/m²)'],['رقم التكرار','Repetition No.'],['الهبوط (مم)','Settlement (mm)'],['عدد التكرارات','Number of repetitions'],['هبوط نقطة النهاية (مم)','End-point settlement (mm)'],['هبوط 15% من العرض','15% width settlement'],['نقطة الانهيار','Failure point'],['مستوى','Level'],['الهبوط','Settlement'],['الإجهاد','Stress'],['(انظر الملاحظة)', '(see note)'], ['انظر الملاحظة', 'see note'], ['لا يحتوي النص معادلة لمعامل رد الفعل k أو لقدرة التحمل, والقيم الظاهرة هي قراءات الاختبار والمعالجة الموصوفة فقط.', 'The text contains no equation for modulus of subgrade reaction k or bearing capacity; values shown are test readings and the processing described only.']);
  D.sort((a, b) => b[0].length - a[0].length);
  const AR = '\\u0600-\\u06FF'; const RX = D.map((e) => [new RegExp('(?<![' + AR + '])' + e[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![' + AR + '])', 'g'), e[1]]);
  const digits = '٠١٢٣٤٥٦٧٨٩', letters = { 'أ': 'a', 'ب': 'b', 'ج': 'c', 'د': 'd' };
  const EXACT = window.UI_EXACT_EN || {};
  const exactEn = (s) => {
    const t = s.replace(/[٠-٩]/g, (c) => digits.indexOf(c)); const m = t.match(/^(\s*)([\s\S]*?)(\s*)$/); const nums = [];
    const key = m[2].replace(/\s+/g, ' ').replace(/\d+(?:[.,]\d+)?/g, (x) => { nums.push(x); return '#'; });
    const v = EXACT[key]; if (v == null) return null; let k = 0; return m[1] + v.replace(/#/g, () => nums[k++]) + m[3];
  };
  C_translate = (s) => {
    const ex = exactEn(s); if (ex != null) return ex;
    s = s.replace(/[٠-٩]/g, (c) => digits.indexOf(c)).replace(/،/g, ',').replace(/ و(?=\d)/g, ' and ');
    if (/\d\/\d\/\d\/\d/.test(s)) s = s.replace(/\((أ|ب|ج|د)(-\d)?\)/g, (m, a, n) => '(' + letters[a] + (n || '') + ')').replace(/\((أ|ب|ج|د), (أ|ب|ج|د)\)/g, (m, a, b) => '(' + letters[a] + ', ' + letters[b] + ')');
    s = s.replace(/\bECP\b/, 'ECP');
    RX.forEach(([r, b]) => { s = s.replace(r, b); });
    s = s.replace(/(\d) م(?![\u0600-\u06FF])/g, '$1 m').replace(/(\d) ث(?![\u0600-\u06FF])/g, '$1 s');
    return s.replace(/\s+/g, ' ');
  };
  window.translateReport = (root) => {
    const w = document.createTreeWalker(root, 4); const a = []; let n; while ((n = w.nextNode())) a.push(n);
    a.forEach((t) => { if (/[\u0600-\u06FF]/.test(t.textContent)) t.textContent = C_translate(t.textContent); });
    root.querySelectorAll('.rp-chart').forEach(() => {});
  };
  window.translateReport.str = C_translate;
})();
