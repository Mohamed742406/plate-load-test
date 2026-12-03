/* std-astm.js - تبويب ASTM D1194 بنفس منطق المنصة القديمة (مدخلات + معادلات + جداول) وشكل تقرير المرجع.
   المعادلات منقولة كما هي من المنصة القديمة: ضغط العداد -> MPa -> طن (x معامل المكبس) -> إجهاد kg/cm2 = (طن x 1000) / مساحة اللوح سم2 ؛ الهبوط (مم) = متوسط 3 مقاييس x 0.001 ؛ K = الإجهاد / (الهبوط بالسم) عند آخر نقطة تحميل. */
(function () {
  const C = window.C;
  window.MOD = window.MOD || {};
  const M = (window.MOD.astm = { id: 'astm', short: 'ASTM D1194', name: 'ASTM D1194', country: 'أمريكي', methods: [['d1194', 'ASTM D1194']] });
  const MULT = [0.5, 1, 1.5, 2, 2.5, 3];
  const row = () => ({ t: '', p: '', g1: '', g2: '', g3: '', tp: '' });
  const stg = () => ({ lab: '', rows: [row(), row()] });
  M.init = () => ({ tab: '1', unit: 'MPa', design: '', factor: '', dia: '', doc: '', issue: '', rev: '', issueDate: '', lab1: '', lab2: '', footTxt: '',
    material: '', testLoc: '', ref: '', elev: '', hum: '', lng: '', lat: '', plW: '', jackCap: '', jackW: '', colLen: '', colW: '',
    ld: [0, 1, 2, 3, 4, 5].map(stg), ul: [0, 1, 2].map(stg), sum: [{ st: 'Loading', load: '', str: '', sett: '' }] });

  const toMPa = (v, u) => (u === 'MPa' ? v : u === 'Bar' ? v / 10 : u === 'psi' ? v / 145.038 : v / 10.197);
  const area = (d) => { const dia = C.num(d.dia); return isFinite(dia) && dia > 0 ? parseFloat((Math.PI * Math.pow(dia / 2, 2)).toFixed(2)) : NaN; };
  const calcRow = (r, d, A) => {
    const o = { load: NaN, loadTxt: '-', str: '-', avg: '-', sett: '-', settN: NaN };
    const g = C.num(r.p), fac = C.num(d.factor);
    if (isFinite(g) && isFinite(fac)) { const ton = toMPa(g, d.unit) * fac; o.load = ton; o.loadTxt = ton.toFixed(2); if (isFinite(A)) o.str = ((ton * 1000) / A).toFixed(2); }
    const gs = [r.g1, r.g2, r.g3].filter((x) => String(x).trim() !== '').map((x) => parseFloat(x));
    if (gs.length === 3 && gs.every(isFinite)) { const av = (gs[0] + gs[1] + gs[2]) / 3; o.avg = av.toFixed(3); o.sett = (av * 0.001).toFixed(3); o.settN = av * 0.001; }
    return o;
  };
  const stageCalc = (st, d, A) => (st.rows || []).map((r) => calcRow(r, d, A));
  const sumPts = (d) => {
    const ld = [], ul = [];
    (d.sum || []).forEach((r) => { const x = parseFloat(r.str), y = parseFloat(r.sett); if (!isNaN(x) && !isNaN(y)) (r.st === 'Unloading' ? ul : ld).push({ x, y }); });
    ld.sort((a, b) => a.x - b.x); ul.sort((a, b) => b.x - a.x);
    return { ld, ul };
  };
  const autoSum = (d) => {
    const A = area(d), out = [{ st: 'Loading', load: '0.00', str: '0.00', sett: '0.000' }];
    const add = (st, kind) => { const rs = stageCalc(st, d, A); const i = rs.length - 1; if (i >= 0 && st.rows[i].p !== '' && isFinite(rs[i].load)) out.push({ st: kind, load: rs[i].loadTxt, str: rs[i].str, sett: rs[i].sett === '-' ? '' : rs[i].sett }); };
    d.ld.forEach((s) => add(s, 'Loading')); d.ul.forEach((s) => add(s, 'Unloading'));
    return out;
  };

  /* ---------- شاشة الإدخال (نفس ترتيب المنصة القديمة) ---------- */
  const F = (label, path, o = {}) => C.field(label, path, Object.assign({ type: 'text' }, o));
  const stageTable = (path, i, kind) => {
    const d = C.state.d.astm, st = d[path][i], rows = `d.astm.${path}.${i}.rows`;
    const cols = [{ k: 't', label: 'الوقت', type: 'text' }, { k: 'p', label: 'الضغط', type: 'number', step: '0.001' }, { k: 'load', label: 'الحمل (طن)', calc: true }, { k: 'g1', label: 'G1', step: '0.001' }, { k: 'g2', label: 'G2', step: '0.001' }, { k: 'g3', label: 'G3', step: '0.001' },
      { k: 'avg', label: 'المتوسط', calc: true }, { k: 'sett', label: 'الهبوط (مم)', calc: true }, { k: 'str', label: 'الإجهاد (kg/cm²)', calc: true }, { k: 'tp', label: 'الحرارة (°C)', step: '0.1' }];
    return `<div class="ao-step ${kind}"><div class="ao-steplab"><span>مرحلة الإجهاد</span><input data-k="d.astm.${path}.${i}.lab" type="text" value="${C.esc(st.lab)}" placeholder="0.00 kg/cm²"></div>
      <div class="ao-btns"><button class="mini" data-addrow="${rows}">+ إضافة صف</button></div>
      ${C.table(rows, cols)}</div>`;
  };
  const sumTable = () => {
    const d = C.state.d.astm;
    const cols = [{ k: 'st', label: 'المرحلة' }, { k: 'load', label: 'الحمل (طن)', type: 'number', step: '0.01' }, { k: 'str', label: 'الإجهاد (kg/cm²)', calc: true }, { k: 'sett', label: 'الهبوط (مم)', type: 'number', step: '0.001' }];
    let h = `<div class="tbl-wrap"><table class="grid" data-path="d.astm.sum"><thead><tr>${cols.map((c) => `<th>${c.label}</th>`).join('')}<th class="x"></th></tr></thead><tbody>`;
    d.sum.forEach((r, i) => {
      h += `<tr><td><select data-arr="d.astm.sum" data-i="${i}" data-k="st"><option value="Loading"${r.st === 'Loading' ? ' selected' : ''}>تحميل</option><option value="Unloading"${r.st === 'Unloading' ? ' selected' : ''}>تفريغ</option></select></td>
        <td><input data-arr="d.astm.sum" data-i="${i}" data-k="load" type="number" step="0.01" value="${C.esc(r.load)}"></td>
        <td class="calc" data-calc="d.astm.sum:${i}:str">-</td>
        <td><input data-arr="d.astm.sum" data-i="${i}" data-k="sett" type="number" step="0.001" value="${C.esc(r.sett)}"></td>
        <td class="x"><button class="mini danger" data-del="d.astm.sum" data-i="${i}">✕</button></td></tr>`;
    });
    return h + '</tbody></table></div>';
  };
  M.view = () => {
    reg();
    const d = C.state.d.astm, tab = d.tab || '1', tb = (n, ar) => `<button class="ao-tab${tab === n ? ' on' : ''}" data-act="astmTab${n}"><i>${n}</i> ${ar}</button>`;
    let h = `<section class="card ao"><div class="ao-head"><b>تقرير اختبار تحميل اللوح</b><span>وفقاً للمواصفة ASTM D1194</span></div>
    <div class="ao-bar">قياس مكان الاختبار وبيانات التقرير</div>
    <div class="grid3">
      ${F('اسم المشروع', 'project.name')}${F('رقم الطلب', 'project.order')}${F('العميل', 'project.client')}${F('تاريخ الاختبار', 'project.testDate', { type: 'date' })}${F('الموقع', 'project.location')}${F('تاريخ التقرير', 'project.reportDate', { type: 'date' })}
      ${F('المادة', 'd.astm.material')}${F('موقع الاختبار', 'd.astm.testLoc')}${F('فحص بواسطة', 'project.tester')}${F('المرجع', 'd.astm.ref')}${F('رقم الاختبار', 'project.testNo')}${F('منسوب الاختبار', 'd.astm.elev')}
      ${F('درجة الحرارة (°C)', 'project.temp')}${F('الرطوبة (%)', 'd.astm.hum')}${F('خط الطول', 'd.astm.lng')}${F('دائرة العرض', 'd.astm.lat')}
    </div>${C.panelExtra()}</section>
    <section class="card ao"><div class="ao-bar">ترويسة التقرير (اختيارية، تظهر في كل صفحة)</div><div class="grid3">
      ${F('رقم الوثيقة (Doc.)', 'd.astm.doc')}${F('الإصدار (Issue)', 'd.astm.issue')}${F('المراجعة (Rev.)', 'd.astm.rev')}${F('تاريخ الإصدار', 'd.astm.issueDate')}
      ${F('اسم الجهة بأعلى الصفحة', 'd.astm.lab1')}${F('سطر فرعي بأعلى الصفحة', 'd.astm.lab2')}${F('نص أسفل الصفحة', 'd.astm.footTxt')}
    </div><p class="srcline"><span>الشعار يُرفع بزر "شعار" بالأعلى. لا توجد قيم جاهزة: كل شيء من إدخالك.</span></p></section>
    <section class="card ao"><div class="ao-bar">اللوح والمكبس وعمود التحميل</div><div class="grid3">
      ${F('قطر اللوح (سم)', 'd.astm.dia', { type: 'number', step: '0.01' })}
      <div class="fld"><span class="lbl">مساحة اللوح (سم²)</span><span class="inp calc"><b data-out="plateArea">-</b></span></div>
      ${F('وزن اللوح (كجم)', 'd.astm.plW', { type: 'number' })}${F('سعة المكبس (طن)', 'd.astm.jackCap', { type: 'number' })}${F('وزن المكبس (كجم)', 'd.astm.jackW', { type: 'number' })}
      ${F('طول عمود التحميل (م)', 'd.astm.colLen', { type: 'number' })}${F('عرض عمود التحميل (م)', 'd.astm.colW', { type: 'number' })}
      ${F('معامل التحويل (طن لكل MPa)', 'd.astm.factor', { type: 'number', step: 'any', ph: 'مثلا 16.428' })}
    </div><p class="srcline"><span>يتم ضرب الضغط بالميجاباسكال في معامل التحويل للحصول على الحمل بالطن.</span></p></section>
    <section class="card ao"><div class="ao-bar">وحدة قياس العداد وحمل التصميم</div><div class="grid3">
      ${C.field('وحدة قياس العداد', 'd.astm.unit', { options: [['MPa', 'MPa (ميجاباسكال)'], ['Bar', 'Bar (بار)'], ['psi', 'psi (رطل/بوصة²)'], ['kgcm2', 'kg/cm² (كجم/سم²)']] })}
      ${C.field('قدرة تحمل التربة (حمل التصميم)', 'd.astm.design', { type: 'number', unit: 'kg/cm²', ph: 'مثلا 1.5' })}
    </div><p class="srcline"><span>سيتم تحويل قراءة العداد أوتوماتيكيا وتحديث عناوين مراحل التحميل الستة بالأسفل.</span></p></section>
    <div class="ao-actions"><button class="btn" data-act="astmAll">حساب جميع النتائج</button></div>
    <div class="ao-tabs">${tb('1', 'القسم أ - مرحلة التحميل')}${tb('2', 'القسم ب - مرحلة رفع الحمل')}${tb('3', 'القسم ج - النتائج والمنحنيات')}</div>`;
    if (tab === '1') h += `<section class="card ao"><div class="ao-bar">أ- مرحلة التحميل</div>${d.ld.map((s, i) => stageTable('ld', i, 'ld')).join('')}</section>`;
    else if (tab === '2') h += `<section class="card ao"><div class="ao-bar">ب- مرحلة رفع الحمل</div>${d.ul.map((s, i) => stageTable('ul', i, 'ul')).join('')}</section>`;
    else h += `<section class="card ao"><div class="ao-bar">ملخص نتائج الاختبار</div><div class="ao-btns"><button class="mini" data-act="astmAddSum">+ صف</button> <button class="mini" data-act="astmAuto">تعبئة تلقائية ورسم</button></div>${sumTable()}</section>`;
    const nav = { '1': ['', '2', 'الخطوة التالية: القسم ب - مرحلة رفع الحمل (التفريغ)'], '2': ['1', '3', 'الخطوة التالية: القسم ج - النتائج والمنحنيات'], '3': ['2', '', ''] }[tab], pv = { '2': 'السابق: القسم أ - مرحلة التحميل', '3': 'السابق: القسم ب - مرحلة رفع الحمل' }[tab];
    h += `<div class="ao-nav">${pv ? `<button class="btn" data-act="astmTab${nav[0]}">${pv}</button>` : '<span></span>'}${nav[2] ? `<button class="btn primary" data-act="astmTab${nav[1]}">${nav[2]}</button>` : '<span></span>'}</div>`;
    return h + '<p class="srcline" style="text-align:center"><span>إعداد وتطوير: م/ محمد أحمد القصبي</span></p>';
  };

  M.compute = () => {
    const d = C.state.d.astm, A = area(d), res = { m: 'd1194', checks: [], A };
    C.calc['out:plateArea'] = isFinite(A) ? A.toFixed(2) : '-';
    C.calc['out:unit'] = d.unit;
    const doStage = (path, st, i) => stageCalc(st, d, A).forEach((o, ri) => { const k = `d.astm.${path}.${i}.rows:${ri}:`; C.calc[k + 'load'] = o.loadTxt; C.calc[k + 'avg'] = o.avg; C.calc[k + 'sett'] = o.sett; C.calc[k + 'str'] = o.str; });
    d.ld.forEach((s, i) => doStage('ld', s, i)); d.ul.forEach((s, i) => doStage('ul', s, i));
    res.ld = d.ld.map((s) => stageCalc(s, d, A)); res.ul = d.ul.map((s) => stageCalc(s, d, A));
    d.sum.forEach((r, i) => { C.calc[`d.astm.sum:${i}:str`] = r.str === '' || r.str == null ? '-' : r.str; });
    res.pts = sumPts(d); res.all = res.pts.ld.concat(res.pts.ul);
    res.k = NaN; if (res.pts.ld.length) { const last = res.pts.ld[res.pts.ld.length - 1]; if (last.y > 0) res.k = last.x / (last.y / 10); }
    M._res = res; return res;
  };

  M.resultsHTML = (res) => `<section class="card res"><h3>ملخص نتائج الاختبار <small>Summary of test results</small></h3>
    ${C.rpTable(['المرحلة', 'الحمل (طن)', 'الإجهاد (kg/cm²)', 'الهبوط (مم)'], C.state.d.astm.sum.map((r) => [r.st === 'Unloading' ? 'تفريغ' : 'تحميل', r.load === '' ? '-' : r.load, r.str === '' ? '-' : r.str, r.sett === '' ? '-' : r.sett]))}
    <div class="chart-box" style="height:420px"><canvas id="mainChart"></canvas></div>
    <div class="ao-k"><b>معامل رد فعل التربة (K-Value)</b><div class="kv">K = <span>${isFinite(res.k) ? res.k.toFixed(2) : '0.00'}</span> kg/cm³</div>
    <p class="srcline"><span>يحسب عند أقصى نقطة تحميل: الإجهاد ÷ الهبوط بالسم. معادلة المنصة القديمة، وليست من نص الكود.</span></p></div></section>`;

  /* ---------- الرسم: نفس رسم المنصة القديمة ---------- */
  const labelPlugin = (nLoad) => ({ id: 'astmLabels', afterDatasetsDraw(ch) {
    const ctx = ch.ctx, meta = ch.getDatasetMeta(0), data = ch.data.datasets[0].data; ctx.save(); ctx.font = 'bold 11px Arial'; ctx.fillStyle = '#000'; ctx.textBaseline = 'middle';
    meta.data.forEach((pt, i) => { if (i === 0) return; const isL = i < nLoad, last = isL && i === nLoad - 1, txt = data[i].y.toFixed(3);
      if (last) { ctx.textAlign = 'center'; ctx.fillText(txt, pt.x, pt.y - 12); } else if (isL || data[i].x === 0) { ctx.textAlign = 'left'; ctx.fillText(txt, pt.x + 8, data[i].x === 0 && !isL ? pt.y - 11 : pt.y); } else { ctx.textAlign = 'right'; ctx.fillText(txt, pt.x - 8, pt.y); } });
    ctx.restore(); } });
  M.chart = (res, id) => {
    const ld = res.pts.ld, ul = res.pts.ul, all = ld.concat(ul);
    /* محاور تتكيف مع البيانات الفعلية: أقصى قيمة + هامش، وخطوة مناسبة (1/2/2.5/5 x 10^n) */
    const nice = (v) => { if (!(v > 0)) return { min: 0, max: 1, step: 0.1 }; const raw = v / 7, p10 = Math.pow(10, Math.floor(Math.log10(raw))); const f = raw / p10; const m = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10; const step = m * p10; return { min: 0, max: Math.ceil(v / step - 1e-9) * step + step, step }; };
    const ax = nice(all.length ? Math.max(...all.map((p) => p.x)) : 0), ay = nice(all.length ? Math.max(...all.map((p) => p.y)) : 0);
    const mx = +ax.max.toFixed(6), my = +ay.max.toFixed(6), nx = +ax.min.toFixed(6), ny = +ay.min.toFixed(6);
    const black = { color: '#000', lineWidth: 0.5 };
    return C.chart(id, { type: 'line', plugins: [labelPlugin(ld.length)], data: { datasets: [{ label: 'Stress-Settlement Curve', data: all, borderColor: '#1F4E79', backgroundColor: '#C00000', pointBackgroundColor: '#C00000', pointBorderColor: '#C00000', pointStyle: 'rectRot', pointRadius: 4, borderWidth: 2, tension: 0, fill: false,
      segment: { borderDash: (c) => (c.p0DataIndex >= ld.length ? [5, 5] : undefined) } }] },
      options: { animation: false, responsive: true, maintainAspectRatio: false, locale: 'en-US', layout: { padding: { top: 6, right: 40, left: 6, bottom: 6 } }, plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: { x: { type: 'linear', position: 'top', title: { display: true, text: 'Stress (kg/cm²)', font: { weight: 'bold', size: 11 }, color: '#000' }, min: nx, max: mx, grid: black, ticks: { color: '#000', font: { weight: 'bold', size: 10 }, stepSize: ax.step } },
          y: { reverse: true, title: { display: true, text: 'Settlement (mm)', font: { weight: 'bold', size: 11 }, color: '#000' }, min: ny, max: my, grid: black, ticks: { color: '#000', font: { weight: 'bold', size: 10 }, stepSize: ay.step } } } } });
  };

  /* ---------- التقرير: صفحات A4 بشكل المرجع ---------- */
  const H = { row: 5, stageHead: 10, lab: 8, gap: 4, doc: 50, title: 24, plate: 22, bar: 10, bear: 12, sumRow: 4.4, sumHead: 10, chart: 44, sig: 20, usable: 252 };
  const dmy = (s) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : (s || ''); };
  const dot = (v) => (v === '' || v == null ? '' : C.esc(v));
  const docTable = () => {
    const d = C.state.d.astm, p = C.state.project, x = (v) => (String(v || '').trim() === '' ? 'Not Provided' : C.esc(v));
    const L = (a, b, c, e) => `<tr><th class="l">${a}</th><td colspan="1">${b}</td><th class="l">${c}</th><td>${e}</td></tr>`;
    return `<table class="ap-t doc"><tr class="top"><th>${d.doc ? 'Doc. ' + C.esc(d.doc) : 'Doc.'}</th><th>${d.issue ? 'Issue ' + C.esc(d.issue) : 'Issue'}</th><th>${d.rev ? 'Rev. ' + C.esc(d.rev) : 'Rev.'}</th><th>${d.issueDate ? 'ISSUE DATE ' + C.esc(d.issueDate) : 'ISSUE DATE'}</th></tr>
    ${L('Project', dot(p.name), 'Test Date', dmy(p.testDate))}${L('Client', dot(p.client), 'Report Date', dmy(p.reportDate))}${L('Location', dot(p.location), 'Order No.', dot(p.order))}
    ${L('Material', dot(d.material), 'Test Elev.', x(d.elev))}${L('Test Location', dot(d.testLoc), 'Temp.', p.temp ? C.esc(p.temp) + ' ºC' : '')}${L('Tested by', dot(p.tester), 'Humidity', d.hum ? C.esc(d.hum) + ' %' : '')}
    ${L('Ref.', dot(d.ref), 'Coordinates Long.', x(d.lng))}${L('Test No.', dot(p.testNo), 'Coordinates Lat.', x(d.lat))}${C.extraReportRows().map((pr) => L(C.esc(pr[0].k), dot(pr[0].v), pr[1] ? C.esc(pr[1].k) : '', pr[1] ? dot(pr[1].v) : '')).join('')}</table>`;
  };
  const plateTable = () => { const d = C.state.d.astm; return `<table class="ap-t plate"><tr><th class="g" colspan="3">Plate</th><th class="g" colspan="3">Jack</th><th class="g" colspan="3">Load Column</th></tr>
    <tr><th class="l">Diameter</th><td>${dot(d.dia)}</td><td>(cm)</td><th class="l">Capacity</th><td>${dot(d.jackCap)}</td><td>(Ton)</td><th class="l">Length</th><td>${dot(d.colLen)}</td><td>(m)</td></tr>
    <tr><th class="l">Weight</th><td>${dot(d.plW)}</td><td>(kg)</td><th class="l">Weight</th><td>${dot(d.jackW)}</td><td>(kg)</td><th class="l">Width</th><td>${dot(d.colW)}</td><td>(m)</td></tr></table>`; };
  const stageBlock = (st, calc, w) => {
    const rowsA = (st.rows || []).map((r, i) => { const o = calc[i]; return `<tr><td>${dot(r.t)}</td><td>${o.loadTxt === '-' ? '' : o.loadTxt}</td><td>${dot(r.g1)}</td><td>${dot(r.g2)}</td><td>${dot(r.g3)}</td><td>${o.avg === '-' ? '' : (+o.avg).toFixed(1)}</td><td>${o.sett === '-' ? '' : o.sett}</td><td>${dot(r.tp)}</td></tr>`; });
    const mk = (a, b, cont) => `<div class="ap-lab"><span>Stress:</span><b>${dot(st.lab)}${cont ? ' (cont.)' : ''}</b></div><table class="ap-t data"><thead><tr><th rowspan="2" class="tm">Time</th><th rowspan="2">Load<br>(ton)</th><th colspan="4">Dial Gauge (0.001 mm)</th><th rowspan="2">Settlement<br>(mm)</th><th rowspan="2">Temp.<br>(ºc)</th></tr><tr><th>Gauge 1</th><th>Gauge 2</th><th>Gauge 3</th><th>Average</th></tr></thead><tbody>${rowsA.slice(a, b).join('')}</tbody></table>`;
    const ov = H.lab + H.gap + H.stageHead + H.gap;
    return { h: ov + rowsA.length * H.row, html: mk(0, rowsA.length, false), split: { n: rowsA.length, ov, mk } };
  };
  M.reportHTML = (res) => {
    const d = C.state.d.astm, demo = C.state.demo;
    const blocks = [];
    blocks.push({ h: H.bar, html: '<div class="ap-bar">A- Loading Stage</div>', keep: true });
    blocks.push({ h: H.bear, html: `<div class="ap-bear"><span>Bearing Capacity</span><b>${dot(d.design)}</b><span>kg/cm²</span></div>` });
    d.ld.forEach((s, i) => blocks.push(stageBlock(s, res.ld[i])));
    blocks.push({ h: H.bar, html: '<div class="ap-bar">B- Unloading Stage</div>', keep: true });
    d.ul.forEach((s, i) => blocks.push(stageBlock(s, res.ul[i])));
    blocks.push({ h: H.bar, html: '<div class="ap-bar">C- Curves</div>', keep: true });
    const sum = d.sum.filter((r) => r.str !== '' && r.sett !== '');
    const f2 = (v) => (isFinite(parseFloat(v)) ? parseFloat(v).toFixed(2) : '');
    const sumRows = sum.map((r) => `<tr><td>${f2(r.str)}</td><td>${f2(r.load)}</td><td>${f2(r.sett)}</td></tr>`);
    const sumMk = (a, b, cont) => `<table class="ap-t sum"><thead><tr><th colspan="3">SUMMARY OF TEST RESULTS${cont ? ' (cont.)' : ''}</th></tr><tr><th>Stress (kg/cm²)</th><th>Load (ton)</th><th>Settlement (mm)</th></tr></thead><tbody>${sumRows.slice(a, b).join('')}</tbody></table>`;
    const sov = H.sumHead + H.gap;
    blocks.push({ h: sov + sum.length * H.sumRow, html: sumMk(0, sum.length, false), split: { n: sum.length, ov: sov, rh: H.sumRow, mk: sumMk } });
    blocks.push({ h: H.chart + 6 + H.sig, last: true, html: `<div class="ap-chart"><canvas id="rpChart"></canvas></div><div class="ap-end">- End of Report -</div>${C.reportSig()}` });
    /* توزيع الكتل على الصفحات */
    const pages = [[]]; const XH = C.extraReportRows().length * 5; let used = H.doc + XH + H.title + H.plate + H.gap * 2;
    blocks.forEach((b0, i) => { let b = b0; let first = true;
      for (;;) {
        const nxt = blocks[i + 1]; const nh = nxt ? (nxt.split ? Math.min(nxt.h, nxt.split.ov + 3 * (nxt.split.rh || H.row)) : Math.min(nxt.h, 30)) : 0;
        const need = b.h + (b.keep && nxt && first ? nh : 0);
        if (used + need <= H.usable || !pages[pages.length - 1].length && !b.split) { pages[pages.length - 1].push(b); used += b.h; break; }
        if (b.split) { const rh = b.split.rh || H.row; const cap = Math.floor((H.usable - used - b.split.ov) / rh); const left = b.split.n - (b.from || 0);
          if (cap >= Math.min(3, left) && pages[pages.length - 1].length >= 0 && cap < left) { const a = b.from || 0, e = a + cap; pages[pages.length - 1].push({ h: b.split.ov + cap * rh, html: b.split.mk(a, e, !!a) }); b = { h: b.split.ov + (left - cap) * rh, html: '', split: b.split, from: e, mkRest: true }; b.html = b.split.mk(e, b.split.n, true); pages.push([]); used = H.doc + XH + H.gap; first = false; continue; } }
        if (pages[pages.length - 1].length) { pages.push([]); used = H.doc + XH + H.gap; first = true; continue; }
        pages[pages.length - 1].push(b); used += b.h; break;
      } });
    const N = pages.length;
    const demoBan = demo ? '<div class="ap-demo">DEMO DATA - NOT REAL MEASUREMENTS</div>' : '';
    return `<div class="ap-wrap">${pages.map((pg, pi) => `<div class="ap">
      <div class="ap-lh"><div class="n"><b>${dot(d.lab1)}</b><small>${dot(d.lab2)}</small></div><div class="lg">${C.state.logo ? `<img src="${C.state.logo}">` : ''}</div><div class="n2"></div></div>${demoBan}
      <div class="ap-body">${pi === 0 ? '<div class="ap-title"><b>PLATE LOAD TEST DATA</b><u>ASTM D1194</u></div>' : ''}${docTable()}${pi === 0 ? plateTable() : ''}${pg.map((b) => b.html).join('')}</div>
      <div class="ap-ft"><span class="pn">${String(pi + 1).padStart(3, '0')} / ${String(N).padStart(3, '0')}</span><span class="tx">${dot(d.footTxt)}</span></div></div>`).join('')}</div>`;
  };

  /* ---------- أفعال ---------- */
  const rerender = () => { document.querySelector('#inputs').innerHTML = M.view(); C.refresh(); };
  const reg = () => {
  [1, 2, 3].forEach((n) => (C.actions['astmTab' + n] = () => { C.state.d.astm.tab = String(n); rerender(); window.scrollTo({ top: 0 }); }));
  C.actions.astmAddSum = () => { C.state.d.astm.sum.push({ st: 'Loading', load: '', str: '', sett: '' }); rerender(); };
  C.actions.astmAuto = () => { C.state.d.astm.sum = autoSum(C.state.d.astm); rerender(); };
  C.actions.astmAll = () => { C.state.d.astm.sum = autoSum(C.state.d.astm); rerender(); alert('تم الحساب والتحديث'); };
  };
  /* تحديث عناوين المراحل من حمل التصميم، وإجهاد صفوف الملخص عند تعديل الحمل */
  document.addEventListener('input', (e) => {
    const t = e.target; if (!t.dataset || !C.state || !C.state.d) return; const d = C.state.d.astm;
    if (t.dataset.k === 'd.astm.design') {
      const v = parseFloat(t.value); if (isNaN(v) || v <= 0) return;
      const lab = (a, n, x) => { a[n].lab = `${(v * x).toFixed(2)} kg/cm²`; const el = document.querySelector(`[data-k="d.astm.${a === d.ld ? 'ld' : 'ul'}.${n}.lab"]`); if (el) el.value = a[n].lab; };
      MULT.forEach((x, n) => lab(d.ld, n, x)); lab(d.ul, 0, 2); lab(d.ul, 1, 1); lab(d.ul, 2, 0);
    }
    if (t.dataset.arr === 'd.astm.sum' && t.dataset.k === 'load') { const A = area(d), l = parseFloat(t.value); d.sum[+t.dataset.i].str = !isNaN(l) && isFinite(A) ? ((l * 1000) / A).toFixed(2) : ''; }
  });

  /* ---------- مثال تجريبي: أرقام الاختبار فقط من المرجع، وبيانات المشروع عامة ---------- */
  M.demo = () => {
    const d = C.state.d.astm, p = C.state.project;
    Object.assign(p, { name: 'مشروع تجريبي', client: 'عميل تجريبي', location: 'موقع تجريبي', order: 'DEMO-001', testDate: '2025-01-01', reportDate: '2025-01-02', tester: 'فني تجريبي', testNo: '1', temp: '30.0' });
    Object.assign(d, { unit: 'MPa', design: '1.3', factor: '16.428', dia: '45.72', plW: '36.68', jackCap: '50', jackW: '25', doc: '', issue: '', rev: '', issueDate: '', material: 'Sub Base', testLoc: 'موقع اختبار تجريبي', ref: 'DEMO', hum: '32.0', elev: '', lng: '', lat: '', colLen: '', colW: '',
      lab1: '', lab2: '', footTxt: '', tab: '1' });
    const T = (h, m, n) => Array.from({ length: n }, (_, i) => { const tot = h * 60 + m + i * 3; const H = Math.floor(tot / 60) % 24, mm = tot % 60, ap = H >= 12 ? 'PM' : 'AM'; return `${H % 12 || 12}:${String(mm).padStart(2, '0')}:00 ${ap}`; });
    /* الضغط بالميجاباسكال مشتق عكسيا من الحمل المطبوع في المرجع (المرجع لا يعرض عمود الضغط) */
    const mk = (lab, start, pMPa, g) => ({ lab, rows: T(start[0], start[1], 6).map((t, i) => ({ t, p: pMPa, g1: g[0][i], g2: g[1][i], g3: g[2][i], tp: '30' })) });
    d.ld = [
      mk('0.65 kg/cm²', [9, 30], '0.0651', [['1100', '1101', '1103', '1105', '1107', '1107'], ['850', '852', '882', '884', '886', '886'], ['966', '967', '969', '972', '974', '974']]),
      mk('1.30 kg/cm²', [9, 45], '0.1297', [['1427', '1429', '1431', '1435', '1436', '1436'], ['1199', '1203', '1205', '1207', '1209', '1209'], ['1292', '1294', '1296', '1298', '1299', '1299']]),
      mk('1.95 kg/cm²', [10, 0], '0.1948', [['1704', '1706', '1750', '1762', '1765', '1765'], ['1498', '1534', '1542', '1548', '1551', '1551'], ['1551', '1565', '1569', '1571', '1573', '1573']]),
      mk('2.60 kg/cm²', [10, 15], '0.2599', [['1958', '1979', '1982', '1994', '1996', '1996'], ['1795', '1807', '1818', '1819', '1823', '1823'], ['1783', '1791', '1797', '1801', '1803', '1803']]),
      mk('3.25 kg/cm²', [10, 30], '0.3251', [['2116', '2141', '2143', '2148', '2154', '2154'], ['1881', '1882', '1883', '1885', '1887', '1887'], ['1948', '1948', '1964', '1972', '1974', '1974']]),
      mk('3.90 kg/cm²', [10, 45], '0.3896', [['2398', '2399', '2403', '2405', '2407', '2407'], ['1990', '1993', '1994', '1996', '1997', '1997'], ['2188', '2191', '2193', '2195', '2197', '2197']])];
    d.ul = [
      mk('2.60 kg/cm²', [11, 0], '0.2599', [['2378', '2365', '2357', '2357', '2357', '2357'], ['1884', '1883', '1882', '1882', '1883', '1883'], ['2119', '2114', '2113', '2113', '2112', '2112']]),
      mk('1.30 kg/cm²', [11, 20], '0.1297', [['2183', '2173', '2172', '2171', '2170', '2170'], ['1884', '1883', '1883', '1882', '1880', '1880'], ['1899', '1897', '1896', '1894', '1890', '1890']]),
      mk('0.00 kg/cm²', [11, 35], '0', [['1610', '1609', '1608', '1606', '1604', '1604'], ['1541', '1540', '1538', '1536', '1533', '1533'], ['1360', '1358', '1357', '1355', '1351', '1351']])];
    d.sum = autoSum(d);
  };
})();
