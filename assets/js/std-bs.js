/* std-bs.js - BS 1377-9:2025 بند 6.1 */
(function () {
  const C = window.C, S = window.STD.bs;
  window.MOD = window.MOD || {};
  const M = (window.MOD.bs = { id: 'bs', short: 'BS 1377-9', name: S.name, country: 'بريطاني', methods: [['inc', 'تحميل متزايد (6.1.5.4.3)'], ['crp', 'معدل هبوط ثابت (6.1.5.4.2)']] });

  M.init = () => ({ We: '', designQ: '', failMode: 'pen15', Pman: '', seat: '', seatSec: '', reaction: '', edge: '', beam: '', pile: '', fissured: 'no', coarse: '', rate: '', kref: '', stages: [C.stageDefault('load')], crp: [{ ld: '', dial: '' }], density: '', wc: '' });

  M.view = (m) => {
    const d = C.state.d.bs;
    let h = C.panelProject();
    h += C.panelPlate({ note: C.srcLine(['§6.1.3.1: مساحة اللوح بدقة ±1% وانبساط 1 مم في 300 مم', '§6.1.2 Note 2: 300 مم على الأقل للطين المتشقق وأكبر من 5 أمثال أكبر حبيبات للتربة الخشنة']) });
    h += C.panelSetup({ noLever: true });
    h += `<section class="card"><h3>معلومات الاختبار <small>Test details (§6.1.2, §6.1.7)</small></h3><div class="grid3">
      ${C.field('كتلة المعدات المؤثرة على اللوح We (شاملة اللوح)', 'd.bs.We', { unit: 'كجم', src: '§6.1.6' })}
      ${C.field('ضغط التصميم المقترح (اختياري)', 'd.bs.designQ', { unit: 'kN/م²', src: '§6.1.5.4.3' })}
      ${C.field('معيار قوة الانهيار P', 'd.bs.failMode', { options: [['pen15', 'هبوط 15% من عرض اللوح'], ['peak', 'ذروة الحمل (انهيار واضح)'], ['manual', 'قيمة مدخلة']], src: '§6.1.6' })}
      ${d.failMode === 'manual' ? C.field('قوة الانهيار P', 'd.bs.Pman', { unit: 'kN' }) : ''}
      ${C.field('حمل التسوية المستخدم', 'd.bs.seat', { unit: m === 'crp' ? 'kN/م²' : 'kN' })}
      ${C.field('مدة حمل التسوية', 'd.bs.seatSec', { unit: 'ثانية' })}
      ${C.field('نوع التربة: طين متشقق؟', 'd.bs.fissured', { options: [['no', 'لا'], ['yes', 'نعم']], src: '§6.1.2 Note 2' })}
      ${C.field('أكبر حجم حبيبات للتربة الخشنة', 'd.bs.coarse', { unit: 'مم', src: '§6.1.2 Note 2' })}
      ${C.field('وصف حمل رد الفعل', 'd.bs.reaction', { type: 'text', src: '§6.1.7 h' })}
      ${C.field('المسافة بين حافة اللوح وجدار الحفر', 'd.bs.edge', { unit: 'م', src: '§6.1.7 k' })}
      ${C.field('بعد دعامات المقياس عن محيط اللوح', 'd.bs.beam', { unit: 'م', src: '§6.1.5.3' })}
      ${C.field('بعد أوتاد الشد عن مركز اللوح (إن وُجدت)', 'd.bs.pile', { unit: 'م', src: '§6.1.3.2' })}
      ${C.field('الكثافة في الموقع تحت اللوح (إن طُلبت)', 'd.bs.density', { type: 'text', src: '§6.1.7 f' })}
      ${C.field('المحتوى المائي', 'd.bs.wc', { type: 'text', src: '§6.1.7 f' })}
      ${m === 'crp' ? C.field('معدل الهبوط المختار', 'd.bs.rate', { unit: 'مم/دقيقة', src: '§6.1.7 b' }) : ''}
    </div></section>`;
    if (m === 'inc') {
      h += `<section class="card"><h3>مراحل التحميل <small>Incremental loading (5 زيادات على الأقل)</small></h3>${C.srcLine(['§6.1.5.4.3: خمس زيادات متساوية تقريبا على الأقل، والحمل ضمن ±10% من الهدف في كل زيادة حتى توقف الهبوط أو بلوغ معدل محدد'])}${C.stageCardsHTML('d.bs.stages')}</section>`;
    } else {
      h += `<section class="card"><h3>قراءات الضغط مع الهبوط <small>Constant rate of penetration</small></h3>${C.pointsTable('d.bs.crp', C.state.setup.loadMode === 'stress' ? `الإجهاد (${C.stressU().label})` : 'القوة (kN)', 'قراءة الهبوط (حسب وحدة المقياس)')}<div class="row-actions"><button class="mini" data-addrow="d.bs.crp">+ صف</button></div></section>`;
    }
    h += C.userKHTML('d.bs.kref', 'BS 1377-9 بند 6.1');
    return h;
  };

  M.compute = (m) => {
    const d = C.state.d.bs, pl = C.state.plate, res = { m, checks: [] }, ck = res.checks;
    const A = C.plateArea_m2(pl), width = C.plateWidth_mm(pl);
    C.calc['out:plateArea'] = C.fmt(A, 5);
    let curve;
    if (m === 'inc') { res.sp = C.stagePoints('d.bs.stages'); curve = C.curves(res.sp); }
    else { const p = C.pointsCalc('d.bs.crp'); curve = { load: p.filter((x) => isFinite(x.q) && isFinite(x.s)).map((x) => ({ x: x.q, y: x.s, F: x.F })), unload: [] }; }
    res.curve = curve;
    const We = C.num(d.We); res.We = isFinite(We) ? We : 0;
    if (!isFinite(We)) ck.push(C.check('na', 'لم تُدخل كتلة المعدات We: اعتُبرت صفرا في حساب q', '§6.1.6'));
    /* قوة الانهيار P */
    let P = NaN, how = '';
    if (d.failMode === 'manual') { P = C.num(d.Pman); how = 'قيمة مدخلة'; }
    else if (d.failMode === 'peak') { if (curve.load.length) { const mx = curve.load.reduce((a, b) => (b.F > a.F ? b : a)); P = mx.F; how = 'ذروة الحمل المسجّلة'; res.sAtP = mx.y; } }
    else { const s15 = S.failurePenetrationFraction * width; res.s15 = s15; P = C.forceAtSettle(curve.load, s15); how = `الحمل عند هبوط ${C.fmt(s15, 1)} مم (15% من عرض اللوح ${C.fmt(width, 0)} مم)`; if (!isFinite(P) && curve.load.length) res.notReached = true; }
    res.P = P; res.how = how;
    if (isFinite(P) && isFinite(A) && A > 0) res.q = ((res.We * S.g / 1000) + P) / A;
    if (curve.load.length) { res.maxS = Math.max(...curve.load.map((p) => p.y)); res.maxF = Math.max(...curve.load.map((p) => p.F)); res.maxQ = Math.max(...curve.load.map((p) => p.x)); }
    res.k = C.userK(curve.load, d.kref);
    /* فحوص */
    if (d.fissured === 'yes') ck.push(C.listCheck(isFinite(width) ? width >= S.minPlateDia_fissured_mm : null, `قطر اللوح ${C.fmt(width, 0)} مم لا يقل عن ${S.minPlateDia_fissured_mm} مم للطين المتشقق`, isFinite(width) ? `قطر اللوح ${C.fmt(width, 0)} مم أقل من ${S.minPlateDia_fissured_mm} مم للطين المتشقق` : 'أدخل قطر اللوح', '§6.1.2 Note 2'));
    const cs = C.num(d.coarse); if (isFinite(cs)) ck.push(width > S.plateOverCoarseFactor * cs ? C.check('ok', `قطر اللوح أكبر من ${S.plateOverCoarseFactor} أمثال أكبر حبيبة (${C.fmt(S.plateOverCoarseFactor * cs, 0)} مم)`, '§6.1.2 Note 2') : C.check('bad', `قطر اللوح لا يتجاوز ${S.plateOverCoarseFactor} أمثال أكبر حبيبة (${C.fmt(S.plateOverCoarseFactor * cs, 0)} مم)`, '§6.1.2 Note 2'));
    const bm = C.num(d.beam); if (isFinite(bm) && isFinite(width)) ck.push(bm * 1000 >= S.beamSupportMinPlateDia * width ? C.check('ok', 'دعامات المقياس على بعد لا يقل عن قطر اللوح من المحيط', '§6.1.5.3') : C.check('bad', 'دعامات المقياس أقرب من قطر لوح واحد من المحيط', '§6.1.5.3'));
    const pi = C.num(d.pile); if (isFinite(pi) && isFinite(width)) ck.push(pi * 1000 >= S.tensionPileMinPlateDia * width ? C.check('ok', 'أوتاد الشد على 3 أقطار على الأقل من مركز اللوح', '§6.1.3.2 Note 1') : C.check('info', 'أوتاد الشد أقرب من 3 أقطار من مركز اللوح (العادة العملية المذكورة في الكود)', '§6.1.3.2 Note 1'));
    if (m === 'inc') {
      const nI = curve.load.length; 
      ck.push(nI ? (nI >= S.minIncrements ? C.check('ok', `عدد الزيادات ${nI} (لا يقل عن ${S.minIncrements})`, '§6.1.5.4.3') : C.check('bad', `عدد الزيادات ${nI} أقل من ${S.minIncrements}`, '§6.1.5.4.3')) : C.check('na', 'أدخل مراحل التحميل', '§6.1.5.4.3'));
      const dq = C.num(d.designQ);
      if (isFinite(dq) && curve.load.length > 1) {
        let mx = 0, prev = 0; curve.load.forEach((p) => { mx = Math.max(mx, p.x - prev); prev = p.x; });
        ck.push(mx <= S.maxIncrementFractionOfDesign * dq + 1e-9 ? C.check('ok', `أكبر زيادة ${C.fmt(mx, 1)} kN/م² لا تزيد عن 1/5 ضغط التصميم (${C.fmt(dq / 5, 1)})`, '§6.1.5.4.3') : C.check('bad', `أكبر زيادة ${C.fmt(mx, 1)} kN/م² تزيد عن 1/5 ضغط التصميم (${C.fmt(dq / 5, 1)})`, '§6.1.5.4.3'));
      }
      const sd = C.num(d.seat); if (isFinite(sd) && res.maxF) ck.push(sd <= S.seatingIncrFractionOfMax * res.maxF + 1e-9 ? C.check('ok', 'حمل التسوية لا يزيد عن 5% من أقصى حمل', '§6.1.5.4.3 Note 2') : C.check('bad', 'حمل التسوية يزيد عن 5% من أقصى حمل', '§6.1.5.4.3 Note 2'));
    } else {
      const sd = C.num(d.seat); if (isFinite(sd)) ck.push(sd <= S.seatingCRP_N_mm2 * 1000 + 1e-9 ? C.check('ok', 'حمل التسوية لا يزيد عن 0.01 N/mm² (10 kN/م²)', '§6.1.5.4.2 Note') : C.check('bad', 'حمل التسوية يزيد عن 0.01 N/mm² (10 kN/م²)', '§6.1.5.4.2 Note'));
    }
    const ss = C.num(d.seatSec); if (isFinite(ss)) ck.push(C.check('info', `مدة حمل التسوية ${ss} ثانية (الكود: حوالي ${S.seatingSec} ثوان)`, '§6.1.5.4'));
    ck.push(C.check('info', 'دقة القوة 0.1 kN أو 0.1% ودقة الهبوط 0.05 مم ومساحة اللوح ±1%: تُتحقق من شهادات المعايرة', '§6.1.3'));
    return res;
  };

  M.resultsHTML = (res) => {
    const f = (v, n) => (isFinite(v) ? C.fmt(v, n) : '-');
    let h = `<section class="card res"><h3>النتائج <small>Results (§6.1.6)</small></h3><div class="grid3">
      <div class="big"><span>أقصى ضغط تحت اللوح q</span><b>${f(res.q, 1)}</b><i>kN/م²</i></div>
      <div class="big"><span>قوة الانهيار P</span><b>${f(res.P, 2)}</b><i>kN</i></div>
      <div class="big"><span>أقصى هبوط</span><b>${f(res.maxS, 2)}</b><i>مم</i></div></div>
      ${C.srcLine(['q = ((We × 9.81 / 1000) + P) / A  (§6.1.6)', 'P: ' + (res.how || '-')])}`;
    if (res.notReached) h += `<p class="warn">الهبوط لم يصل ${f(res.s15, 1)} مم (15% من عرض اللوح)، فلا يمكن استخراج P بهذا المعيار. اختر معيارا آخر أو أدخل P.</p>`;
    if (isFinite(res.k)) h += `<p>k (تعريف المستخدم، ليس من الكود) = <b>${f(res.k, 1)}</b> MN/م³</p>`;
    h += C.checksHTML(res.checks) + '<div class="chart-box"><canvas id="mainChart"></canvas></div></section>';
    return h;
  };

  M.chart = (res, id) => {
    const col = C.col(), ds = [{ label: 'تحميل', data: res.curve.load, type: 'line', borderColor: col[0], backgroundColor: col[0] }];
    if (res.curve.unload.length) ds.push({ label: 'تفريغ', data: res.curve.unload, type: 'line', borderColor: col[2], borderDash: [5, 4], backgroundColor: col[2] });
    if (isFinite(res.s15) && res.curve.load.length) ds.push({ label: 'هبوط 15% من العرض', data: [{ x: 0, y: res.s15 }, { x: Math.max(1, res.maxQ || 1), y: res.s15 }], type: 'line', borderColor: col[1], borderDash: [3, 3], pointRadius: 0 });
    return C.chart(id, C.curveCfg(ds, 'الضغط (kN/م²)', 'الهبوط (مم)'));
  };

  M.reportHTML = (res) => {
    const d = C.state.d.bs, pl = C.state.plate, f = (v, n) => (isFinite(v) ? C.fmt(v, n) : '-');
    let h = C.reportHead('تقرير اختبار تحميل اللوح<br><span class="en">PLATE LOADING TEST REPORT</span>', `${S.name} clause 6.1 - ${res.m === 'inc' ? 'Incremental loading test' : 'Constant rate of penetration test'}`);
    h += C.reportProject();
    h += C.rpKV([['اللوح / Plate', pl.shape === 'square' ? `مربع ${pl.side_mm} مم` : pl.shape === 'area' ? `${pl.area_cm2} سم²` : `قطر ${pl.dia_mm} مم`, 'المساحة A', f(C.plateArea_m2(pl), 5) + ' م²'], ['كتلة المعدات We', f(res.We, 0) + ' كجم', 'حمل التسوية', d.seat ? `${d.seat} ${res.m === 'crp' ? 'kN/م²' : 'kN'} / ${d.seatSec || '-'} ث` : '-'], ['حمل رد الفعل', C.esc(d.reaction) || '-', 'حافة اللوح لجدار الحفر', d.edge ? d.edge + ' م' : '-'], ['الكثافة / الرطوبة', [d.density, d.wc].filter(Boolean).join(' / ') || '-', 'معدل الهبوط', d.rate ? d.rate + ' مم/د' : '-']]);
    h += C.rpSec('النتائج', 'RESULTS (BS 1377-9 6.1.6)');
    h += C.rpKV([['أقصى ضغط تحت اللوح q', `<b>${f(res.q, 1)} kN/م²</b>`, 'أقصى هبوط', f(res.maxS, 2) + ' مم'], ['قوة الانهيار P', f(res.P, 2) + ' kN', 'معيار P', C.esc(res.how || '-')]]);
    h += C.rpChart('rpChart', 220);
    h += C.rpSec('القراءات', 'MEASURED VALUES');
    h += C.rpTable(['#', 'النوع', 'القوة kN', 'الضغط kN/م²', 'الهبوط مم'], res.curve.load.map((p, i) => [i + 1, 'تحميل', f(p.F, 2), f(p.x, 1), f(p.y, 3)]).concat(res.curve.unload.map((p, i) => [i + 1, 'تفريغ', f(p.F, 2), f(p.x, 1), f(p.y, 3)])), 'small');
    h += C.rpSec('متطلبات التقرير (6.1.7)', 'REPORT ITEMS') + `<div class="rp-small">${S.reportItems.join(' &nbsp;|&nbsp; ')}</div>`;
    h += C.rpSec('مطابقة متطلبات الكود', 'CODE COMPLIANCE') + C.rpChecks(res.checks) + C.notesBox() + C.reportSig();
    h += C.reportFoot('تم الاختبار وفق BS 1377-9:2025 بند 6.1. لا يحتوي البند معادلة لمعامل رد الفعل.');
    return h;
  };

  M.demo = (m) => {
    const d = C.state.d.bs;
    C.state.plate = { shape: 'circle', preset: 'custom', dia_mm: '300', thick_mm: '25', side_mm: '', area_cm2: '' };
    C.state.setup.loadMode = 'kN'; C.state.setup.dial = 'mm';
    d.We = '600'; d.designQ = '300'; d.failMode = 'pen15'; d.seat = '1'; d.seatSec = '5'; d.reaction = 'كتل خرسانية على إطار تحميل'; d.edge = '0.6'; d.beam = '0.5';
    const F = [3.5, 7, 10.6, 14.1, 17.6, 21.2, 24.7, 28.3, 31.8, 35.3], S1 = [0.6, 1.3, 2.2, 3.4, 5.1, 7.9, 12.5, 20.3, 31, 48];
    if (m === 'inc') {
      d.stages = F.map((f, i) => ({ label: `زيادة ${i + 1}`, kind: 'load', load: String(f), rows: [{ t: '0', g1: '', g2: '', g3: '', temp: '' }, { t: '60', g1: String(S1[i]), g2: String(S1[i]), g3: String(S1[i]), temp: '28' }] }));
    } else {
      d.rate = '1'; d.seat = '5';
      d.crp = F.map((f, i) => ({ ld: String(f), dial: String(S1[i]) }));
    }
    C.state.project = Object.assign(C.state.project, { name: 'بيانات تجريبية للعرض', testNo: 'PLT-BS-01', soil: 'رمل متماسك', bedding: 'رمل جاف' });
  };
})();
