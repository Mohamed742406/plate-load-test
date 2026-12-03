/* core.js - أدوات مشتركة: حالة البرنامج، الحسابات العامة، الجداول */
(function () {
  const C = (window.C = {});
  C.$ = (s, r) => (r || document).querySelector(s);
  C.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  C.num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : NaN; };
  C.has = (v) => isFinite(v);
  C.fmt = (v, d = 2) => (isFinite(v) ? Number(v).toFixed(d) : '-');
  C.esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---- مسارات الحالة ---- */
  C.get = (o, p) => p.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
  C.set = (o, p, v) => { const ks = p.split('.'); let a = o; ks.slice(0, -1).forEach((k) => { if (a[k] == null || typeof a[k] !== 'object') a[k] = {}; a = a[k]; }); a[ks[ks.length - 1]] = v; };

  /* ---- مساحة اللوح ---- */
  C.plateArea_m2 = (p) => {
    if (!p) return NaN;
    if (p.shape === 'square') { const a = C.num(p.side_mm) / 1000; return a * a; }
    if (p.shape === 'area') return C.num(p.area_cm2) / 1e4;
    const d = C.num(p.dia_mm) / 1000; return Math.PI * d * d / 4;
  };
  C.plateWidth_mm = (p) => (p.shape === 'square' ? C.num(p.side_mm) : p.shape === 'area' ? Math.sqrt(4 * C.num(p.area_cm2) * 100 / Math.PI) : C.num(p.dia_mm));

  /* ---- تحويل قراءة العداد إلى MPa (تحويلات وحدات فقط) ---- */
  C.gaugeToMPa = { MPa: 1, Bar: 0.1, psi: 1 / 145.038, kgcm2: 0.0980665, kPa: 0.001, tm2: 0.00980665 };
  /* وحدات الإجهاد -> kPa (مراجع التحويل: 1 bar = 100 kPa = 0.1 MPa ؛ 1 kg/cm² = 98.0665 kPa ؛ 1 t/m² = 9.80665 kPa ؛ 1 MPa = 1000 kPa) */
  C.stressUnits = { kPa: { f: 1, label: 'kPa', ar: 'كيلو باسكال (kPa)' }, MPa: { f: 1000, label: 'MPa', ar: 'ميجا باسكال (MPa = MN/م²)' }, bar: { f: 100, label: 'bar', ar: 'بار (bar)' }, kgcm2: { f: 98.0665, label: 'kg/cm²', ar: 'كجم/سم² (kg/cm²)' }, tm2: { f: 9.80665, label: 't/m²', ar: 'طن/م² (t/m²)' } };
  C.stressU = () => C.stressUnits[(C.state.setup && C.state.setup.stressUnit) || 'kPa'] || C.stressUnits.kPa;
  /* ---- تحويل قراءة المقياس إلى مم ---- */
  C.dialToMM = { mm: 1, mm001: 0.01, mm0001: 0.001, in001: 0.254, in0001: 0.0254, in: 25.4 };

  /* ---- أدوات رياضية ---- */
  C.solve3 = (A, b) => {
    const M = A.map((r, i) => r.concat([b[i]]));
    for (let i = 0; i < 3; i++) {
      let p = i; for (let r = i + 1; r < 3; r++) if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r;
      if (Math.abs(M[p][i]) < 1e-14) return null;
      [M[i], M[p]] = [M[p], M[i]];
      for (let r = i + 1; r < 3; r++) { const f = M[r][i] / M[i][i]; for (let c = i; c < 4; c++) M[r][c] -= f * M[i][c]; }
    }
    const x = [0, 0, 0];
    for (let i = 2; i >= 0; i--) { let s = M[i][3]; for (let c = i + 1; c < 3; c++) s -= M[i][c] * x[c]; x[i] = s / M[i][i]; }
    return x;
  };
  /* معادلات Annex B العادية لكثير حدود من الدرجة الثانية */
  C.polyfit2 = (xs, ys) => {
    const n = xs.length; let sx = 0, sx2 = 0, sx3 = 0, sx4 = 0, sy = 0, sxy = 0, sx2y = 0;
    for (let i = 0; i < n; i++) { const x = xs[i], y = ys[i]; sx += x; sx2 += x * x; sx3 += x ** 3; sx4 += x ** 4; sy += y; sxy += x * y; sx2y += x * x * y; }
    return C.solve3([[n, sx, sx2], [sx, sx2, sx3], [sx2, sx3, sx4]], [sy, sxy, sx2y]);
  };
  /* استيفاء خطي: y عند x من نقاط مرتبة تصاعديا بـ x */
  C.interpX = (pts, x) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      if ((a.x <= x && b.x >= x) || (a.x >= x && b.x <= x)) { if (b.x === a.x) return a.y; return a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x); }
    }
    return NaN;
  };
  C.mean = (arr) => { const v = arr.filter(isFinite); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN; };

  /* ---- تقسيم خطين على مقياس لوغاريتمي (تقاطع الخطين) ---- */
  C.bilinearLog = (pts) => {
    const P = pts.filter((p) => p.x > 0 && p.y > 0).map((p) => ({ x: Math.log10(p.x), y: Math.log10(p.y) }));
    if (P.length < 4) return null;
    const lin = (q) => { const n = q.length; let sx = 0, sy = 0, sxx = 0, sxy = 0; q.forEach((p) => { sx += p.x; sy += p.y; sxx += p.x * p.x; sxy += p.x * p.y; }); const d = n * sxx - sx * sx; if (Math.abs(d) < 1e-12) return null; const m = (n * sxy - sx * sy) / d; const b = (sy - m * sx) / n; let e = 0; q.forEach((p) => { e += (p.y - (m * p.x + b)) ** 2; }); return { m, b, e }; };
    let best = null;
    for (let k = 2; k <= P.length - 2; k++) {
      const l1 = lin(P.slice(0, k)), l2 = lin(P.slice(k - 1)); /* نقطة الكسر مشتركة */
      if (!l1 || !l2 || Math.abs(l1.m - l2.m) < 1e-9) continue;
      const e = l1.e + l2.e;
      if (!best || e < best.e) { const xi = (l2.b - l1.b) / (l1.m - l2.m); best = { e, l1, l2, xi, yi: l1.m * xi + l1.b, k }; }
    }
    if (!best) return null;
    return { settle: Math.pow(10, best.xi), load: Math.pow(10, best.yi), split: best.k, slopes: [best.l1.m, best.l2.m] };
  };

  /* ---- حالة التطبيق ---- */
  C.state = null;
  C.defaultProject = () => ({ name: '', order: '', client: '', location: '', testDate: '', reportDate: '', testNo: '', tester: '', weather: '', temp: '', soil: '', bedding: '', depth: '', notes: '' });
  C.defaultSig = () => ({ l1: 'فحص بواسطة / Tested by', l2: 'راجعه / Checked by', l3: 'اعتمده / Approved by', n1: '', n2: '', n3: '' });

  C.save = () => { try { localStorage.setItem('plate-load-platform', JSON.stringify(C.state)); } catch (e) {} };
  C.load = () => { try { return JSON.parse(localStorage.getItem('plate-load-platform')); } catch (e) { return null; } };

  /* ---- مكونات واجهة ---- */
  C.field = (label, path, opt = {}) => {
    const v = C.get(C.state, path);
    const t = opt.type || 'number';
    const unit = opt.unit ? `<span class="unit">${opt.unit}</span>` : '';
    const src = opt.src ? `<span class="src" title="${C.esc(opt.src)}">${C.esc(opt.src)}</span>` : '';
    const ph = opt.ph ? ` placeholder="${C.esc(opt.ph)}"` : '';
    const step = t === 'number' ? ` step="${opt.step || 'any'}"` : '';
    if (opt.options) {
      return `<label class="fld"><span class="lbl">${label}</span><select data-k="${path}">${opt.options.map((o) => `<option value="${o[0]}"${String(v) === String(o[0]) ? ' selected' : ''}>${o[1]}</option>`).join('')}</select>${src}</label>`;
    }
    return `<label class="fld"><span class="lbl">${label}</span><span class="inp"><input data-k="${path}" type="${t}"${step}${ph} value="${v == null ? '' : C.esc(v)}">${unit}</span>${src}</label>`;
  };
  C.calcField = (label, id, unit) => `<div class="fld"><span class="lbl">${label}</span><span class="inp calc"><b data-out="${id}">-</b>${unit ? `<span class="unit">${unit}</span>` : ''}</span></div>`;

  /* جدول صفوف ديناميكي: cols = [{k,label,type,step,calc}] */
  C.table = (path, cols, opt = {}) => {
    const rows = C.get(C.state, path) || [];
    let h = `<div class="tbl-wrap"><table class="grid" data-path="${path}"><thead><tr>${opt.rowNo ? '<th>#</th>' : ''}${cols.map((c) => `<th>${c.label}</th>`).join('')}<th class="x"></th></tr></thead><tbody>`;
    rows.forEach((r, i) => {
      h += `<tr>${opt.rowNo ? `<td class="rn">${opt.rowNo(i)}</td>` : ''}${cols.map((c) => c.calc
        ? `<td class="calc" data-calc="${path}:${i}:${c.k}">-</td>`
        : `<td><input data-arr="${path}" data-i="${i}" data-k="${c.k}" type="${c.type || 'number'}" step="${c.step || 'any'}" value="${r[c.k] == null ? '' : C.esc(r[c.k])}"></td>`).join('')}<td class="x"><button class="mini danger" data-del="${path}" data-i="${i}" title="حذف">×</button></td></tr>`;
    });
    return h + '</tbody></table></div>';
  };
  C.addRow = (path, row) => { const a = C.get(C.state, path) || []; a.push(row); C.set(C.state, path, a); };

  C.srcLine = (arr) => `<div class="srcline">${arr.map((s) => `<span>${C.esc(s)}</span>`).join('')}</div>`;

  /* حالة فحص: ok / warn / info */
  C.check = (status, text, src) => ({ status, text, src: src || '' });
  C.checksHTML = (list) => `<table class="checks"><tbody>${list.map((c) => `<tr class="${c.status}"><td class="st">${{ ok: 'مطابق', bad: 'غير مطابق', na: 'لم يُدخل', info: 'ملاحظة' }[c.status] || c.status}</td><td>${c.text}</td><td class="sr">${C.esc(c.src)}</td></tr>`).join('')}</tbody></table>`;

  /* ---- رسم بياني ---- */
  C.charts = {};
  C.chart = (canvasId, cfg) => {
    const el = document.getElementById(canvasId); if (!el || !window.Chart) return null;
    if (C.charts[canvasId]) C.charts[canvasId].destroy();
    cfg.options = Object.assign({ animation: false, responsive: true, maintainAspectRatio: false }, cfg.options || {});
    C.charts[canvasId] = new Chart(el.getContext('2d'), cfg);
    return C.charts[canvasId];
  };
})();
