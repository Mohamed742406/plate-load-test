/* app.js - الهيكل: اختيار الطريقة، الإدخال، الحساب، التقرير */
(function () {
  const C = window.C, MOD = window.MOD;
  const code = document.body.dataset.code, M = MOD[code];
  const fresh = () => {
    const d = {}; Object.keys(MOD).forEach((k) => (d[k] = MOD[k].init()));
    return { methods: { din: 'ev', bs: 'inc', astm: 'd1194', ecp: 'bearing' }, project: C.defaultProject(), sig: C.defaultSig(), logo: '', style: 'color',
      plate: { shape: 'circle', preset: 'custom', dia_mm: '', side_mm: '', area_cm2: '', thick_mm: '' },
      setup: { stressUnit: 'kPa', loadMode: 'kN', gaugeUnit: 'MPa', calib: '', dial: 'mm', lever: '', dead_kN: '' }, d };
  };
  const merge = (a, b) => { Object.keys(b || {}).forEach((k) => { if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) merge(a[k], b[k]); else a[k] = b[k]; }); return a; };
  C.state = merge(fresh(), C.load() || {}); C.state.code = code; C.state.lang = 'en'; /* التقرير المطبوع إنجليزي دائما */
  C.actions = {};
  const $ = (s) => document.querySelector(s);
  let res = null;

  /* التقرير الإنجليزي: سطر عنوان واحد فقط.
     العنوان في المصدر عربي + <span class="en"> إنجليزي، وبعد الترجمة يصبح السطر العربي
     سطرا إنجليزيا شبيها بالإنجليزي، فتطبع الصفحة عنوانين متشابهين. نحذف المكرر فقط. */
  const titleWords = (s) => (s || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  function dedupeTitle(rep) {
    const h1 = rep.querySelector('.rp-title h1'); if (!h1) return;
    const sp = h1.querySelector('span.en');
    if (sp) {
      const tmp = h1.cloneNode(true); const s2 = tmp.querySelector('span.en'); if (s2) s2.remove();
      const A = titleWords(tmp.textContent), B = titleWords(sp.textContent);
      const setB = new Set(B);
      const inter = [...new Set(A)].filter((w) => setB.has(w)).length;
      const union = new Set(A.concat(B)).size;
      const same = !A.length || !B.length || (union > 0 && inter / union >= 0.6);
      /* نحتفظ بالعنوان الإنجليزي المعتمد (span.en) ونحذف السطر المترجم المكرر */
      if (same) {
        Array.prototype.slice.call(h1.childNodes).forEach((n) => { if (n !== sp) h1.removeChild(n); });
        while (sp.firstChild) h1.appendChild(sp.firstChild);
        h1.removeChild(sp);
      }
    }
    const h2 = rep.querySelector('.rp-title h2');
    if (h2 && (h1.textContent || '').trim().toLowerCase() === (h2.textContent || '').trim().toLowerCase()) h2.remove();
  }

  function method() { return C.state.methods[code]; }
  function renderTabs() {
    $('#tabs').innerHTML = M.methods.map((m) => `<button class="tab${m[0] === method() ? ' on' : ''}" data-method="${m[0]}">${m[1]}</button>`).join('');
  }
  function renderInputs() { $('#inputs').innerHTML = M.view(method()); }
  function fillCalc() {
    document.querySelectorAll('[data-calc]').forEach((e) => { e.textContent = C.calc[e.dataset.calc] != null && C.calc[e.dataset.calc] !== '' ? C.calc[e.dataset.calc] : (e.dataset.calc.endsWith('_sum') ? '' : '-'); });
    document.querySelectorAll('[data-out]').forEach((e) => { const v = C.calc['out:' + e.dataset.out]; e.textContent = v != null ? v : '-'; });
  }
  function renderReport() {
    $('#report').className = 'page style-' + C.state.style;
    $('#report').innerHTML = (C.state.demo ? '<div class="rp-demo">مثال تجريبي - بيانات افتراضية وليست قياسات حقيقية / DEMO DATA - NOT REAL MEASUREMENTS</div>' : '') + M.reportHTML(res);
    $('#report').dataset.pfDone = '0';
    M.chart(res, 'rpChart');
    const pt = $('#report').querySelector('table.proj'); if (pt) pt.insertAdjacentHTML('afterend', C.unitNote(C.state.lang === 'en'));
    const sg0 = $('#report').querySelector('.rp-sig'); if (sg0 && sg0.parentElement && !sg0.closest('.rp-keep')) { const par = sg0.parentElement; let st = sg0; let n = sg0.previousElementSibling; while (n && !n.classList.contains('rp-sec')) { st = n; n = n.previousElementSibling; } if (!n) st = null; else st = n; if (st) { const w = document.createElement('div'); w.className = 'rp-keep'; par.insertBefore(w, st); let x = st; const grp = []; while (x) { grp.push(x); if (x === sg0) break; x = x.nextElementSibling; } let y = sg0.nextElementSibling; while (y && y.classList.contains('rp-foot')) { grp.push(y); y = y.nextElementSibling; } grp.forEach((e) => w.appendChild(e)); } }
    const sg = $('#report').querySelector('.rp-sig'); if (sg) sg.insertAdjacentHTML('beforeend', window.VF.qrBlock(C));
    const en = C.state.lang === 'en'; $('#report').dir = en ? 'ltr' : 'rtl'; $('#report').classList.toggle('en', en);
    if (en) { window.translateReport($('#report')); $('#report').querySelectorAll('small').forEach((sm) => { const t = (sm.textContent || '').trim().toLowerCase(); const prev = sm.previousSibling && (sm.previousSibling.textContent || '').trim().toLowerCase(); const nxt = sm.nextSibling && (sm.nextSibling.textContent || '').trim().toLowerCase(); const par = sm.parentElement; const sib = par && par.querySelector(':scope > :not(small)'); const st = sib ? (sib.textContent || '').trim().toLowerCase() : ''; if (t && (t === prev || t === nxt || t === st)) sm.remove(); }); dedupeTitle($('#report'));
    const h1 = $('#report').querySelector('.rp-title h1'), h2 = $('#report').querySelector('.rp-title h2'); if (h1 && h2 && h1.textContent.trim().toLowerCase() === h2.textContent.trim().toLowerCase()) h2.remove(); const ch = C.charts.rpChart; if (ch) { const T = window.translateReport.str; ch.data.datasets.forEach((d) => { if (d.label) d.label = T(d.label); }); Object.values(ch.options.scales || {}).forEach((a) => { if (a.title && a.title.text) a.title.text = T(a.title.text); }); ch.update(); } }
    if (window.PS) PS.decorate();
  }
  function refresh(full) {
    C.calc = {}; C.unitLog = [];
    const lev = C.num(C.state.setup.lever); C.calc['out:lever'] = isFinite(lev) && lev > 0 ? C.fmt(lev, 3) : '1';
    res = M.compute(method());
    fillCalc();
    $('#demoBanner').style.display = C.state.demo ? 'block' : 'none';
    $('#results').innerHTML = M.resultsHTML(res);
    M.chart(res, 'mainChart');
    renderReport();
    C.save();
    fitReport();
  }
  function fitReport() { const r = $('#report'); if (!r) return; const w = document.getElementById('reportWrap').clientWidth, a4 = 794; r.style.zoom = w && w < a4 + 20 ? String((w - 4) / a4) : ''; }
  document.addEventListener('langchange', () => { if (res) { applyDemoLang(); renderInputs(); refresh(); } });
  window.addEventListener('resize', fitReport); window.addEventListener('beforeprint', () => { if (window.PF) PF.apply($('#report')); if (!$('#report').dataset.pfScale) $('#report').style.zoom = ''; }); window.addEventListener('afterprint', fitReport);
  function full() { renderTabs(); renderInputs(); refresh(); $('#styleSel').value = C.state.style; }

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.sig) { C.state.sig[t.dataset.sig] = t.textContent; C.save(); return; }
    if (t.id === 'notes') { C.state.project.notes = t.value; refresh(); return; }
    if (!t.dataset.k) return;
    if (t.dataset.arr) { const a = C.get(C.state, t.dataset.arr); a[+t.dataset.i][t.dataset.k] = t.value; }
    else C.set(C.state, t.dataset.k, t.value);
    refresh();
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.k === 'plate.preset' && t.value !== 'custom') { C.state.plate.dia_mm = t.value; C.state.plate.shape = 'circle'; }
    if (t.dataset.k && /^(plate\.(shape|preset)|setup\.(loadMode|dial|gaugeUnit|stressUnit)|d\.[a-z]+\.(failMode|kind|roadbase))$/.test(t.dataset.k) || (t.dataset.arr && t.dataset.k === 'kind')) { renderInputs(); }
    if (t.dataset.k) refresh();
    if (t.id === 'styleSel') { C.state.style = t.value; refresh(); }
    if (t.id === 'logoFile' && t.files[0]) { const r = new FileReader(); r.onload = () => { C.state.logo = r.result; refresh(); }; r.readAsDataURL(t.files[0]); }
    if (t.id === 'loadFile' && t.files[0]) { const r = new FileReader(); r.onload = () => { try { C.state = merge(fresh(), JSON.parse(r.result)); C.state.code = code; C.state.lang = 'en'; full(); } catch (x) { alert('ملف غير صالح'); } }; r.readAsText(t.files[0]); }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.method) { C.state.methods[code] = d.method; full(); }
    else if (d.del) { C.get(C.state, d.del).splice(+d.i, 1); renderInputs(); refresh(); }
    else if (d.addrow) { const a = C.get(C.state, d.addrow); const last = a[a.length - 1] || {}; const n = {}; Object.keys(last).forEach((k) => (n[k] = '')); if (!Object.keys(n).length) n.ld = n.dial = ''; if ('n' in last && isFinite(C.num(last.n))) { n.n = String(C.num(last.n) + 1); n.lvl = last.lvl; } a.push(n); renderInputs(); refresh(); }
    else if (d.addextra) { C.extraList().push({ k: '', v: '' }); renderInputs(); refresh(); }
    else if (d.addstage) { const a = C.get(C.state, d.addstage); a.push(C.stageDefault(d.kind)); renderInputs(); refresh(); }
    else if (d.act) { if (C.actions[d.act]) C.actions[d.act](); }
  });
  /* نصوص المثال التجريبي تتبع لغة الواجهة (قيم المستخدم الأخرى لا تُمس) */
  function collectDemo() {
    const demoTxt = (C.state.demoTxt = []);
    const walk = (o, p) => { if (o == null) return; if (typeof o === 'string') { if (/[\u0600-\u06FF]/.test(o)) demoTxt.push({ p, ar: o, cur: o }); return; } if (typeof o !== 'object') return; Object.keys(o).forEach((k) => walk(o[k], p ? p + '.' + k : k)); };
    walk(C.state.project, 'project'); walk(C.state.d[code], 'd.' + code);
  }
  function applyDemoLang() {
    const demoTxt = C.state.demoTxt || []; if (!C.state.demo || !demoTxt.length) return; const en = window.I18N.lang() === 'en';
    demoTxt.forEach((e) => { if (C.get(C.state, e.p) !== e.cur) return; const v = en ? window.translateReport.str(e.ar) : e.ar; C.set(C.state, e.p, v); e.cur = v; });
  }
  C.actions.demo = () => { C.state.setup.stressUnit = 'kPa'; M.demo(method()); C.state.demo = true; collectDemo(); applyDemoLang(); full(); };
  C.actions.reset = () => { if (!confirm('مسح كل بيانات هذا الاختبار؟')) return; const keep = { methods: C.state.methods, logo: C.state.logo, set: C.state.set, style: C.state.style, lang: 'en' }; C.state = merge(fresh(), keep); C.state.code = code; full(); window.VF.mount(C, refresh); };
  C.actions.preview = () => { refresh(); if (window.PF) PF.apply($('#report')); document.body.classList.add('prev-open'); fitReport(); const w = document.getElementById('reportWrap'); if (w) w.scrollTop = 0; };
  document.addEventListener('click', (e) => { if (e.target.id === 'vfModal') document.body.classList.remove('set-open'); });
  C.actions.openSet = () => { if (window.PS) PS.sync(); document.body.classList.add('set-open'); };
  C.actions.closeSet = () => document.body.classList.remove('set-open');
  C.actions.closePrev = () => { document.body.classList.remove('prev-open'); };
  C.actions.print = () => { if (window.PS) PS.logPrint(); refresh(); if (window.PF) PF.apply($('#report')); document.body.classList.add('prev-open'); fitReport(); setTimeout(() => window.print(), 150); };
  C.actions.save = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(C.state)], { type: 'application/json' })); a.download = `plate-${code}.json`; a.click(); };
  C.actions.load = () => $('#loadFile').click();
  C.actions.logo = () => $('#logoFile').click();
  C.actions.lock = () => { const on = document.body.classList.toggle('locked'); document.querySelectorAll('#inputs input,#inputs select,#inputs button').forEach((x) => (x.disabled = on)); $('#lockBtn').textContent = on ? 'فتح التعديل' : 'قفل البيانات'; /* يترجمه المترجم تلقائيا */ };

  document.addEventListener('DOMContentLoaded', () => { C.refresh = refresh; C.full = full; $('#ttl').textContent = M.short; $('#sub').textContent = M.name; if (code !== 'astm') { const hd = document.createElement('div'); hd.className = 'ao-pagehead'; hd.innerHTML = '<b>تقرير اختبار تحميل اللوح</b><span></span>'; hd.querySelector('span').textContent = M.name; $('#tabs').insertAdjacentElement('beforebegin', hd); } full(); window.VF.mount(C, refresh); });
})();
