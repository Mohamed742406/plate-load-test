/* std-din.js - DIN 18134:2012-04 */
(function () {
  const C = window.C, S = window.STD.din;
  window.MOD = window.MOD || {};
  const M = (window.MOD.din = { id: 'din', short: 'DIN 18134', name: S.name, country: 'ألماني',
    methods: [['ev', 'معامل التشوه Ev (دورتان)'], ['ks', 'معامل رد الفعل ks']] });

  C.dinLever = () => { const d = C.state.d.din, hp = C.num(d.hp), hm = C.num(d.hm); return isFinite(hp) && isFinite(hm) && hm > 0 ? hp / hm : 1; };

  M.init = () => ({ hp: '', hm: '', hold: '', roadbase: 'no', c1: [{ ld: '', dial: '' }], un: [], c2: [], ks: [{ ld: '', dial: '' }], ksUn: [], origin: '', rate_ok: 'no' });

  M.view = (m) => {
    const d = C.state.d.din, pl = C.state.plate;
    const plates = Object.keys(S.plates).map((k) => [k, k + ' مم']);
    let h = C.panelProject();
    h += C.panelPlate({ presets: plates, circleOnly: true, note: C.srcLine(['§4 Table 1: الأقطار 300 / 600 / 762 مم']) });
    h += `<section class="card"><h3>إعداد القياس <small>Settlement-measuring device (§5.6)</small></h3><div class="grid3">
      ${C.field('طريقة إدخال الحمل', 'setup.loadMode', { options: [['kN', 'قوة مباشرة (kN)'], ['stress', 'إجهاد مباشر (اختر الوحدة)']] })}
      ${C.state.setup.loadMode === 'stress' ? C.field('وحدة إدخال الإجهاد', 'setup.stressUnit', { options: Object.keys(C.stressUnits).map((k) => [k, C.stressUnits[k].ar]), src: '1 bar = 100 kPa، 1 كجم/سم² = 98.0665 kPa، 1 طن/م² = 9.80665 kPa، 1 MPa = 1000 kPa' }) : ''}
      ${C.field('وحدة قراءة المقياس', 'setup.dial', { options: [['mm', 'مم'], ['mm001', 'تدريج 0.01 مم'], ['mm0001', 'تدريج 0.001 مم']] })}
      ${C.field('hp (ذراع اللوح)', 'd.din.hp', { unit: 'م', ph: 'للترتيب 3a فقط', src: '§8.1 Eq.(1)' })}
      ${C.field('hM (ذراع المقياس)', 'd.din.hm', { unit: 'م', ph: 'للترتيب 3a فقط', src: '§8.1 Eq.(1)' })}
      ${C.calcField('نسبة الرافعة hp:hM المستخدمة', 'lever', '')}
      ${C.field('زمن تثبيت كل مرحلة المنفّذ', 'd.din.hold', { unit: 'ثانية', src: '§7.5.2' })}
      ${C.field('اختبار طبقة أساس (roadbase)؟', 'd.din.roadbase', { options: [['no', 'لا'], ['yes', 'نعم']], src: '§7.5.2' })}
    </div>${C.srcLine(['s = sM · hp/hM (معادلة 1): اترك hp وhM فارغين للترتيب 3b (نسبة 1:1)'])}</section>`;
    if (m === 'ev') {
      h += `<section class="card"><h3>الدورة الأولى للتحميل <small>First loading cycle (Table 2)</small></h3>${C.srcLine(['المرحلة 0 هي الحمل المسبق وتُهمل عند حساب ثوابت الدورة الأولى (§8.2)'])}
        ${C.pointsTable('d.din.c1', C.state.setup.loadMode === 'stress' ? `الإجهاد (${C.stressU().label})` : 'الحمل F (kN)', 'قراءة المقياس sM (مم)')}
        <div class="row-actions"><button class="mini" data-addrow="d.din.c1">+ صف</button></div></section>
      <section class="card"><h3>دورة التفريغ <small>Unloading (50 %, 25 %, ~2 %)</small></h3>
        ${C.pointsTable('d.din.un', C.state.setup.loadMode === 'stress' ? `الإجهاد (${C.stressU().label})` : 'الحمل F (kN)', 'قراءة المقياس sM (مم)')}
        <div class="row-actions"><button class="mini" data-addrow="d.din.un">+ صف</button></div></section>
      <section class="card"><h3>الدورة الثانية <small>Second loading (Table 3)</small></h3>${C.srcLine(['المرحلة الأولى من الدورة الثانية تدخل في الحساب (§8.2)'])}
        ${C.pointsTable('d.din.c2', C.state.setup.loadMode === 'stress' ? `الإجهاد (${C.stressU().label})` : 'الحمل F (kN)', 'قراءة المقياس sM (مم)')}
        <div class="row-actions"><button class="mini" data-addrow="d.din.c2">+ صف</button></div></section>`;
    } else {
      h += `<section class="card"><h3>مراحل التحميل لاختبار ks <small>Loading branch (Table 5)</small></h3>${C.srcLine(['لوح 762 مم: حمل مسبق 0.005 MN/m² ثم 0.04 و 0.08 و 0.14 و 0.2 MN/m² (§7.5.3)', 'التثبيت في كل مرحلة حتى معدل هبوط أقل من 0.02 مم/دقيقة'])}
        ${C.pointsTable('d.din.ks', C.state.setup.loadMode === 'stress' ? `الإجهاد (${C.stressU().label})` : 'الحمل F (kN)', 'قراءة المقياس sM (مم)')}
        <div class="row-actions"><button class="mini" data-addrow="d.din.ks">+ صف</button><button class="mini ghost" data-act="din-ks-stages">أضف مراحل الإجهاد من الكود</button></div></section>
      <section class="card"><h3>التفريغ (اختياري) <small>Unloading, intermediate stage 0.08 MN/m²</small></h3>
        ${C.pointsTable('d.din.ksUn', C.state.setup.loadMode === 'stress' ? `الإجهاد (${C.stressU().label})` : 'الحمل F (kN)', 'قراءة المقياس sM (مم)')}
        <div class="row-actions"><button class="mini" data-addrow="d.din.ksUn">+ صف</button></div></section>
      <section class="card"><h3>تصحيح نقطة الأصل <small>Origin correction (§8.3)</small></h3><div class="grid3">
        ${C.field('إزاحة نقطة الأصل 0* على محور الهبوط', 'd.din.origin', { unit: 'مم', ph: '0', src: '§8.3: مماس نقطة الانعطاف يقطع محور s عند 0*' })}
        ${C.field('معدل الهبوط وصل لأقل من 0.02 مم/دقيقة؟', 'd.din.rate_ok', { options: [['no', 'لم يُسجّل'], ['yes', 'نعم']], src: '§7.5.3' })}</div>
        ${C.srcLine(['القيمة تُقرأ من رسم المنحنى بالمماس عند نقطة الانعطاف، وهي من تقدير المستخدم حسب الكود'])}</section>`;
    }
    return h;
  };

  const pts = (path) => C.pointsCalc(path).filter((p) => isFinite(p.q) && isFinite(p.s)).map((p) => ({ x: p.q / 1000, y: Math.round(p.s * 100) / 100, F: p.F })); /* §9.1 Tables 2/3: s مقرّبة لـ 0.01 مم (دقة §5.6) */

  M.compute = (m) => {
    const d = C.state.d.din, pl = C.state.plate, dia = C.num(pl.dia_mm), r = dia / 2, res = { m, checks: [] };
    const A = C.plateArea_m2(pl);
    C.calc['out:plateArea'] = C.fmt(A, 5); C.calc['out:lever'] = C.fmt(C.dinLever(), 4);
    const P = S.plates[dia]; res.plate = P;
    const ck = res.checks;
    ck.push(P ? C.check('ok', `قطر اللوح ${dia} مم من الأقطار المسموحة`, '§4 Table 1') : C.check(isFinite(dia) ? 'bad' : 'na', 'قطر اللوح ليس من 300 / 600 / 762 مم', '§4 Table 1'));
    const lev = C.dinLever();
    if (isFinite(C.num(d.hp)) && isFinite(C.num(d.hm))) ck.push(lev <= S.leverRatioMax ? C.check('ok', `نسبة الرافعة ${C.fmt(lev, 3)} لا تزيد عن ${S.leverRatioMax}`, '§5.6') : C.check('bad', `نسبة الرافعة ${C.fmt(lev, 3)} تزيد عن ${S.leverRatioMax}`, '§5.6'));
    const holdReq = d.roadbase === 'yes' ? S.holdSecRoadbase : S.holdSec;
    if (isFinite(C.num(d.hold))) ck.push(C.num(d.hold) >= holdReq ? C.check('ok', `زمن التثبيت ${d.hold} ثانية (المطلوب ${holdReq} ثانية)`, '§7.5.2') : C.check('bad', `زمن التثبيت ${d.hold} ثانية أقل من ${holdReq} ثانية`, '§7.5.2'));
    else ck.push(C.check('na', `زمن التثبيت المطلوب ${holdReq} ثانية`, '§7.5.2'));

    if (m === 'ev') {
      const c1 = pts('d.din.c1'), un = pts('d.din.un'), c2 = pts('d.din.c2');
      res.c1 = c1; res.un = un; res.c2 = c2;
      if (P && c1.length) {
        const pre = c1[0].x;
        ck.push(Math.abs(pre - P.preload) <= 0.0005 + 1e-9 ? C.check('ok', `الحمل المسبق ${C.fmt(pre, 3)} MN/m² (المطلوب ${P.preload})`, '§7.4') : C.check('info', `الحمل المسبق المسجّل ${C.fmt(pre, 3)} MN/m² والمطلوب ${P.preload} MN/m²`, '§7.4'));
      }
      const nLoad = Math.max(0, c1.length - 1);
      if (c1.length) ck.push(nLoad >= S.minLoadingStages ? C.check('ok', `عدد مراحل التحميل ${nLoad} (لا يقل عن ${S.minLoadingStages})`, '§7.5.2') : C.check('bad', `عدد مراحل التحميل ${nLoad} أقل من ${S.minLoadingStages}`, '§7.5.2'));
      if (c1.length >= 2) {
        const smax = Math.max(...c1.map((p) => p.x)); res.sigmax = smax;
        if (P) {
          const lastS = c1[c1.length - 1].y, maxSet = Math.max(...c1.map((p) => p.y));
          ck.push(smax <= P.maxStress + 1e-9 ? C.check('ok', `σ0max ${C.fmt(smax, 3)} ضمن حد الطرق ${P.maxStress} MN/m²`, '§7.5.2') : C.check('bad', `σ0max ${C.fmt(smax, 3)} أكبر من حد الطرق ${P.maxStress} MN/m²`, '§7.5.2'));
          ck.push(maxSet <= P.maxSettle + 1e-9 ? C.check('ok', `أقصى هبوط ${C.fmt(maxSet, 2)} مم ضمن حد ${P.maxSettle} مم`, '§7.5.2') : C.check('info', `الهبوط وصل ${C.fmt(maxSet, 2)} مم وحد الطرق ${P.maxSettle} مم: يُؤخذ الإجهاد عند بلوغ الحد أولا`, '§7.5.2'));
        }
        if (un.length) {
          const fr = un.map((p) => p.x / smax);
          ck.push(un.length >= 3 || (un.length >= 2) ? C.check('info', `مراحل التفريغ: ${un.map((p, i) => C.fmt(fr[i] * 100, 0) + '%').join(' / ')} (المطلوب 50% و25% وحوالي 2%)`, '§7.5.2') : C.check('info', 'أدخل مراحل التفريغ الثلاث', '§7.5.2'));
        }
        if (c2.length >= 2 && c1.length >= 3) {
          const pen = c1[c1.length - 2].x, m2 = Math.max(...c2.map((p) => p.x));
          ck.push(Math.abs(m2 - pen) <= 0.005 * smax ? C.check('ok', `أقصى إجهاد في الدورة الثانية ${C.fmt(m2, 3)} = المرحلة قبل الأخيرة في الأولى ${C.fmt(pen, 3)}`, '§7.5.2') : C.check('bad', `أقصى إجهاد في الدورة الثانية ${C.fmt(m2, 3)} والمطلوب المرحلة قبل الأخيرة ${C.fmt(pen, 3)} MN/m²`, '§7.5.2'));
        }
        const fit1 = c1.slice(1);
        if (fit1.length >= 3) {
          const co = C.polyfit2(fit1.map((p) => p.x), fit1.map((p) => p.y));
          if (co) { res.co1 = co; res.Ev1 = S.evFactor * r / (co[1] + co[2] * smax); }
        }
        if (c2.length >= 3) {
          const co = C.polyfit2(c2.map((p) => p.x), c2.map((p) => p.y));
          if (co) { res.co2 = co; res.Ev2 = S.evFactor * r / (co[1] + co[2] * smax); }
        }
        if (res.Ev1 && res.Ev2) res.ratio = res.Ev2 / res.Ev1;
      }
    } else {
      const ks = pts('d.din.ks'), un = pts('d.din.ksUn'); res.ks = ks; res.un = un;
      ck.push(dia === S.ks.plate ? C.check('ok', 'لوح 762 مم كما يشترط الكود لاختبار ks', '§7.5.3') : C.check(isFinite(dia) ? 'bad' : 'na', 'اختبار ks يتطلب لوح 762 مم', '§7.5.3'));
      ck.push(d.rate_ok === 'yes' ? C.check('ok', 'سُجّل معدل هبوط أقل من 0.02 مم/دقيقة', '§7.5.3') : C.check('na', 'معدل الهبوط أقل من 0.02 مم/دقيقة في كل مرحلة', '§7.5.3'));
      if (ks.length) {
        const levels = ks.slice(1).map((p) => C.fmt(p.x, 3));
        ck.push(C.check('info', `الإجهادات المسجّلة بعد الحمل المسبق: ${levels.join(' / ') || '-'} (الكود: ${S.ks.stresses.join(' / ')} MN/m²)`, '§7.5.3'));
      }
      const corr = C.num(d.origin) || 0; res.corr = corr;
      const sorted = ks.slice().sort((a, b) => a.x - b.x).map((p) => ({ x: p.x, y: p.y - corr }));
      res.ksCorr = sorted;
      const sig = C.interpX(sorted.map((p) => ({ x: p.y, y: p.x })).sort((a, b) => a.x - b.x), S.ks.sStar_mm);
      if (isFinite(sig)) { res.sigma = Math.round(sig * 1000) / 1000; res.ks_val = res.sigma / (S.ks.sStar_mm / 1000); } /* §9.2 Eq.(6): σ0 = 0.186 ثم ks = 148.8 */
      else res.noReach = sorted.length >= 2;
    }
    return res;
  };

  M.resultsHTML = (res) => {
    let h = '<section class="card res"><h3>النتائج <small>Results</small></h3>';
    if (res.m === 'ev') {
      const f = (v, d) => (isFinite(v) ? C.fmt(v, d) : '-');
      h += `<div class="grid3">
        <div class="big"><span>Ev1 (دورة أولى)</span><b>${f(res.Ev1, 1)}</b><i>MN/m²</i></div>
        <div class="big"><span>Ev2 (دورة ثانية)</span><b>${f(res.Ev2, 1)}</b><i>MN/m²</i></div>
        <div class="big"><span>Ev2 / Ev1</span><b>${f(res.ratio, 2)}</b><i></i></div></div>`;
      h += C.rpTable(['', 'σ0max<br>MN/m²', 'a0<br>mm', 'a1<br>mm/(MN/m²)', 'a2<br>mm/(MN/m²)²', 'Ev<br>MN/m²'], [
        ['الدورة الأولى', f(res.sigmax, 3), res.co1 ? f(res.co1[0], 3) : '-', res.co1 ? f(res.co1[1], 3) : '-', res.co1 ? f(res.co1[2], 3) : '-', f(res.Ev1, 1)],
        ['الدورة الثانية', f(res.sigmax, 3), res.co2 ? f(res.co2[0], 3) : '-', res.co2 ? f(res.co2[1], 3) : '-', res.co2 ? f(res.co2[2], 3) : '-', f(res.Ev2, 1)]]);
      h += C.srcLine(['Ev = 1.5 · r / (a1 + a2 · σ0max) (§8.2 Eq.3)، r = نصف قطر اللوح بالمم، σ0max من الدورة الأولى للدورتين']);
    } else {
      h += `<div class="grid3"><div class="big"><span>ks</span><b>${isFinite(res.ks_val) ? C.fmt(res.ks_val, 1) : '-'}</b><i>MN/m³</i></div>
        <div class="big"><span>σ0 عند s* = 1.25 مم</span><b>${isFinite(res.sigma) ? C.fmt(res.sigma, 4) : '-'}</b><i>MN/m²</i></div>
        <div class="big"><span>ks بوحدة kg/cm³ (تحويل)</span><b>${isFinite(res.ks_val) ? C.fmt(res.ks_val * 1000 / 9806.65, 2) : '-'}</b><i>kg/cm³</i></div></div>`;
      if (res.noReach) h += '<p class="warn">الهبوط لم يصل 1.25 مم (بعد تصحيح الأصل) ضمن المراحل المدخلة، فلا يمكن حساب ks.</p>';
      h += C.srcLine(['ks = σ0 / s* = σ0 / 0.00125 م (§8.3 Eq.4)؛ σ0 مقرّب لـ 0.001 MN/m² كما في §9.2 Eq.(6)']);
    }
    h += C.checksHTML(res.checks) + '<div class="chart-box"><canvas id="mainChart"></canvas></div></section>';
    return h;
  };

  M.chart = (res, id) => {
    const col = C.col(); const ds = [];
    if (res.m === 'ev') {
      const curve = (co, a, b) => { const o = []; if (!co) return o; for (let i = 0; i <= 24; i++) { const x = a + (b - a) * i / 24; o.push({ x, y: co[0] + co[1] * x + co[2] * x * x }); } return o; };
      ds.push({ label: 'دورة أولى', data: res.c1, backgroundColor: col[0], showLine: false });
      if (res.co1 && res.c1.length > 1) ds.push({ label: 'تطابق دورة أولى', data: curve(res.co1, res.c1[1].x, res.sigmax), type: 'line', borderColor: col[0], pointRadius: 0, fill: false });
      if (res.un.length) ds.push({ label: 'تفريغ', data: [res.c1[res.c1.length - 1]].concat(res.un).filter(Boolean), type: 'line', borderColor: col[2], borderDash: [5, 4], backgroundColor: col[2] });
      if (res.c2.length) ds.push({ label: 'دورة ثانية', data: res.c2, backgroundColor: col[1], showLine: false });
      if (res.co2 && res.c2.length) ds.push({ label: 'تطابق دورة ثانية', data: curve(res.co2, res.c2[0].x, Math.max(...res.c2.map((p) => p.x))), type: 'line', borderColor: col[1], pointRadius: 0, fill: false });
      return C.chart(id, C.curveCfg(ds, 'σ0 (MN/m²)', 's (mm)'));
    }
    ds.push({ label: 'تحميل (مصحح الأصل)', data: res.ksCorr || [], type: 'line', borderColor: col[0], backgroundColor: col[0] });
    if (res.un && res.un.length) ds.push({ label: 'تفريغ', data: res.un, type: 'line', borderColor: col[2], borderDash: [5, 4] });
    ds.push({ label: 's* = 1.25 مم', data: [{ x: 0, y: 1.25 }, { x: Math.max(0.2, ...(res.ksCorr || []).map((p) => p.x)), y: 1.25 }], type: 'line', borderColor: col[1], borderDash: [3, 3], pointRadius: 0 });
    return C.chart(id, C.curveCfg(ds, 'σ0 (MN/m²)', 's (mm)'));
  };

  M.reportHTML = (res) => {
    const d = C.state.d.din, pl = C.state.plate, dia = C.num(pl.dia_mm);
    const f = (v, n) => (isFinite(v) ? C.fmt(v, n) : '-');
    const rows = (path) => C.pointsCalc(path).map((p, i) => [i, f(p.F, 2), f(p.q / 1000, 3), f((C.num((C.get(C.state, path)[i] || {}).dial)), 2), f(p.s, 2)]);
    let h = C.reportHead('تقرير اختبار تحميل اللوح<br><span class="en">PLATE LOAD TEST REPORT</span>', `Test DIN 18134 - ${isFinite(dia) ? dia : '___'} &nbsp;|&nbsp; ${S.name}`);
    h += C.reportProject();
    h += C.rpKV([['قطر اللوح / Plate dia.', f(dia, 0) + ' مم', 'مساحة اللوح / Area', f(C.plateArea_m2(pl), 5) + ' م²'], ['نصف القطر r', f(dia / 2, 1) + ' مم', 'نسبة الرافعة hp:hM / Lever ratio', f(C.dinLever(), 3)], ['زمن التثبيت / Hold', d.hold ? d.hold + ' ثانية' : '-', 'نوع القياس', 'Settlement dial gauge']]);
    if (res.m === 'ev') {
      h += C.rpSec('نتائج معامل التشوه Ev', 'STRAIN MODULUS Ev (DIN 18134 §8.2)');
      h += C.rpTable(['', 'σ0max MN/m²', 'a0 mm', 'a1 mm/(MN/m²)', 'a2 mm/(MN/m²)²', 'Ev MN/m²'], [
        ['الدورة الأولى 1st', f(res.sigmax, 3), res.co1 ? f(res.co1[0], 3) : '-', res.co1 ? f(res.co1[1], 3) : '-', res.co1 ? f(res.co1[2], 3) : '-', `<b>${f(res.Ev1, 1)}</b>`],
        ['الدورة الثانية 2nd', f(res.sigmax, 3), res.co2 ? f(res.co2[0], 3) : '-', res.co2 ? f(res.co2[1], 3) : '-', res.co2 ? f(res.co2[2], 3) : '-', `<b>${f(res.Ev2, 1)}</b>`],
        ['Ev2 / Ev1', { 0: '' }[0], '', '', '', `<b>${f(res.ratio, 2)}</b>`]]);
      h += C.rpChart('rpChart', 210);
      h += C.rpSec('القراءات', 'MEASURED VALUES (Tables 2 and 3)');
      const H = ['مرحلة', 'F kN', 'σ0 MN/m²', 'sM mm', 's mm'];
      h += `<div class="rp-3">${[['الدورة الأولى', 'd.din.c1'], ['التفريغ', 'd.din.un'], ['الدورة الثانية', 'd.din.c2']].map((x) => `<div><b>${x[0]}</b>${C.rpTable(H, rows(x[1]), 'small')}</div>`).join('')}</div>`;
    } else {
      h += C.rpSec('نتيجة معامل رد الفعل ks', 'MODULUS OF SUBGRADE REACTION ks (DIN 18134 §8.3)');
      h += C.rpKV([['σ0 عند s* = 1.25 مم', f(res.sigma, 4) + ' MN/m²', 'ks', `<b>${f(res.ks_val, 1)} MN/m³</b>`], ['تصحيح الأصل 0*', f(res.corr, 3) + ' مم', 'ks (kg/cm³)', f(res.ks_val * 1000 / 9806.65, 2)]]);
      h += C.rpChart('rpChart', 230);
      h += C.rpSec('القراءات', 'MEASURED VALUES (Table 5)');
      const H = ['مرحلة', 'F kN', 'σ0 MN/m²', 'sM mm', 's mm'];
      h += `<div class="rp-3"><div><b>التحميل</b>${C.rpTable(H, rows('d.din.ks'), 'small')}</div><div><b>التفريغ</b>${C.rpTable(H, rows('d.din.ksUn'), 'small')}</div><div></div></div>`;
    }
    h += C.rpSec('مطابقة متطلبات الكود', 'CODE COMPLIANCE') + C.rpChecks(res.checks);
    h += C.notesBox() + C.reportSig();
    h += C.reportFoot('الطريقة والمعادلات حسب DIN 18134:2012-04. الأرقام والحدود مأخوذة من نص الكود وموثقة في sources.html');
    return h;
  };

  M.demo = (m) => {
    const d = C.state.d.din;
    C.state.plate = { shape: 'circle', preset: m === 'ks' ? '762' : '300', dia_mm: m === 'ks' ? '762' : '300', thick_mm: '', side_mm: '', area_cm2: '' };
    C.state.setup.loadMode = 'stress'; C.state.setup.dial = 'mm';
    if (m === 'ev') {
      d.hp = ''; d.hm = ''; d.hold = '120'; d.roadbase = 'no';
      const T2 = [[10, 0], [80, 1.15], [160, 2.09], [250, 2.87], [330, 3.25], [420, 3.80], [500, 4.21]];
      const U = [[250, 3.96], [125, 3.71], [10, 2.59]];
      const T3 = [[10, 2.59], [80, 3.23], [160, 3.53], [250, 3.79], [330, 3.99], [420, 4.13]];
      d.c1 = T2.map((r) => ({ ld: String(r[0]), dial: String(r[1]) })); d.un = U.map((r) => ({ ld: String(r[0]), dial: String(r[1]) })); d.c2 = T3.map((r) => ({ ld: String(r[0]), dial: String(r[1]) }));
      C.state.project = Object.assign(C.state.project, { name: 'مثال DIN 18134 §9.1 (بيانات الكود)', soil: 'مثال الكود', testNo: 'PLT-DIN-01' });
    } else {
      d.hp = ''; d.hm = ''; d.hold = '120'; d.rate_ok = 'yes';
      /* جدول 5 من الكود: الصف 4 مطبوع 2.53 لكن الشكل 5 والمعادلة (6) تتفقان مع 1.53 */
      const T5 = [[10, 0], [40, 0.31], [80, 0.56], [140, 0.97], [200, 1.53]];
      d.ks = T5.map((r) => ({ ld: String(r[0]), dial: String(r[1]) }));
      d.ksUn = [[80, 1.16], [0, 0.57]].map((r) => ({ ld: String(r[0]), dial: String(r[1]) }));
      d.origin = '0.15';
      C.state.project = Object.assign(C.state.project, { name: 'مثال DIN 18134 §9.2 (الصف 4: 1.53 بدل 2.53 المطبوعة، انظر الملاحظة)', testNo: 'PLT-DIN-02', notes: 'الصف 4 في جدول 5 مطبوع 2.53 مم بينما الشكل 5 والمعادلة (6) تعطيان σ0 = 0.186 مما يتفق مع 1.53 مم (DIN 18134 §9.2: Table 5 مقابل Figure 5 / Eq.(6)).' });
    }
  };
  C.actions = C.actions || {};
  C.actions['din-ks-stages'] = () => {
    const d = C.state.d.din; const a = [S.ks.preload].concat(S.ks.stresses);
    d.ks = a.map((v) => ({ ld: C.state.setup.loadMode === 'stress' ? String(v * 1000 / C.stressU().f) : '', dial: '' }));
  };
})();
