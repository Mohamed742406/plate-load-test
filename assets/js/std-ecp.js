/* std-ecp.js - الكود المصري ECP 202-2001 (ج1) بند ٦/٨/١ */
(function () {
  const C = window.C, S = window.STD.ecp;
  window.MOD = window.MOD || {};
  const M = (window.MOD.ecp = { id: 'ecp', short: 'ECP 202', name: S.name, country: 'مصري',
    methods: [['bearing', 'قدرة تحمل التربة (٣/٦/٨/١ أ)'], ['subgrade', 'معامل رد فعل التربة Ks (٣/٦/٨/١ ب)']] });

  M.init = () => ({ design: '', fs: '2.5', failMode: 'bilog', qman: '', anchor: '', pit: '', gauges: '', gAcc: '', gw: '', stages: [C.stageDefault('load')], seatStress: '', sref: String(S.subgrade.refSettlement_mm), repUse: String(S.subgrade.repetitions), rep: [{ lvl: '1', n: '1', ld: '', dial: '' }], jackTon: '', rate_ok: 'no', topsoil: 'no' });

  const tonM2 = (kPa) => kPa / 9.80665, kgcm2 = (kPa) => kPa / 98.0665;

  M.view = (m) => {
    const d = C.state.d.ecp, b = S.bearing, g = S.subgrade;
    let h = C.panelProject();
    if (m === 'bearing') h += C.panelPlate({ note: C.srcLine(['٢/٦/٨/١ (ب): لوح مربع ضلعه 300 مم على الأقل أو دائري 300 مم وسمك 25 مم', '٢/٦/٨/١ (ج): لوح 0.706 × 0.706 م مساحته 0.50 م²، وألواح أكبر (حوالي 0.75 م) وسمك 13 مم على الأقل']) });
    else h += C.panelPlate({ presets: S.subgrade.plates_m.map((x) => [String(x * 1000), `${x} م`]), note: C.srcLine(['٣/٦/٨/١ (ب-١): ألواح دائرية من الصلب بأقطار 0.30 و 0.45 و 0.762 م تقريبا مرتبة هرميا']) });
    h += C.panelSetup({ noLever: true, dead: 'للمعايرة: ٤/٦/٨/١ (ب-١) يضاف وزن الجاك واللوح إلى حمل الاختبار' });
    h += `<section class="card"><h3>بيانات الإعداد <small>Setup (٢/٦/٨/١)</small></h3><div class="grid3">
      ${C.field('المسافة بين الخطافات / أوتاد الرد', 'd.ecp.anchor', { unit: 'م', src: '٢/٦/٨/١ (أ): ≥ 8 أمثال قطر اللوح' })}
      ${C.field('عدد مقاييس الهبوط', 'd.ecp.gauges', { src: '٢/٦/٨/١ (د): 2 على الأقل' })}
      ${C.field('دقة المقياس', 'd.ecp.gAcc', { unit: 'مم', src: '٢/٦/٨/١ (د): 0.02 مم' })}
      ${m === 'bearing' ? C.field('عرض الحفرة الأولى', 'd.ecp.pit', { unit: 'م', src: '٣/٦/٨/١ (أ-١): ≥ 5 أمثال عرض اللوح' }) : C.field('أُزيلت 0.30 م من السطح (عند الاختبار في الموقع)؟', 'd.ecp.topsoil', { options: [['no', 'لا / لم يُسجّل'], ['yes', 'نعم']], src: '٣/٦/٨/١ (ب-٣)' })}
      ${C.field('منسوب المياه الجوفية أسفل مستوى التأسيس', 'd.ecp.gw', { unit: 'م', src: '٥/٦/٨/١ (ب): الاختبار عند المنسوب إذا كان في حدود 1 م' })}
    </div></section>`;
    if (m === 'bearing') {
      h += `<section class="card"><h3>إعداد قدرة التحمل <small>Bearing capacity</small></h3><div class="grid3">
        ${C.field('الإجهاد التصميمي المقترح', 'd.ecp.design', { unit: 'kPa (kN/م²)', src: '٣/٦/٨/١ (أ-٤): مراحل ≈ 1/5 وأقصى حمل ≈ 3 أمثاله' })}
        ${C.field('معيار قيمة الانهيار', 'd.ecp.failMode', { options: [['bilog', 'تقاطع الخطين على منحنى لوغاريتمي (أ-٣)'], ['fifth', 'هبوط ≈ 1/5 عرض اللوح (أ-٢)'], ['manual', 'قيمة مدخلة']] })}
        ${d.failMode === 'manual' ? C.field('إجهاد الانهيار', 'd.ecp.qman', { unit: 'kPa' }) : ''}
        ${C.field('معامل الأمان', 'd.ecp.fs', { options: [['2', '2'], ['2.5', '2.5'], ['3', '3']], src: '٤/٦/٨/١ (أ-٣): من 2 إلى 3' })}
      </div>${C.srcLine(['قراءات الهبوط: بعد 1 و2 و5 و10 و20 و40 دقيقة ثم ساعة، وتتكرر كل ساعة حتى معدل هبوط أقل من 0.02 مم/دقيقة (٣/٦/٨/١ أ-٥)'])}</section>`;
      h += `<section class="card"><h3>مراحل التحميل <small>Load stages</small></h3>${C.stageCardsHTML('d.ecp.stages')}</section>`;
    } else {
      h += `<section class="card"><h3>التكرارات <small>Repetitions (٣/٦/٨/١ ب)</small></h3><div class="grid3">
        ${C.field('إجهاد التسوية (seating)', 'd.ecp.seatStress', { unit: 'kPa', src: 'الكود يطبع 0.70 kN/م² = 0.07 كجم/سم²، والمقداران غير متطابقين (0.07 كجم/سم² ≈ 6.9 kN/م²)، فاختر القيمة المعتمدة' })}
        ${C.field('الهبوط المرجعي لحساب Ks', 'd.ecp.sref', { unit: 'مم', src: '٤/٦/٨/١ (ب-٤): 1.3 مم' })}
        ${C.field('رقم التكرار المعتمد', 'd.ecp.repUse', { src: '٤/٦/٨/١ (ب-٤): بعد 10 تكرارات' })}
        ${C.field('وصل معدل الهبوط إلى 0.02 مم/دقيقة في كل تكرار؟', 'd.ecp.rate_ok', { options: [['no', 'لم يُسجّل'], ['yes', 'نعم']], src: '٣/٦/٨/١ (ب-٦)' })}
      </div>${C.srcLine(['مستويات الهبوط في الكود: حوالي 1 مم ثم 2 ثم 5 ثم 10 مم، وفي كل مستوى يتكرر التحميل 10 مرات (٣/٦/٨/١ ب-٦ إلى ٨)'])}
      ${C.table('d.ecp.rep', [{ k: 'lvl', label: 'مستوى الهبوط (1 / 2 / 3 / 4)' }, { k: 'n', label: 'رقم التكرار' }, { k: 'ld', label: C.state.setup.loadMode === 'stress' ? `الإجهاد ${C.stressU().label}` : C.state.setup.loadMode === 'gauge' ? 'قراءة العداد' : 'الحمل kN' }, { k: 'dial', label: 'الهبوط عند معدل 0.02 مم/د (حسب وحدة المقياس)' }, { k: 'q', label: 'الإجهاد kPa', calc: true }, { k: 's', label: 'الهبوط مم', calc: true }])}
      <div class="row-actions"><button class="mini" data-addrow="d.ecp.rep">+ صف</button></div></section>`;
    }
    return h;
  };

  M.compute = (m) => {
    const d = C.state.d.ecp, pl = C.state.plate, res = { m, checks: [] }, ck = res.checks, b = S.bearing, g = S.subgrade;
    const A = C.plateArea_m2(pl), width = C.plateWidth_mm(pl);
    C.calc['out:plateArea'] = C.fmt(A, 5);
    const anc = C.num(d.anchor); if (isFinite(anc) && isFinite(width)) ck.push(anc * 1000 >= S.anchorSpacingFactor * width ? C.check('ok', `المسافة بين الخطافات ≥ ${S.anchorSpacingFactor} أمثال القطر`, '٢/٦/٨/١ (أ)') : C.check('bad', `المسافة بين الخطافات أقل من ${S.anchorSpacingFactor} أمثال قطر اللوح (${C.fmt(S.anchorSpacingFactor * width / 1000, 2)} م)`, '٢/٦/٨/١ (أ)'));
    if (isFinite(width)) ck.push(m === 'bearing' ? (width >= S.plateMin_mm ? C.check('ok', `عرض اللوح ${C.fmt(width, 0)} مم ≥ ${S.plateMin_mm} مم`, '٢/٦/٨/١ (ب)') : C.check('bad', `عرض اللوح ${C.fmt(width, 0)} مم أقل من ${S.plateMin_mm} مم`, '٢/٦/٨/١ (ب)')) : (g.plates_m.some((x) => Math.abs(x * 1000 - width) <= 2 + 0.0 ) ? C.check('ok', `قطر اللوح ${C.fmt(width, 0)} مم من الأقطار 0.30 / 0.45 / 0.762 م`, '٣/٦/٨/١ (ب-١)') : C.check('info', `قطر اللوح ${C.fmt(width, 0)} مم والكود يذكر 0.30 و 0.45 و 0.762 م (تقريبا)`, '٣/٦/٨/١ (ب-١)')));
    const th = C.num(pl.thick_mm); if (isFinite(th) && m === 'bearing') ck.push(th >= S.largerPlateThickness_mm ? C.check(th >= S.plateThickness_mm ? 'ok' : 'info', th >= S.plateThickness_mm ? `سمك اللوح ${th} مم` : `سمك اللوح ${th} مم (25 مم للوح 300 مم، و13 مم على الأقل للألواح الأكبر)`, '٢/٦/٨/١ (ب، ج)') : C.check('bad', `سمك اللوح ${th} مم أقل من ${S.largerPlateThickness_mm} مم`, '٢/٦/٨/١ (ب، ج)'));
    const ng = C.num(d.gauges); if (isFinite(ng)) ck.push(ng >= S.minGauges ? C.check('ok', `عدد المقاييس ${ng}`, '٢/٦/٨/١ (د)') : C.check('bad', 'يلزم مقياسان على الأقل', '٢/٦/٨/١ (د)'));
    const ga = C.num(d.gAcc); if (isFinite(ga)) ck.push(ga <= S.gaugeAccuracy_mm ? C.check('ok', `دقة المقياس ${ga} مم`, '٢/٦/٨/١ (د)') : C.check('bad', `دقة المقياس ${ga} مم أقل من المطلوب ${S.gaugeAccuracy_mm} مم`, '٢/٦/٨/١ (د)'));
    const gw = C.num(d.gw); if (isFinite(gw)) ck.push(C.check('info', `المياه الجوفية ${gw} م أسفل التأسيس: ${gw <= S.groundwaterBelowFounding_m ? 'يجب إجراء الاختبار عند منسوب المياه (٥/٦/٨/١ ب)' : 'خارج حد 1 م'}`, '٥/٦/٨/١ (ب)'));

    if (m === 'bearing') {
      res.sp = C.stagePoints('d.ecp.stages'); res.curve = C.curves(res.sp);
      const lo = res.curve.load; res.maxQ = lo.length ? Math.max(...lo.map((p) => p.x)) : NaN; res.maxS = lo.length ? Math.max(...lo.map((p) => p.y)) : NaN;
      const pit = C.num(d.pit); if (isFinite(pit) && isFinite(width)) ck.push(pit * 1000 >= b.pitWidthFactor * width ? C.check('ok', `عرض الحفرة ≥ ${b.pitWidthFactor} أمثال عرض اللوح`, '٣/٦/٨/١ (أ-١)') : C.check('bad', `عرض الحفرة أقل من ${b.pitWidthFactor} أمثال عرض اللوح`, '٣/٦/٨/١ (أ-١)'));
      const dq = C.num(d.design);
      if (isFinite(dq) && lo.length) {
        let mx = 0, pr = 0; lo.forEach((p) => { mx = Math.max(mx, p.x - pr); pr = p.x; });
        ck.push(C.check('info', `أكبر زيادة ${C.fmt(mx, 1)} kPa، و1/5 الحمل التصميمي = ${C.fmt(dq * b.stageFractionOfDesign, 1)} kPa (الكود: حوالي)`, '٣/٦/٨/١ (أ-٤)'));
        ck.push(res.maxQ >= b.maxLoadFactorOfDesign * dq * 0.95 ? C.check('ok', `أقصى إجهاد ${C.fmt(res.maxQ, 1)} kPa حوالي ${b.maxLoadFactorOfDesign} أمثال التصميمي (${C.fmt(b.maxLoadFactorOfDesign * dq, 1)})`, '٣/٦/٨/١ (أ-٤)') : C.check('info', `أقصى إجهاد ${C.fmt(res.maxQ, 1)} kPa، والكود: حوالي ${b.maxLoadFactorOfDesign} أمثال الحمل التصميمي (${C.fmt(b.maxLoadFactorOfDesign * dq, 1)} kPa)`, '٣/٦/٨/١ (أ-٤)'));
      }
      const rs = res.sp.filter((p) => isFinite(p.rate));
      if (rs.length) { const bad = rs.filter((p) => Math.abs(p.rate) > b.endRate_mm_min + 1e-9); ck.push(bad.length ? C.check('info', `مراحل معدل هبوطها الأخير > ${b.endRate_mm_min} مم/د: ${bad.map((p) => p.i + 1).join(', ')}`, '٣/٦/٨/١ (أ-٥)') : C.check('ok', `معدل الهبوط في نهاية المراحل < ${b.endRate_mm_min} مم/د`, '٣/٦/٨/١ (أ-٥)')); }
      /* الانهيار */
      let qu = NaN, how = '';
      if (d.failMode === 'manual') { qu = C.num(d.qman); how = 'قيمة مدخلة'; }
      else if (d.failMode === 'fifth') { const sT = b.failureSettlementFractionOfWidth * width; res.sT = sT; qu = C.stressAtSettle(lo, sT); how = `الإجهاد عند هبوط ${C.fmt(sT, 1)} مم (1/5 عرض اللوح)`; if (!isFinite(qu) && lo.length) res.notReached = true; }
      else { const bl = C.bilinearLog(lo.map((p) => ({ x: p.y, y: p.x }))); res.bl = bl; if (bl) { qu = bl.load; res.sfail = bl.settle; how = `تقاطع الخطين على المنحنى اللوغاريتمي عند هبوط ${C.fmt(bl.settle, 2)} مم`; } else how = 'يلزم 4 نقاط هبوط موجبة على الأقل'; }
      res.qu = qu; res.how = how; const fs = C.num(d.fs); res.fs = fs;
      if (isFinite(qu) && isFinite(fs)) res.qa = qu / fs;
      const nPts = lo.length; ck.push(nPts >= 4 ? C.check('ok', `عدد نقاط المنحنى ${nPts}`, '٤/٦/٨/١ (أ-١)') : C.check('na', 'أدخل 4 مراحل تحميل على الأقل لرسم المنحنى', '٤/٦/٨/١ (أ-١)'));
    } else {
      const rows = (d.rep || []).map((r, i) => {
        const l = C.loadOf(r.ld), s = C.num(r.dial) * C.dialFactor();
        C.calc[`d.ecp.rep:${i}:q`] = isFinite(l.q) ? C.fmt(l.q, 1) : '-'; C.calc[`d.ecp.rep:${i}:s`] = isFinite(s) ? C.fmt(s, 3) : '-';
        return { lvl: C.num(r.lvl), n: C.num(r.n), q: l.q, s, F: l.F, raw: r.ld };
      });
      res.rep = rows;
      const byLvl = {}; rows.forEach((r) => { if (isFinite(r.lvl)) (byLvl[r.lvl] = byLvl[r.lvl] || []).push(r); }); res.byLvl = byLvl;
      Object.keys(byLvl).forEach((k) => { const c = byLvl[k].length; ck.push(c >= g.repetitions ? C.check('ok', `المستوى ${k}: ${c} تكرارات`, '٣/٦/٨/١ (ب-٧)') : C.check('info', `المستوى ${k}: ${c} تكرارات والكود يطلب ${g.repetitions}`, '٣/٦/٨/١ (ب-٧)')); });
      ck.push(d.rate_ok === 'yes' ? C.check('ok', 'سُجّل معدل 0.02 مم/دقيقة في كل تكرار', '٣/٦/٨/١ (ب-٦)') : C.check('na', 'معدل الهبوط 0.02 مم/دقيقة', '٣/٦/٨/١ (ب-٦)'));
      const ss = C.num(d.seatStress); if (isFinite(ss)) ck.push(C.check('info', `إجهاد التسوية المستخدم ${ss} kPa (المطبوع في الكود 0.70 kN/م² أو 0.07 كجم/سم²)`, '٣/٦/٨/١ (ب-٥)'));
      /* Ks */
      const use = C.num(d.repUse), sref = C.num(d.sref);
      const pts = rows.filter((r) => r.n === use && isFinite(r.s) && isFinite(r.q)).map((r) => ({ x: r.s, y: r.q })).sort((a, b) => a.x - b.x);
      res.pts = pts; res.use = use; res.sref = sref;
      if (pts.length >= 2 && isFinite(sref)) { const p = C.interpX(pts, sref); if (isFinite(p)) { res.p = p; res.Ks = p / (sref / 1000); } else res.noReach = true; }
      else res.few = true;
      ck.push(use === g.repetitions ? C.check('ok', `Ks عند التكرار رقم ${use} (الكود: ${g.repetitions})`, '٤/٦/٨/١ (ب-٤)') : C.check('info', `Ks محسوب عند التكرار ${use} والكود يأخذه عادة بعد ${g.repetitions} تكرارات`, '٤/٦/٨/١ (ب-٤)'));
      ck.push(sref === g.refSettlement_mm ? C.check('ok', `الهبوط المرجعي ${sref} مم`, '٤/٦/٨/١ (ب-٤)') : C.check('info', `الهبوط المرجعي ${sref} مم (الكود: عادة ${g.refSettlement_mm} مم)`, '٤/٦/٨/١ (ب-٤)'));
    }
    return res;
  };

  M.resultsHTML = (res) => {
    const f = (v, n) => (isFinite(v) ? C.fmt(v, n) : '-');
    let h = '<section class="card res"><h3>النتائج <small>Results (٤/٦/٨/١)</small></h3>';
    if (res.m === 'bearing') {
      h += `<div class="grid3"><div class="big"><span>إجهاد الانهيار</span><b>${f(res.qu, 1)}</b><i>kPa (${f(tonM2(res.qu), 2)} طن/م²، ${f(kgcm2(res.qu), 2)} كجم/سم²)</i></div>
        <div class="big"><span>معامل الأمان</span><b>${f(res.fs, 1)}</b><i></i></div>
        <div class="big"><span>الإجهاد المسموح</span><b>${f(res.qa, 1)}</b><i>kPa (${f(tonM2(res.qa), 2)} طن/م²، ${f(kgcm2(res.qa), 2)} كجم/سم²)</i></div></div>`;
      h += C.srcLine(['الانهيار: ' + (res.how || '-'), 'قدرة التحمل التصميمية = إجهاد الانهيار ÷ معامل أمان (2 إلى 3) (٤/٦/٨/١ أ-٣). للرمل يتناسب مع عرض الأساس تقريبا، وللطين المشبع يُعتبر مستقلا عن الأبعاد (أ-٤).']);
      if (res.notReached) h += `<p class="warn">الهبوط لم يصل ${f(res.sT, 1)} مم (1/5 عرض اللوح).</p>`;
    } else {
      h += `<div class="grid3"><div class="big"><span>Ks</span><b>${f(res.Ks, 0)}</b><i>kN/م³</i></div>
        <div class="big"><span>Ks بوحدة كجم/سم³ (تحويل)</span><b>${f(res.Ks / 9806.65, 2)}</b><i>kg/cm³</i></div>
        <div class="big"><span>الإجهاد P عند هبوط ${f(res.sref, 2)} مم</span><b>${f(res.p, 1)}</b><i>kPa</i></div></div>`;
      h += C.srcLine(['Ks = P / S (kN/م²) ÷ (م): الإجهاد عند الهبوط المرجعي بعد التكرار المعتمد (٤/٦/٨/١ ب-٤)']);
      if (res.few) h += '<p class="warn">أدخل تكرارات المستوى بنقطتين على الأقل عند رقم التكرار المعتمد لاستيفاء الإجهاد.</p>';
      if (res.noReach) h += '<p class="warn">الهبوط المرجعي خارج مدى النقاط المدخلة عند التكرار المعتمد.</p>';
    }
    h += C.checksHTML(res.checks) + '<div class="chart-box"><canvas id="mainChart"></canvas></div></section>';
    return h;
  };

  M.chart = (res, id) => {
    const col = C.col();
    if (res.m === 'bearing') {
      const ds = [{ label: 'تحميل', data: res.curve.load.map((p) => ({ x: p.y, y: p.x })), type: 'line', borderColor: col[0], backgroundColor: col[0] }];
      if (res.bl) ds.push({ label: 'نقطة الانهيار', data: [{ x: res.bl.settle, y: res.bl.load }], backgroundColor: col[1], pointRadius: 7 });
      else if (isFinite(res.qu) && isFinite(res.sT)) ds.push({ label: 'نقطة الانهيار', data: [{ x: res.sT, y: res.qu }], backgroundColor: col[1], pointRadius: 7 });
      const o = { scales: { x: { type: 'logarithmic', title: { display: true, text: 'الهبوط (مم) - لوغاريتمي' }, min: 0.1 }, y: { type: 'logarithmic', title: { display: true, text: 'الإجهاد (kPa) - لوغاريتمي' }, min: 1 } } };
      return C.chart(id, { type: 'scatter', data: { datasets: ds }, options: o });
    }
    const ds = Object.keys(res.byLvl).sort().map((k, i) => ({ label: `مستوى ${k}`, data: res.byLvl[k].filter((r) => isFinite(r.n) && isFinite(r.s)).map((r) => ({ x: r.n, y: r.s })), type: 'line', borderColor: col[i % 4], backgroundColor: col[i % 4] }));
    return C.chart(id, C.curveCfg(ds, 'رقم التكرار', 'الهبوط (مم)'));
  };

  M.reportHTML = (res) => {
    const d = C.state.d.ecp, pl = C.state.plate, f = (v, n) => (isFinite(v) ? C.fmt(v, n) : '-');
    let h = C.reportHead('تقرير اختبار تحميل التربة باللوح<br><span class="en">PLATE LOAD TEST REPORT</span>', `ECP 202-2001 (Part 1) - ${res.m === 'bearing' ? 'قدرة تحمل التربة' : 'معامل رد فعل التربة Ks'}`);
    h += C.reportProject();
    h += C.rpKV([['اللوح / Plate', pl.shape === 'square' ? `مربع ${pl.side_mm} مم` : pl.shape === 'area' ? `${pl.area_cm2} سم²` : `قطر ${pl.dia_mm} مم`, 'المساحة A', f(C.plateArea_m2(pl), 5) + ' م²'], ['عدد المقاييس / دقتها', `${d.gauges || '-'} / ${d.gAcc || '-'} مم`, 'المياه الجوفية', d.gw ? d.gw + ' م' : '-']]);
    h += C.rpSec('النتائج', 'RESULTS');
    if (res.m === 'bearing') h += C.rpKV([['إجهاد الانهيار', `${f(res.qu, 1)} kPa (${f(tonM2(res.qu), 2)} طن/م²)`, 'معامل الأمان', f(res.fs, 1)], ['الإجهاد المسموح', `<b>${f(res.qa, 1)} kPa (${f(tonM2(res.qa), 2)} طن/م²، ${f(kgcm2(res.qa), 2)} كجم/سم²)</b>`, 'معيار الانهيار', C.esc(res.how || '-')]]);
    else h += C.rpKV([['Ks', `<b>${f(res.Ks, 0)} kN/م³</b> (${f(res.Ks / 9806.65, 2)} كجم/سم³)`, 'الإجهاد P', f(res.p, 1) + ' kPa'], ['الهبوط المرجعي S', f(res.sref, 2) + ' مم', 'رقم التكرار المعتمد', f(res.use, 0)]]);
    h += C.rpChart('rpChart', 220);
    h += C.rpSec('القراءات', 'MEASURED VALUES');
    if (res.m === 'bearing') { const [H, R] = C.withOrig(['#', 'النوع', 'القوة kN', 'الإجهاد kPa', 'الهبوط مم', 'قراءات'], res.sp.map((p, i) => [i + 1, p.kind === 'unload' ? 'تفريغ' : 'تحميل', f(p.F, 2), f(p.q, 1), f(p.s, 3), p.n]), 3, res.sp.map((p) => (d.stages[p.i] || {}).load)); h += C.rpTable(H, R, 'small'); }
    else { const [H, R] = C.withOrig(['المستوى', 'التكرار', 'الإجهاد kPa', 'الهبوط مم'], res.rep.map((r) => [f(r.lvl, 0), f(r.n, 0), f(r.q, 1), f(r.s, 3)]), 2, res.rep.map((r) => r.raw)); h += C.rpTable(H, R, 'small'); }
    h += C.rpSec('مطابقة متطلبات الكود', 'CODE COMPLIANCE') + C.rpChecks(res.checks) + C.notesBox() + C.reportSig();
    h += C.reportFoot('الكود المصري ECP 202-2001 الجزء الأول (دراسة الموقع) طبعة 2007، بند ٦/٨/١ كما هو مطبوع. الأرقام موثقة في sources.html');
    return h;
  };

  M.demo = (m) => {
    const d = C.state.d.ecp;
    C.state.setup.loadMode = 'stress'; C.state.setup.stressUnit = m === 'bearing' ? 'bar' : 'kgcm2'; C.state.setup.dial = 'mm';
    d.anchor = m === 'bearing' ? '6' : '7'; d.gauges = '2'; d.gAcc = '0.02';
    if (m === 'bearing') {
      C.state.plate = { shape: 'square', preset: 'custom', dia_mm: '', side_mm: '706', thick_mm: '25', area_cm2: '' };
      d.design = '150'; d.pit = '4'; d.fs = '2.5'; d.failMode = 'bilog';
      const Q = [30, 60, 90, 120, 150, 210, 300, 360, 450, 540], SS = [0.25, 0.5, 0.8, 1.1, 1.5, 2.6, 4.3, 6.4, 12, 22];
      d.stages = Q.map((q, i) => ({ label: `مرحلة ${i + 1}`, kind: 'load', load: String((q / 100).toFixed(4)), rows: [{ t: '1', g1: String((SS[i] * 0.9).toFixed(3)), g2: String((SS[i] * 0.9).toFixed(3)), g3: '', temp: '' }, { t: '60', g1: String(SS[i]), g2: String(SS[i]), g3: '', temp: '' }] }));
    } else {
      C.state.plate = { shape: 'circle', preset: '762', dia_mm: '762', thick_mm: '', side_mm: '', area_cm2: '' };
      d.rate_ok = 'yes'; d.sref = '1.3'; d.repUse = '10'; d.seatStress = '7'; d.rep = [];
      [[1, 1.0, 95], [2, 2.0, 160], [3, 5.0, 300]].forEach(([lv, s, q]) => { for (let n = 1; n <= 10; n++) d.rep.push({ lvl: String(lv), n: String(n), ld: String((q * (0.9 + 0.01 * n) / 98.0665).toFixed(5)), dial: String((s * (0.7 + 0.03 * n)).toFixed(3)) }); });
    }
    C.state.project = Object.assign(C.state.project, { name: 'بيانات تجريبية للعرض', testNo: 'PLT-ECP-01', soil: 'رمل غير متماسك' });
  };
})();
