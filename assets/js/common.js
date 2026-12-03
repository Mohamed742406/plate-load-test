/* common.js - لوحات الإدخال المشتركة وبطاقات المراحل وهيكل التقرير */
(function () {
  const C = window.C;
  C.calc = {};

  /* حقول إضافية لبيانات المشروع (اسم + قيمة) يضيفها المستخدم ويعدلها وتظهر في التقرير */
  C.extraList = () => { const p = C.state.project; if (!Array.isArray(p.extra)) p.extra = []; return p.extra; };
  C.extraUsed = () => C.extraList().filter((x) => String(x.k || '').trim() !== '');
  C.panelExtra = () => `<div class="xf"><div class="xf-h"><b>حقول إضافية</b><span>أضف أي حقل باسمه وقيمته، يظهر في التقرير المطبوع</span></div>
    ${C.extraList().map((x, i) => `<div class="xf-r"><input type="text" data-arr="project.extra" data-i="${i}" data-k="k" dir="auto" value="${C.esc(x.k)}" placeholder="اسم الحقل"><input type="text" data-arr="project.extra" data-i="${i}" data-k="v" dir="auto" value="${C.esc(x.v)}" placeholder="القيمة"><button class="mini" data-del="project.extra" data-i="${i}" title="حذف الحقل">×</button></div>`).join('')}
    <button class="btn" data-addextra="1">+ إضافة حقل</button></div>`;
  C.extraReportRows = () => { const u = C.extraUsed(), o = []; for (let i = 0; i < u.length; i += 2) o.push([u[i], u[i + 1]]); return o; };

  C.panelProject = () => `
  <section class="card"><h3>بيانات المشروع <small>Project information</small></h3>
  <div class="grid3">
    ${C.field('اسم المشروع', 'project.name', { type: 'text' })}
    ${C.field('رقم الطلب', 'project.order', { type: 'text' })}
    ${C.field('العميل', 'project.client', { type: 'text' })}
    ${C.field('الموقع', 'project.location', { type: 'text' })}
    ${C.field('رقم الاختبار / الموقع', 'project.testNo', { type: 'text' })}
    ${C.field('عمق مستوى الاختبار (م)', 'project.depth', { type: 'text' })}
    ${C.field('تاريخ الاختبار', 'project.testDate', { type: 'date' })}
    ${C.field('تاريخ التقرير', 'project.reportDate', { type: 'date' })}
    ${C.field('الفني المنفذ', 'project.tester', { type: 'text' })}
    ${C.field('الطقس', 'project.weather', { type: 'text' })}
    ${C.field('درجة الحرارة (°C)', 'project.temp', { type: 'text' })}
    ${C.field('نوع التربة', 'project.soil', { type: 'text' })}
    ${C.field('مادة التسوية أسفل اللوح', 'project.bedding', { type: 'text', ph: 'رمل جاف / جبس' })}
  </div>${C.panelExtra()}</section>`;

  /* لوحة اللوح. opt.presets = [[قطر مم, نص]] */
  C.panelPlate = (opt = {}) => {
    const p = C.state.plate;
    const presets = (opt.presets || []).concat([['custom', 'قطر آخر (من اختيار المستخدم)']]);
    let h = `<section class="card"><h3>اللوح <small>Loading plate</small></h3><div class="grid3">`;
    if (opt.presets) h += C.field('القطر القياسي حسب الكود', 'plate.preset', { options: presets });
    if (!opt.circleOnly) h += C.field('شكل اللوح', 'plate.shape', { options: [['circle', 'دائري'], ['square', 'مربع'], ['area', 'مساحة معروفة']] });
    if (p.shape === 'square') h += C.field('ضلع اللوح', 'plate.side_mm', { unit: 'مم' });
    else if (p.shape === 'area') h += C.field('مساحة اللوح', 'plate.area_cm2', { unit: 'سم²' });
    else h += C.field('قطر اللوح', 'plate.dia_mm', { unit: 'مم' });
    h += C.calcField('مساحة اللوح', 'plateArea', 'م²');
    h += C.field('سمك اللوح (للتسجيل)', 'plate.thick_mm', { unit: 'مم' });
    h += `</div>${opt.note || ''}</section>`;
    return h;
  };

  /* لوحة طريقة إدخال الحمل والمقياس. opt.noLever */
  C.panelSetup = (opt = {}) => {
    const s = C.state.setup;
    let h = `<section class="card"><h3>إعداد القياس <small>Load and settlement measurement</small></h3><div class="grid3">`;
    h += C.field('طريقة إدخال الحمل', 'setup.loadMode', { options: [['kN', 'قوة مباشرة (kN)'], ['stress', 'إجهاد مباشر (اختر الوحدة)'], ['gauge', 'قراءة عداد الجاك × معامل المعايرة']] });
    if (s.loadMode === 'gauge') {
      h += C.field('وحدة عداد الجاك', 'setup.gaugeUnit', { options: [['MPa', 'MPa'], ['Bar', 'Bar'], ['psi', 'psi'], ['kgcm2', 'kg/cm²'], ['kPa', 'kPa'], ['tm2', 't/m²']] });
      h += C.field('معامل المعايرة (من شهادة معايرة الجاك)', 'setup.calib', { unit: 'kN لكل 1 MPa', ph: 'من شهادة المعايرة' });
    }
    h += C.field('وحدة قراءة مقياس الهبوط', 'setup.dial', { options: [['mm', 'مم'], ['mm001', 'تدريج 0.01 مم'], ['mm0001', 'تدريج 0.001 مم'], ['in001', 'تدريج 0.01 بوصة'], ['in0001', 'تدريج 0.001 بوصة'], ['in', 'بوصة']] });
    if (s.loadMode === 'stress') h += C.field('وحدة إدخال الإجهاد/الضغط', 'setup.stressUnit', { options: Object.keys(C.stressUnits).map((k) => [k, C.stressUnits[k].ar]), src: 'يحوّل داخليا إلى kPa: 1 bar = 100 kPa، 1 كجم/سم² = 98.0665 kPa، 1 طن/م² = 9.80665 kPa، 1 MPa = 1000 kPa' });
    if (!opt.noLever) {
      h += C.field('النسبة hp:hM (ذراع الرافعة، 1 = قراءة مباشرة)', 'setup.lever', { ph: '1', step: 'any' });
    }
    if (opt.dead) h += C.field('وزن المعدات الميت المؤثر على اللوح قبل التحميل', 'setup.dead_kN', { unit: 'kN', ph: '0', src: opt.dead });
    h += `</div></section>`;
    return h;
  };

  C.leverOf = () => { const v = C.num(C.state.setup.lever); return isFinite(v) && v > 0 ? v : 1; };
  C.dialFactor = () => C.dialToMM[C.state.setup.dial] || 1;

  /* حمل المرحلة -> {F kN, q kPa} حسب طريقة الإدخال */
  C.loadOf = (entry) => {
    const s = C.state.setup, A = C.plateArea_m2(C.state.plate), v = C.num(entry);
    if (!isFinite(v)) return { F: NaN, q: NaN };
    let F;
    C.unitLog = C.unitLog || [];
    const log = (o) => { if (!C.unitLog.some((x) => x.raw === v)) C.unitLog.push(o); };
    if (s.loadMode === 'stress') { const u = C.stressU(), q = v * u.f; log({ raw: v, unit: u.label, out: q, ou: 'kPa' }); return { F: isFinite(A) ? q * A : NaN, q }; }
    if (s.loadMode === 'gauge') { F = v * C.gaugeToMPa[s.gaugeUnit] * C.num(s.calib); log({ raw: v, unit: { MPa: 'MPa', Bar: 'bar', psi: 'psi', kgcm2: 'kg/cm²', kPa: 'kPa', tm2: 't/m²' }[s.gaugeUnit], out: F, ou: 'kN' }); }
    else F = v;
    return { F, q: isFinite(A) && A > 0 ? F / A : NaN };
  };

  /* ---------- بطاقات المراحل الزمنية ---------- */
  C.stageDefault = (kind, label) => ({ label: label || '', kind: kind || 'load', load: '', rows: [{ t: '', g1: '', g2: '', g3: '', temp: '' }] });

  C.stageCardsHTML = (path, opt = {}) => {
    const st = C.get(C.state, path) || [];
    const loadLbl = { kN: 'الحمل التراكمي (kN)', stress: `الإجهاد التراكمي (${C.stressU().label})`, gauge: 'قراءة عداد الجاك' }[C.state.setup.loadMode];
    let h = '';
    st.forEach((s, i) => {
      h += `<div class="stage ${s.kind}"><div class="stage-h"><b>مرحلة ${i + 1}</b>
        <label>الاسم <input data-arr="${path}" data-i="${i}" data-k="label" type="text" value="${C.esc(s.label)}"></label>
        <label>النوع <select data-arr="${path}" data-i="${i}" data-k="kind"><option value="load"${s.kind === 'load' ? ' selected' : ''}>تحميل</option><option value="unload"${s.kind === 'unload' ? ' selected' : ''}>تفريغ</option></select></label>
        <label>${loadLbl} <input data-arr="${path}" data-i="${i}" data-k="load" type="number" step="any" value="${C.esc(s.load)}"></label>
        <span class="stage-res" data-calc="${path}:${i}:_sum"></span>
        <button class="mini danger" data-del="${path}" data-i="${i}">حذف المرحلة</button></div>`;
      h += C.table(`${path}.${i}.rows`, [
        { k: 't', label: 'الزمن من بداية المرحلة (دقيقة)' }, { k: 'g1', label: 'مقياس 1' }, { k: 'g2', label: 'مقياس 2' }, { k: 'g3', label: 'مقياس 3' },
        { k: 'mean', label: 'المتوسط', calc: true }, { k: 'set', label: 'الهبوط (مم)', calc: true }, { k: 'temp', label: 'الحرارة °C' }
      ]);
      h += `<div class="row-actions"><button class="mini" data-addrow="${path}.${i}.rows">+ قراءة</button></div></div>`;
    });
    h += `<div class="row-actions"><button class="btn" data-addstage="${path}" data-kind="load">+ مرحلة تحميل</button> <button class="btn ghost" data-addstage="${path}" data-kind="unload">+ مرحلة تفريغ</button></div>`;
    return h;
  };

  /* حساب المراحل: يعيد قائمة نقاط ويملأ C.calc */
  C.stagePoints = (path) => {
    const st = C.get(C.state, path) || [], out = [], f = C.dialFactor(), lev = C.leverOf();
    st.forEach((s, i) => {
      const rows = s.rows || [], pts = [];
      rows.forEach((r, ri) => {
        const gs = [C.num(r.g1), C.num(r.g2), C.num(r.g3)].filter(isFinite);
        const m = gs.length ? C.mean(gs) : NaN;
        const set = isFinite(m) ? m * f * lev : NaN;
        C.calc[`${path}.${i}.rows:${ri}:mean`] = isFinite(m) ? C.fmt(m, 3) : '-';
        C.calc[`${path}.${i}.rows:${ri}:set`] = isFinite(set) ? C.fmt(set, 3) : '-';
        pts.push({ t: C.num(r.t), s: set });
      });
      const valid = pts.filter((p) => isFinite(p.s));
      const last = valid[valid.length - 1];
      const ld = C.loadOf(s.load);
      let rate = NaN, hold = NaN;
      if (valid.length >= 2) {
        const tl = valid.filter((p) => isFinite(p.t)); hold = tl.length >= 2 ? tl[tl.length - 1].t - tl[0].t : NaN;
        if (tl.length >= 2) { const tEnd = tl[tl.length - 1].t; const ref = tl.filter((p) => p.t <= tEnd - 3).pop(); if (ref) rate = (tl[tl.length - 1].s - ref.s) / (tEnd - ref.t); }
      }
      const o = { i, label: s.label || `مرحلة ${i + 1}`, kind: s.kind, F: ld.F, q: ld.q, s: last ? last.s : NaN, n: valid.length, hold, rate };
      out.push(o);
      C.calc[`${path}:${i}:_sum`] = isFinite(o.q) ? `الإجهاد ${C.fmt(o.q, 1)} kPa | هبوط ${C.fmt(o.s, 3)} مم | قراءات ${o.n}` : '';
    });
    return out;
  };

  /* هيكل التقرير */
  C.reportHead = (title, subtitle) => {
    const L = C.state.logo ? `<img src="${C.state.logo}" class="rp-logo">` : '';
    return `<div class="rp-head"><div class="rp-logo-box">${L}</div><div class="rp-title"><h1>${title}</h1><h2>${subtitle}</h2></div><div class="rp-logo-box"></div></div>`;
  };
  C.reportProject = () => {
    const p = C.state.project;
    const r = (a, b, c, d) => `<tr><th>${a[0]}<small>${a[1]}</small></th><td>${C.esc(b)}</td><th>${c[0]}<small>${c[1]}</small></th><td>${C.esc(d)}</td></tr>`;
    return `<table class="rp-t proj"><tbody>
      ${r(['المشروع', 'Project'], p.name, ['رقم الطلب', 'Order No.'], p.order)}
      ${r(['العميل', 'Client'], p.client, ['رقم الاختبار', 'Test No.'], p.testNo)}
      ${r(['الموقع', 'Location'], p.location, ['عمق الاختبار (م)', 'Test depth (m)'], p.depth)}
      ${r(['تاريخ الاختبار', 'Test date'], p.testDate, ['تاريخ التقرير', 'Report date'], p.reportDate)}
      ${r(['نوع التربة', 'Soil type'], p.soil, ['مادة التسوية', 'Bedding'], p.bedding)}
      ${r(['الطقس / الحرارة', 'Weather / temp.'], [p.weather, p.temp].filter(Boolean).join(' / '), ['الفني المنفذ', 'Tester'], p.tester)}
      ${C.extraReportRows().map((pr) => `<tr><th>${C.esc(pr[0].k)}</th><td>${C.esc(pr[0].v)}</td>${pr[1] ? `<th>${C.esc(pr[1].k)}</th><td>${C.esc(pr[1].v)}</td>` : '<th></th><td></td>'}</tr>`).join('')}
    </tbody></table>`;
  };
  C.reportSig = () => {
    const g = C.state.sig;
    return `<div class="rp-sig">${[1, 2, 3].map((n) => `<div><div class="sigline"></div><div class="signame">${C.esc(g['n' + n])}</div><div class="siglbl" contenteditable="true" data-sig="l${n}">${C.esc(g['l' + n])}</div></div>`).join('')}</div>`;
  };
  C.reportFoot = (srcs) => `<div class="rp-foot">${srcs}</div>`;

  /* رسم منحنى الحمل-الهبوط المشترك */
  C.curveCfg = (series, xLabel, yLabel, extra) => ({
    type: 'scatter',
    data: { datasets: series },
    options: Object.assign({
      plugins: { legend: { display: true, labels: { font: { family: 'Cairo' } } } },
      scales: { x: { type: 'linear', position: 'top', title: { display: true, text: xLabel }, min: 0 }, y: { reverse: true, title: { display: true, text: yLabel }, min: 0 } }
    }, extra || {})
  });
  C.col = () => ({ color: ['#3a5a8c', '#c0392b', '#1e8449', '#7d3c98'], classic: ['#000', '#444', '#888', '#222'], modern: ['#0d6e6e', '#d35400', '#2c3e50', '#8e44ad'], formal: ['#1b2a41', '#7b241c', '#4d5656', '#145a32'] }[C.state.style || 'color']);
})();
(function () {
  const C = window.C;
  C.rpTable = (heads, rows, cls) => `<table class="rp-t ${cls || ''}"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  C.rpKV = (rows) => `<table class="rp-t kv"><tbody>${rows.map((r) => `<tr><th>${r[0]}</th><td>${r[1]}</td>${r[2] ? `<th>${r[2]}</th><td>${r[3]}</td>` : '<td colspan="2"></td>'}</tr>`).join('')}</tbody></table>`;
  C.rpSec = (ar, en) => `<div class="rp-sec">${ar}<small>${en}</small></div>`;
  C.rpChecks = (list) => `<table class="rp-t chk"><tbody>${list.map((c) => `<tr class="${c.status}"><td class="st">${{ ok: 'مطابق', bad: 'غير مطابق', na: 'لم يُدخل', info: 'ملاحظة' }[c.status]}</td><td>${c.text}</td><td class="sr">${C.esc(c.src)}</td></tr>`).join('')}</tbody></table>`;
  C.rpChart = (id, h) => `<div class="rp-chart" style="height:${h || 230}px"><canvas id="${id}"></canvas></div>`;
  C.notesBox = () => (C.state.project.notes ? `<div class="rp-notes"><b>ملاحظات / Notes:</b> ${C.esc(C.state.project.notes)}</div>` : '');
  /* جدول نقاط عام: path, عناوين أعمدة الإدخال */
  C.pointsTable = (path, loadLabel, dialLabel) => C.table(path, [
    { k: 'ld', label: loadLabel }, { k: 'dial', label: dialLabel }, { k: 'q', label: 'الإجهاد (kPa)', calc: true }, { k: 's', label: 'الهبوط s (مم)', calc: true }
  ], { rowNo: (i) => i });
  C.pointsCalc = (path) => {
    const a = C.get(C.state, path) || [], f = C.dialFactor(), lev = C.dinLever ? C.dinLever() : C.leverOf(), out = [];
    a.forEach((r, i) => {
      const l = C.loadOf(r.ld), d = C.num(r.dial), s = isFinite(d) ? d * f * lev : NaN;
      C.calc[`${path}:${i}:q`] = isFinite(l.q) ? C.fmt(l.q, 2) : '-';
      C.calc[`${path}:${i}:s`] = isFinite(s) ? C.fmt(s, 3) : '-';
      out.push({ i, F: l.F, q: l.q, s });
    });
    return out;
  };
})();
(function () {
  const C = window.C;
  /* من نقاط المراحل: منحنى التحميل والتفريغ (إجهاد kPa، هبوط مم) */
  C.curves = (sp) => ({
    load: sp.filter((p) => p.kind !== 'unload' && isFinite(p.q) && isFinite(p.s)).map((p) => ({ x: p.q, y: p.s, F: p.F, i: p.i })),
    unload: sp.filter((p) => p.kind === 'unload' && isFinite(p.q) && isFinite(p.s)).map((p) => ({ x: p.q, y: p.s, F: p.F, i: p.i }))
  });
  /* حمل (kN) عند هبوط معين من نقاط التحميل (استيفاء) */
  C.forceAtSettle = (load, sTarget) => { const pts = load.map((p) => ({ x: p.y, y: p.F })).sort((a, b) => a.x - b.x); if (!pts.length) return NaN; if (sTarget > pts[pts.length - 1].x + 1e-12 || sTarget < pts[0].x - 1e-12) return NaN; return C.interpX(pts, sTarget); };
  C.stressAtSettle = (load, sTarget) => { const pts = load.map((p) => ({ x: p.y, y: p.x })).sort((a, b) => a.x - b.x); if (!pts.length) return NaN; if (sTarget > pts[pts.length - 1].x + 1e-12 || sTarget < pts[0].x - 1e-12) return NaN; return C.interpX(pts, sTarget); };
  /* معامل رد فعل يحدده المستخدم (غير منصوص عليه في الكود) : k = q / s (MN/m³ = kPa/mm) */
  C.userK = (load, sRef) => { const s = C.num(sRef); if (!isFinite(s) || s <= 0) return NaN; const q = C.stressAtSettle(load, s); return isFinite(q) ? q / s : NaN; };
  C.userKHTML = (path, code) => `<section class="card"><h3>معامل رد فعل التربة k (اختياري، من اختيار المستخدم) <small>User-defined</small></h3><div class="grid3">
    ${C.field('الهبوط المرجعي لحساب k', path, { unit: 'مم', ph: 'يحدده المستخدم' })}</div>
    <p class="warn">${code} لا تحتوي معادلة أو قيمة لمعامل رد الفعل k. لو اخترت هبوطا مرجعيا يُحسب k = q / s فقط (الإجهاد عند هذا الهبوط ÷ الهبوط) وهو تعريف المستخدم وليس من الكود.</p></section>`;
  C.listCheck = (cond, okTxt, badTxt, src) => cond === null || cond === undefined ? C.check('na', badTxt, src) : cond ? C.check('ok', okTxt, src) : C.check('bad', badTxt, src);
})();

(function () {
  const C = window.C;
  C.unitNote = (en) => {
    const s = C.state.setup, L = C.unitLog || []; if (!L.length || s.loadMode === 'kN') return '';
    const pick = L.length > 6 ? [0, 1, 2, Math.floor(L.length / 2), L.length - 2, L.length - 1].filter((v, i, a) => a.indexOf(v) === i).map((i) => L[i]) : L;
    const fmt = (v) => (Math.abs(v) >= 100 ? v.toFixed(1) : v.toFixed(3).replace(/0+$/, '').replace(/\.$/, ''));
    const rows = pick.map((x) => `${fmt(x.raw)} ${x.unit} &rarr; ${x.out.toFixed(2)} ${x.ou}`).join(' &nbsp;|&nbsp; ');
    const u = s.loadMode === 'stress' ? C.stressU().label : ({ MPa: 'MPa', Bar: 'bar', psi: 'psi', kgcm2: 'kg/cm²', kPa: 'kPa', tm2: 't/m²' }[s.gaugeUnit]);
    const conv = '1 bar = 100 kPa = 0.1 MPa; 1 kg/cm² = 98.0665 kPa; 1 t/m² = 9.80665 kPa';
    return en ? `<div class="rp-notes"><b>Input unit / Original reading: ${u}</b> (converted internally to ${s.loadMode === 'stress' ? 'kPa' : 'kN via calibration'}). Original &rarr; converted: ${rows}. Factors: ${conv}.</div>`
      : `<div class="rp-notes" dir="rtl"><b>وحدة الإدخال الأصلية: ${u}</b> (تُحوَّل داخليا إلى ${s.loadMode === 'stress' ? 'kPa' : 'kN حسب المعايرة'}). الأصلي &larr; المحوّل: <span dir="ltr">${rows}</span>. معاملات التحويل: <span dir="ltr">${conv}</span></div>`;
  };
})();

(function () {
  const C = window.C;
  /* عمود "الإدخال الأصلي" في جداول التقرير: القيمة كما أدخلها المستخدم بوحدته */
  C.origHead = () => { const s = C.state.setup; if (s.loadMode === 'stress') return `الإدخال الأصلي ${C.stressU().label}`; if (s.loadMode === 'gauge') return `قراءة العداد ${({ MPa: 'MPa', Bar: 'bar', psi: 'psi', kgcm2: 'kg/cm²', kPa: 'kPa', tm2: 't/m²' })[s.gaugeUnit]}`; return ''; };
  C.withOrig = (heads, rows, at, raws) => { if (!C.origHead()) return [heads, rows]; const h = heads.slice(); h.splice(at, 0, C.origHead()); return [h, rows.map((r, i) => { const x = r.slice(); x.splice(at, 0, raws[i] == null || raws[i] === '' ? '-' : C.esc(raws[i])); return x; })]; };
})();
