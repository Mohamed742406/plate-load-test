/* std-astm.js - ASTM D1194-94 / D1195-09 / D1196-12 */
(function () {
  const C = window.C, S = window.STD.astm;
  window.MOD = window.MOD || {};
  const M = (window.MOD.astm = { id: 'astm', short: 'ASTM D1194 / D1195 / D1196', name: 'ASTM D1194-94 / D1195-09 / D1196-12', country: 'أمريكي',
    methods: [['d1194', 'D1194: قدرة تحمل التربة (تحميل ثابت)'], ['d1196', 'D1196: تحميل غير متكرر'], ['d1195', 'D1195: تحميل متكرر']] });

  M.init = () => ({ est: '', locs: '', spacing: '', failStage: 'auto', kref: '', seat_mm: '', gauges: '', stages: [C.stageDefault('load')], rep: [{ lvl: '1', n: '1', ld: '', end: '', reb: '' }], rate_ok: 'no', support: '', beam: '' });

  M.view = (m) => {
    const d = C.state.d.astm, S4 = S.d1194, S5 = S.d1195, S6 = S.d1196;
    const dia = m === 'd1194' ? `${S4.minPlate_mm}–${S4.maxPlate_mm} مم (12–30 بوصة) §3.3` : `${S5.plate_mm[0]}–${S5.plate_mm[1]} مم §4.3`;
    let h = C.panelProject();
    h += C.panelPlate({ note: C.srcLine(['أقطار الألواح في الكود: ' + dia, m === 'd1194' ? 'سمك 25 مم على الأقل §3.3' : 'سمك 25.4 مم على الأقل والفرق بين لوحين متجاورين لا يزيد عن 152 مم']) });
    h += C.panelSetup({ noLever: true, dead: m === 'd1194' ? '§4.4: وزن المعدات يُسجَّل كحمل ميت' : '§7.1 D1196: التصحيح بالوزن الميت وحمل التسوية' });
    h += `<section class="card"><h3>بيانات الاختبار <small>Test details</small></h3><div class="grid3">
      ${C.field('عدد مواقع الاختبار', 'd.astm.locs', { src: m === 'd1194' ? '§4.2: 3 مواقع على الأقل' : '' })}
      ${C.field('أقل مسافة بين المواقع', 'd.astm.spacing', { unit: 'م', src: '§4.2: 5 أمثال أكبر قطر لوح' })}
      ${C.field('بعد دعامات الحمل عن اللوح', 'd.astm.support', { unit: 'م', src: '§4.3 / §4.1: 2.4 م على الأقل' })}
      ${C.field('بعد دعامة عارضة القياس عن مركز اللوح/المحيط', 'd.astm.beam', { unit: 'م', src: '§4.5: 2.4 م على الأقل' })}
      ${C.field('عدد مقاييس الهبوط', 'd.astm.gauges', { src: '§5.3 D1195/6: اثنان أو ثلاثة على 25.4 مم من المحيط' })}
      ${m === 'd1194' ? C.field('قدرة التحمل المقدّرة (اختياري)', 'd.astm.est', { unit: 'kPa', src: '§4.6: الزيادة ≤ 1/10 منها' }) : ''}
      ${m !== 'd1194' ? C.field('هبوط التسوية (seating)', 'd.astm.seat_mm', { unit: 'مم', src: '§5.4: بين 0.25 و 0.51 مم' }) : ''}
      ${m !== 'd1194' ? C.field('معدل الهبوط وصل ≤ 0.03 مم/د لمدة 3 دقائق؟', 'd.astm.rate_ok', { options: [['no', 'لم يُسجّل'], ['yes', 'نعم']], src: '§5.5' }) : ''}
    </div></section>`;
    if (m === 'd1195') {
      h += `<section class="card"><h3>التكرارات <small>Repetitive loads (6 تكرارات لكل مستوى)</small></h3>${C.srcLine(['مستويات الهبوط: حوالي 1.0 و 5.1 و 10.2 مم §5.5-5.7', 'كل تكرار حتى معدل هبوط 0.03 مم/د أو أقل لمدة 3 دقائق ثم التفريغ ومراقبة الارتداد §5.5'])}
        ${C.table('d.astm.rep', [{ k: 'lvl', label: 'مستوى الهبوط (1 / 2 / 3)' }, { k: 'n', label: 'رقم التكرار' }, { k: 'ld', label: C.state.setup.loadMode === 'stress' ? `الإجهاد ${C.stressU().label}` : C.state.setup.loadMode === 'gauge' ? 'قراءة العداد' : 'الحمل kN' }, { k: 'end', label: 'هبوط نقطة النهاية (حسب وحدة المقياس)' }, { k: 'reb', label: 'هبوط بعد الارتداد (حسب وحدة المقياس)' }, { k: 'res', label: 'الهبوط الباقي (مم)', calc: true }, { k: 'q', label: 'الإجهاد kPa', calc: true }])}
        <div class="row-actions"><button class="mini" data-addrow="d.astm.rep">+ صف</button></div></section>`;
    } else {
      h += `<section class="card"><h3>مراحل التحميل والتفريغ <small>Load increments and unloading</small></h3>${C.srcLine(m === 'd1194' ? ['§4.6: زيادات تراكمية متساوية ≤ 95 kPa (1 ton/ft²) أو عُشر القدرة المقدّرة', '§4.7-4.8: تثبيت 15 دقيقة على الأقل و6 قراءات على الأقل لكل مرحلة', '§4.9: التفريغ على 3 مراحل متساوية تقريبا ومراقبة الارتداد'] : ['§5.5 D1196: 6 نقاط على الأقل، والتثبيت حتى معدل 0.03 مم/د لمدة 3 دقائق متتالية', '§5.5: بعد أقصى حمل: التفريغ ومراقبة الارتداد حتى معدل 0.03 مم/د'])}${C.stageCardsHTML('d.astm.stages')}</section>`;
      h += C.userKHTML('d.astm.kref', 'ASTM D1194/D1195/D1196');
    }
    return h;
  };

  M.compute = (m) => {
    const d = C.state.d.astm, pl = C.state.plate, res = { m, checks: [] }, ck = res.checks;
    const A = C.plateArea_m2(pl), width = C.plateWidth_mm(pl), S4 = S.d1194, S5 = S.d1195, S6 = S.d1196;
    C.calc['out:plateArea'] = C.fmt(A, 5);
    const rng = m === 'd1194' ? [S4.minPlate_mm, S4.maxPlate_mm] : S5.plate_mm;
    ck.push(isFinite(width) ? (width >= rng[0] - 1e-9 && width <= rng[1] + 1e-9 ? C.check('ok', `عرض اللوح ${C.fmt(width, 0)} مم ضمن ${rng[0]}–${rng[1]} مم`, m === 'd1194' ? '§3.3' : '§4.3') : C.check('bad', `عرض اللوح ${C.fmt(width, 0)} مم خارج ${rng[0]}–${rng[1]} مم`, m === 'd1194' ? '§3.3' : '§4.3')) : C.check('na', 'أدخل أبعاد اللوح', ''));
    const th = C.num(pl.thick_mm); const thMin = m === 'd1194' ? S4.minThickness_mm : S5.minThickness_mm;
    if (isFinite(th)) ck.push(th >= thMin ? C.check('ok', `سمك اللوح ${th} مم لا يقل عن ${thMin} مم`, '§3.3 / §4.3') : C.check('bad', `سمك اللوح ${th} مم أقل من ${thMin} مم`, '§3.3 / §4.3'));
    const sup = C.num(d.support), bm = C.num(d.beam);
    const supMin = m === 'd1194' ? S4.supportMin_m : S5.supportMin_m;
    if (isFinite(sup)) ck.push(sup >= supMin ? C.check('ok', `بعد دعامات الحمل ${sup} م (لا يقل عن ${supMin} م)`, '§4.1/4.3') : C.check('bad', `بعد دعامات الحمل ${sup} م أقل من ${supMin} م`, '§4.1/4.3'));
    if (isFinite(bm)) ck.push(bm >= supMin ? C.check('ok', `بعد دعامة عارضة القياس ${bm} م (لا يقل عن ${supMin} م)`, '§4.5') : C.check('bad', `بعد دعامة عارضة القياس ${bm} م أقل من ${supMin} م`, '§4.5'));
    const ng = C.num(d.gauges);
    if (m !== 'd1194' && isFinite(ng)) ck.push(ng >= 2 ? C.check('ok', `عدد المقاييس ${ng}`, '§5.3') : C.check('bad', 'يلزم مقياسان على الأقل', '§5.3'));

    if (m === 'd1195') {
      const rows = (d.rep || []).map((r, i) => {
        const f = C.dialFactor(), e = C.num(r.end) * f, b = C.num(r.reb) * f, l = C.loadOf(r.ld);
        C.calc[`d.astm.rep:${i}:res`] = isFinite(b) ? C.fmt(b, 3) : '-';
        C.calc[`d.astm.rep:${i}:q`] = isFinite(l.q) ? C.fmt(l.q, 1) : '-';
        return { lvl: C.num(r.lvl), n: C.num(r.n), end: e, reb: b, q: l.q, F: l.F };
      });
      res.rep = rows;
      const byLvl = {}; rows.forEach((r) => { if (isFinite(r.lvl)) (byLvl[r.lvl] = byLvl[r.lvl] || []).push(r); });
      res.byLvl = byLvl;
      Object.keys(byLvl).forEach((k) => ck.push(byLvl[k].length >= S5.repetitions ? C.check('ok', `المستوى ${k}: ${byLvl[k].length} تكرارات (المطلوب ${S5.repetitions})`, '§5.5') : C.check('bad', `المستوى ${k}: ${byLvl[k].length} تكرارات فقط والمطلوب ${S5.repetitions}`, '§5.5')));
      const sm = C.num(d.seat_mm); if (isFinite(sm)) ck.push(sm >= S5.seating_mm[0] && sm <= S5.seating_mm[1] ? C.check('ok', `هبوط التسوية ${sm} مم ضمن ${S5.seating_mm[0]}–${S5.seating_mm[1]}`, '§5.4') : C.check('bad', `هبوط التسوية ${sm} مم خارج ${S5.seating_mm[0]}–${S5.seating_mm[1]} مم`, '§5.4'));
      ck.push(d.rate_ok === 'yes' ? C.check('ok', 'نهاية كل تكرار عند معدل ≤ 0.03 مم/د لمدة 3 دقائق', '§5.5') : C.check('na', 'معدل النهاية 0.03 مم/د لمدة 3 دقائق', '§5.5'));
      ck.push(C.check('info', `مستويات الهبوط الاسمية: ${S5.levels_mm.join(' / ')} مم`, '§5.5-5.7'));
      return res;
    }
    res.sp = C.stagePoints('d.astm.stages'); res.curve = C.curves(res.sp);
    const lo = res.curve.load, un = res.curve.unload;
    if (lo.length) { res.maxQ = Math.max(...lo.map((p) => p.x)); res.maxS = Math.max(...lo.map((p) => p.y)); res.maxF = Math.max(...lo.map((p) => p.F)); }
    const dead = C.num(C.state.setup.dead_kN); res.dead = isFinite(dead) ? dead : 0;
    res.k = C.userK(lo, d.kref);
    const loadSp = res.sp.filter((p) => p.kind !== 'unload');
    if (m === 'd1194') {
      const loc = C.num(d.locs); ck.push(isFinite(loc) ? (loc >= S4.minLocations ? C.check('ok', `عدد المواقع ${loc}`, '§4.2') : C.check('bad', `عدد المواقع ${loc} أقل من ${S4.minLocations}`, '§4.2')) : C.check('na', 'عدد مواقع الاختبار 3 على الأقل', '§4.2'));
      const spc = C.num(d.spacing); if (isFinite(spc) && isFinite(width)) ck.push(spc * 1000 >= S4.locSpacingFactor * width ? C.check('ok', 'المسافة بين المواقع لا تقل عن 5 أمثال القطر', '§4.2') : C.check('bad', `المسافة بين المواقع أقل من ${S4.locSpacingFactor} أمثال القطر (${C.fmt(S4.locSpacingFactor * width / 1000, 2)} م)`, '§4.2'));
      const est = C.num(d.est);
      let mxInc = 0, prev = 0; lo.forEach((p) => { mxInc = Math.max(mxInc, p.x - prev); prev = p.x; }); res.mxInc = mxInc;
      if (lo.length) {
        const lim = isFinite(est) ? Math.min(S4.maxIncrement_kPa, est * S4.maxIncrementFractionOfCapacity) : S4.maxIncrement_kPa;
        ck.push(mxInc <= lim + 1e-9 ? C.check('ok', `أكبر زيادة ${C.fmt(mxInc, 1)} kPa ≤ ${C.fmt(lim, 1)} kPa`, '§4.6') : C.check('bad', `أكبر زيادة ${C.fmt(mxInc, 1)} kPa أكبر من ${C.fmt(lim, 1)} kPa`, '§4.6'));
        const holdBad = loadSp.filter((p) => isFinite(p.hold) && p.hold < S4.minHold_min - 1e-9);
        const holdKnown = loadSp.filter((p) => isFinite(p.hold)).length;
        ck.push(!holdKnown ? C.check('na', `زمن التثبيت ${S4.minHold_min} دقيقة على الأقل لكل مرحلة (أدخل أزمنة القراءات)`, '§4.7') : holdBad.length ? C.check('bad', `مراحل تثبيتها أقل من ${S4.minHold_min} دقيقة: ${holdBad.map((p) => p.i + 1).join(', ')}`, '§4.7') : C.check('ok', `كل المراحل مثبتة ${S4.minHold_min} دقيقة أو أكثر`, '§4.7'));
        const fewR = loadSp.filter((p) => p.n < S4.minReadingsPerStage);
        ck.push(fewR.length ? C.check('bad', `مراحل قراءاتها أقل من ${S4.minReadingsPerStage}: ${fewR.map((p) => p.i + 1).join(', ')}`, '§4.8') : C.check('ok', `كل المراحل فيها ${S4.minReadingsPerStage} قراءات أو أكثر`, '§4.8'));
        if (isFinite(width)) { const frac = res.maxS / width; res.frac = frac; ck.push(frac >= S4.minTotalSettlementFractionOfDia ? C.check('ok', `أقصى هبوط ${C.fmt(frac * 100, 1)}% من القطر (المطلوب ${S4.minTotalSettlementFractionOfDia * 100}% ما لم يظهر انهيار)`, '§4.9') : C.check('info', `أقصى هبوط ${C.fmt(frac * 100, 1)}% من القطر والمطلوب ${S4.minTotalSettlementFractionOfDia * 100}% ما لم يظهر انهيار واضح`, '§4.9')); }
        ck.push(un.length >= S4.unloadDecrements ? C.check('ok', `التفريغ على ${un.length} مراحل`, '§4.9') : C.check(un.length ? 'bad' : 'na', `التفريغ على ${S4.unloadDecrements} مراحل متساوية تقريبا (المدخل ${un.length})`, '§4.9'));
        /* الحمل/الهبوط بين المراحل */
        const ratios = []; for (let i = 1; i < lo.length; i++) { const ds = lo[i].y - lo[i - 1].y; ratios.push({ i, r: ds > 0 ? (lo[i].x - lo[i - 1].x) / ds : NaN }); }
        res.ratios = ratios;
        let fail = lo[lo.length - 1], how = 'آخر مرحلة تحميل';
        if (d.failStage !== 'auto' && lo[parseInt(d.failStage, 10)]) { fail = lo[parseInt(d.failStage, 10)]; how = 'مرحلة اختارها المستخدم'; }
        else { const v = ratios.filter((r) => isFinite(r.r)); if (v.length >= 2) { const mn = v.reduce((a, b) => (b.r < a.r ? b : a)); if (mn.i < lo.length - 1 || v.length > 2) { fail = lo[mn.i]; how = 'المرحلة التي بلغت عندها نسبة زيادة الحمل/زيادة الهبوط أصغر قيمة (§4.9)'; } } }
        res.fail = fail; res.failHow = how; res.bearing = fail ? fail.x : NaN;
      }
    } else {
      ck.push(lo.length >= S6.minPoints ? C.check('ok', `عدد نقاط الحمل ${lo.length} (لا يقل عن ${S6.minPoints})`, '§5.5') : C.check(lo.length ? 'bad' : 'na', `عدد نقاط الحمل ${lo.length} والمطلوب ${S6.minPoints} على الأقل`, '§5.5'));
      const rs = loadSp.filter((p) => isFinite(p.rate));
      if (rs.length) { const bad = rs.filter((p) => Math.abs(p.rate) > S6.endRate_mm_min + 1e-9); ck.push(bad.length ? C.check('bad', `مراحل معدل هبوطها الأخير أكبر من ${S6.endRate_mm_min} مم/د: ${bad.map((p) => p.i + 1).join(', ')}`, '§5.5') : C.check('ok', `معدل الهبوط في نهاية كل مرحلة ≤ ${S6.endRate_mm_min} مم/د`, '§5.5')); }
      else ck.push(d.rate_ok === 'yes' ? C.check('ok', 'سُجّل معدل ≤ 0.03 مم/د لمدة 3 دقائق', '§5.5') : C.check('na', `معدل الهبوط ≤ ${S6.endRate_mm_min} مم/د لمدة ${S6.endRateMinutes} دقائق (أدخل أزمنة القراءات)`, '§5.5'));
      const sm = C.num(d.seat_mm); if (isFinite(sm)) ck.push(sm >= S6.seating_mm[0] && sm <= S6.seating_mm[1] ? C.check('ok', `هبوط التسوية ${sm} مم`, '§5.4') : C.check('bad', `هبوط التسوية ${sm} مم خارج ${S6.seating_mm[0]}–${S6.seating_mm[1]} مم`, '§5.4'));
      if (un.length && lo.length) { res.final = un[un.length - 1].y; res.reb = res.maxS - res.final; }
      ck.push(un.length ? C.check('ok', 'سُجّل الارتداد بعد التفريغ', '§5.5') : C.check('na', 'سجّل التفريغ ومراقبة الارتداد', '§5.5'));
    }
    return res;
  };

  M.resultsHTML = (res) => {
    const f = (v, n) => (isFinite(v) ? C.fmt(v, n) : '-');
    let h = '<section class="card res"><h3>النتائج <small>Results</small></h3>';
    if (res.m === 'd1195') {
      const rows = Object.keys(res.byLvl).sort().map((k) => res.byLvl[k].map((r) => [k, f(r.n, 0), f(r.q, 1), f(r.end, 3), f(r.reb, 3), f(r.end - r.reb, 3)])).flat();
      h += C.rpTable(['المستوى', 'التكرار', "الإجهاد kPa", 'هبوط النهاية مم', 'بعد الارتداد مم', 'الارتداد مم'], rows);
      h += C.srcLine(['D1195 §7.4: رسم هبوط نقطة النهاية مقابل عدد التكرارات لكل حمل. لا توجد معادلة نتائج أخرى في النص.']);
    } else {
      h += `<div class="grid3"><div class="big"><span>أقصى إجهاد</span><b>${f(res.maxQ, 1)}</b><i>kPa</i></div><div class="big"><span>أقصى هبوط</span><b>${f(res.maxS, 2)}</b><i>مم</i></div>`;
      if (res.m === 'd1194') h += `<div class="big"><span>الإجهاد عند الذروة/الانهيار</span><b>${f(res.bearing, 1)}</b><i>kPa</i></div>`;
      else h += `<div class="big"><span>الهبوط الباقي بعد التفريغ</span><b>${f(res.final, 3)}</b><i>مم</i></div>`;
      h += '</div>';
      if (res.m === 'd1194') h += C.srcLine(['D1194 لا تحتوي معادلة لقدرة التحمل: القيمة هي الإجهاد المسجّل عند ' + (res.failHow || '-') + '. التصميم يحتاج نظرية قدرة تحمل مناسبة (§4.1 Note 3)']);
      else h += C.srcLine(['D1196 §7.1: رسم الحمل مع الهبوط والارتداد بعد تصحيح نقطة الصفر']);
      if (res.m === 'd1194') h += `<div class="grid3">${C.field('مرحلة الانهيار/الذروة', 'd.astm.failStage', { options: [['auto', 'تلقائي'], ...(res.curve ? res.curve.load.map((p, i) => [String(i), `مرحلة ${i + 1}`]) : [])] })}</div>`;
      if (isFinite(res.k)) h += `<p>k (تعريف المستخدم، ليس من الكود) = <b>${f(res.k, 1)}</b> MN/م³</p>`;
    }
    h += C.checksHTML(res.checks) + '<div class="chart-box"><canvas id="mainChart"></canvas></div></section>';
    return h;
  };

  M.chart = (res, id) => {
    const col = C.col();
    if (res.m === 'd1195') {
      const ds = Object.keys(res.byLvl).sort().map((k, i) => ({ label: `مستوى ${k}`, data: res.byLvl[k].filter((r) => isFinite(r.n) && isFinite(r.end)).map((r) => ({ x: r.n, y: r.end })), type: 'line', borderColor: col[i % 4], backgroundColor: col[i % 4] }));
      return C.chart(id, C.curveCfg(ds, 'عدد التكرارات', 'هبوط نقطة النهاية (مم)'));
    }
    const ds = [{ label: 'تحميل', data: res.curve.load, type: 'line', borderColor: col[0], backgroundColor: col[0] }];
    if (res.curve.unload.length) ds.push({ label: 'تفريغ', data: res.curve.unload, type: 'line', borderColor: col[2], borderDash: [5, 4], backgroundColor: col[2] });
    if (res.fail) ds.push({ label: 'الانهيار/الذروة', data: [{ x: res.fail.x, y: res.fail.y }], backgroundColor: col[1], pointRadius: 7 });
    return C.chart(id, C.curveCfg(ds, "الإجهاد (kPa)", 'الهبوط (مم)'));
  };

  M.reportHTML = (res) => {
    const d = C.state.d.astm, pl = C.state.plate, f = (v, n) => (isFinite(v) ? C.fmt(v, n) : '-');
    const nm = { d1194: 'ASTM D1194-94', d1195: 'ASTM D1195/D1195M-09 (R2015)', d1196: 'ASTM D1196/D1196M-12 (R2016)' }[res.m];
    let h = C.reportHead('تقرير اختبار تحميل اللوح<br><span class="en">PLATE LOAD TEST REPORT</span>', `According to ${nm}`);
    h += C.reportProject();
    h += C.rpKV([['اللوح / Plate', pl.shape === 'square' ? `مربع ${pl.side_mm} مم` : pl.shape === 'area' ? `${pl.area_cm2} سم²` : `قطر ${pl.dia_mm} مم`, 'المساحة A', f(C.plateArea_m2(pl), 5) + ' م²'], ['عدد المقاييس', d.gauges || '-', 'عدد مواقع الاختبار', d.locs || '-']]);
    h += C.rpSec('النتائج', 'RESULTS');
    if (res.m === 'd1195') {
      h += C.rpTable(['Level', 'Rep.', 'Stress kPa', 'End-point deflection mm', 'After rebound mm', 'Rebound mm'], Object.keys(res.byLvl).sort().map((k) => res.byLvl[k].map((r) => [k, f(r.n, 0), f(r.q, 1), f(r.end, 3), f(r.reb, 3), f(r.end - r.reb, 3)])).flat(), 'small');
    } else {
      h += C.rpKV([['أقصى إجهاد', f(res.maxQ, 1) + ' kPa', 'أقصى هبوط', f(res.maxS, 2) + ' مم'], res.m === 'd1194' ? ['الإجهاد عند الذروة/الانهيار', `<b>${f(res.bearing, 1)} kPa</b>`, 'نسبة الهبوط إلى القطر', isFinite(res.frac) ? C.fmt(res.frac * 100, 1) + '%' : '-'] : ['الهبوط الباقي', f(res.final, 3) + ' مم', 'الارتداد', f(res.reb, 3) + ' مم']]);
    }
    h += C.rpChart('rpChart', 220);
    if (res.m !== 'd1195') { const [H, R] = C.withOrig(['#', 'النوع', 'القوة kN', 'الإجهاد kPa', 'الهبوط مم', 'الزمن (د)', 'قراءات'], (res.sp || []).map((p, i) => [i + 1, p.kind === 'unload' ? 'تفريغ' : 'تحميل', f(p.F, 2), f(p.q, 1), f(p.s, 3), f(p.hold, 0), p.n]), 3, (res.sp || []).map((p) => (d.stages[p.i] || {}).load)); h += C.rpSec('القراءات', 'MEASURED VALUES') + C.rpTable(H, R, 'small'); }
    h += C.rpSec('مطابقة متطلبات الكود', 'CODE COMPLIANCE') + C.rpChecks(res.checks) + C.notesBox() + C.reportSig();
    h += C.reportFoot(`${nm}: لا يحتوي النص معادلة لمعامل رد الفعل k أو لقدرة التحمل، والقيم الظاهرة هي قراءات الاختبار والمعالجة الموصوفة فقط.`);
    return h;
  };

  M.demo = (m) => {
    const d = C.state.d.astm;
    C.state.plate = { shape: 'circle', preset: 'custom', dia_mm: '457.2', thick_mm: '25.4', side_mm: '', area_cm2: '' };
    C.state.setup.loadMode = 'kN'; C.state.setup.dial = 'mm';
    d.locs = '3'; d.spacing = '3'; d.support = '2.5'; d.beam = '2.5'; d.gauges = '3';
    const F = [8, 16, 24, 32, 40, 48, 56], SS = [0.4, 0.9, 1.5, 2.3, 3.5, 5.8, 10.2];
    const mk = (f, s, times) => ({ label: '', kind: 'load', load: String(f), rows: times.map((t, i) => ({ t: String(t), g1: String((s * (1 - 0.45 * Math.exp(-t / 2))).toFixed(3)), g2: String((s * (1 - 0.45 * Math.exp(-t / 2)) * 1.01).toFixed(3)), g3: String((s * (1 - 0.45 * Math.exp(-t / 2)) * 0.99).toFixed(3)), temp: '30' })) });
    if (m === 'd1195') {
      d.seat_mm = '0.4'; d.rate_ok = 'yes'; d.rep = [];
      [[1, 1.0], [2, 5.1]].forEach(([lv, s]) => { for (let n = 1; n <= 6; n++) d.rep.push({ lvl: String(lv), n: String(n), ld: String(lv === 1 ? 30 + n : 80 + n), end: String((s * (1 + 0.04 * n)).toFixed(2)), reb: String((s * 0.4 * (1 + 0.03 * n)).toFixed(2)) }); });
    } else {
      const times = m === 'd1194' ? [0, 1, 2, 5, 10, 15] : [0, 5, 10, 15, 20];
      d.stages = F.map((f, i) => Object.assign(mk(f, SS[i], times), { label: `زيادة ${i + 1}` }));
      [[32, 5.4], [16, 4.9], [0, 4.1]].forEach(([f, s], i) => d.stages.push({ label: `تفريغ ${i + 1}`, kind: 'unload', load: String(f), rows: [{ t: '10', g1: String(s), g2: String(s), g3: String(s), temp: '' }] }));
      if (m === 'd1196') d.rate_ok = 'yes';
      d.est = '1000'; d.kref = '1.25';
    }
    C.state.project = Object.assign(C.state.project, { name: 'بيانات تجريبية للعرض', testNo: 'PLT-ASTM-01', soil: 'رمل', bedding: 'رمل جاف' });
  };
})();
