/* لوحة التحكم (الإعدادات): توقيعات وختم، ترويسة المعمل والشعار، التحقق QR، دخول المعمل */
(function () {
  const C = window.C, $ = (s, r) => (r || document).querySelector(s);
  const DEF = () => ({ showStamp: false, showSigs: false, stamp: '', sigs: ['', '', ''], letterhead: false, labName: '', labSub: '', labAddr: '', showQR: true });
  const S = () => (C.state.set = Object.assign(DEF(), C.state.set || {}));
  const PS = (window.PS = {});
  const host = $('#vfModal .set-box'); if (!host) return;
  host.innerHTML = `<div class="cp-head"><b>لوحة التحكم</b><button type="button" class="cp-b s" data-act="closeSet">إغلاق</button></div>
  <div class="cp-sec" id="psCl"></div>
  <div class="cp-sec"><b>1. التوقيعات والختم</b><small class="cp-note">الصور بتتحفظ على الجهاز ده بس.</small>
   <label class="cp-chk"><input type="checkbox" id="psShowStamp"><span>إظهار الختم على كل التقارير (الافتراضي: مخفي)</span></label>
   <label class="cp-chk"><input type="checkbox" id="psShowSigs"><span>إظهار صور التوقيعات على التقارير (الافتراضي: مخفي)</span></label>
   <div class="cp-row"><span>صورة الختم</span><span><button type="button" class="cp-b s" data-pick="stamp">اختيار صورة</button> <button type="button" class="cp-b s" data-clear="stamp">مسح</button></span></div>
   <div class="cp-row"><span>صور التوقيعات الثلاثة</span><span><button type="button" class="cp-b s" data-pick="sig0">توقيع 1</button> <button type="button" class="cp-b s" data-pick="sig1">توقيع 2</button> <button type="button" class="cp-b s" data-pick="sig2">توقيع 3</button> <button type="button" class="cp-b s" data-clear="sigs">مسح</button></span></div>
   <small class="cp-note" id="psImgState"></small></div>
  <div class="cp-sec"><b>2. ترويسة المعمل والشعار</b>
   <label class="cp-chk"><input type="checkbox" id="psLetter"><span>طباعة ترويسة المعمل في التقارير (الافتراضي: مقفول)</span></label>
   <div class="cp-grid"><input type="text" id="psLabName" placeholder="اسم المعمل"><input type="text" id="psLabSub" placeholder="سطر فني (اختياري)"></div>
   <textarea id="psLabAddr" rows="2" placeholder="العنوان والهاتف والإيميل في سطرين"></textarea>
   <div class="cp-row"><span>شعار المعمل</span><span><button type="button" class="cp-b s" data-act="logo">اختيار صورة</button> <button type="button" class="cp-b s" data-clear="logo">مسح</button></span></div></div>
  <div class="cp-sec"><b>3. QR التحقق</b>
   <label class="cp-chk"><input type="checkbox" id="psQR"><span>إظهار QR التحقق في التقارير</span></label>
   <small class="cp-note">الـQR بيفتح التقرير الأصلي كامل للقراءة فقط، بعلامة مطابق / معدل / مستبدل، من غير تسجيل دخول للعميل.</small></div>
  <div id="vfHost"></div>
  <input type="file" id="psFile" accept="image/*" hidden>`;
  let target = null;
  host.addEventListener('click', (e) => {
    const p = e.target.closest('[data-pick]'), c = e.target.closest('[data-clear]');
    if (p) { target = p.dataset.pick; $('#psFile').click(); }
    if (c) { const k = c.dataset.clear; if (k === 'stamp') S().stamp = ''; else if (k === 'sigs') S().sigs = ['', '', '']; else if (k === 'logo') C.state.logo = ''; C.refresh(); PS.sync(); }
  });
  $('#psFile').addEventListener('change', (e) => {
    const f = e.target.files[0]; if (!f || !target) return; const r = new FileReader();
    r.onload = () => { if (target === 'stamp') S().stamp = r.result; else S().sigs[+target.slice(3)] = r.result; e.target.value = ''; C.refresh(); PS.sync(); };
    r.readAsDataURL(f);
  });
  const bind = (id, k, chk) => $(id).addEventListener(chk ? 'change' : 'input', (e) => { S()[k] = chk ? e.target.checked : e.target.value; C.refresh(); });
  bind('#psShowStamp', 'showStamp', 1); bind('#psShowSigs', 'showSigs', 1); bind('#psLetter', 'letterhead', 1); bind('#psQR', 'showQR', 1);
  bind('#psLabName', 'labName'); bind('#psLabSub', 'labSub'); bind('#psLabAddr', 'labAddr');

  /* ===== سجل العملاء ===== */
  const KEY = 'plate-clients', ACT = 'plate-client-active';
  const rd = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  const wr = (a) => { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} };
  const act = () => { try { return JSON.parse(localStorage.getItem(ACT) || 'null') || {}; } catch (e) { return {}; } };
  const setAct = (c, p) => { try { localStorage.setItem(ACT, JSON.stringify({ c: c || '', p: p || '' })); } catch (e) {} };
  const uid = () => 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const E = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let editing = false;
  const cur = () => { const a = act(), cl = rd().find((x) => x.id === a.c); return { cl, pr: cl && (cl.projects || []).find((p) => p.id === a.p) }; };
  function drawCl() {
    const box = $('#psCl'); if (!box) return;
    const all = rd(), a = act(), f = cur(), cl = f.cl;
    let h = `<b>العميل والمشروع</b><div class="cp-info"><span>العميل الحالي:</span> ${cl ? E(cl.name) + (f.pr ? ' / ' + E(f.pr.name) : '') : '-'}</div>
    <select id="clC"><option value="">- بدون عميل -</option>${all.map((c) => `<option value="${c.id}"${a.c === c.id ? ' selected' : ''}>${E(c.name)}</option>`).join('')}</select>`;
    if (cl) h += `<select id="clP"><option value="">- المشروع -</option>${(cl.projects || []).map((p) => `<option value="${p.id}"${a.p === p.id ? ' selected' : ''}>${E(p.name)}</option>`).join('')}</select>`;
    h += `<small class="cp-note">اختار العميل والمشروع ثم اضغط "تعبئة بيانات التقرير": اسم المشروع والعميل والموقع بس (التليفون والملاحظات لا تُطبع).</small>
    <div class="cp-btns"><button type="button" class="cp-b" id="clApply">تعبئة بيانات التقرير</button><button type="button" class="cp-b s" id="clNew">+ عميل جديد</button>${cl ? `<button type="button" class="cp-b s" id="clEdit">${editing ? 'إخفاء التعديل' : 'تعديل / حذف'}</button>` : ''}</div>`;
    if (cl && editing) {
      h += `<div class="cp-sub"><div class="cp-grid"><input data-cf="name" value="${E(cl.name)}" placeholder="اسم العميل"><input data-cf="phone" value="${E(cl.phone)}" placeholder="التليفون (لا يُطبع)"></div>
      <input data-cf="notes" value="${E(cl.notes)}" placeholder="ملاحظات"><b class="cp-h">المشاريع</b>
      ${(cl.projects || []).map((p) => `<div class="cp-grid3"><input data-pf="name" data-p="${p.id}" value="${E(p.name)}" placeholder="اسم المشروع"><input data-pf="loc" data-p="${p.id}" value="${E(p.loc)}" placeholder="الموقع"><button type="button" class="cp-b s del" data-pdel="${p.id}">حذف</button></div>`).join('')}
      <div class="cp-btns"><button type="button" class="cp-b s" id="prNew">+ مشروع</button><button type="button" class="cp-b s del" id="clDel">حذف العميل</button></div></div>`;
    }
    const rep = ((cl && cl.reports) || []).slice(-6).reverse();
    h += `<b class="cp-h">سجل التقارير</b>` + (rep.length ? `<table class="cp-t">${rep.map((r) => `<tr><td>${new Date(r.at).toLocaleString('en-GB')}</td><td>${E(r.code)}</td><td>${E(r.project)}</td></tr>`).join('')}</table>` : '<small class="cp-note">لا تقارير بعد. التقرير اللي يتطبع والعميل نشط يتسجل هنا.</small>');
    box.innerHTML = h;
  }
  const chg = (fn) => { const a = rd(), c = a.find((x) => x.id === act().c); if (c) { fn(c); wr(a); } };
  host.addEventListener('change', (e) => {
    if (e.target.id === 'clC') { setAct(e.target.value, ''); const c = cur().cl; if (c && (c.projects || []).length === 1) setAct(c.id, c.projects[0].id); drawCl(); }
    else if (e.target.id === 'clP') { setAct(act().c, e.target.value); drawCl(); }
  });
  host.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.cf) chg((c) => { c[t.dataset.cf] = t.value; });
    else if (t.dataset.pf) chg((c) => (c.projects || []).forEach((p) => { if (p.id === t.dataset.p) p[t.dataset.pf] = t.value; }));
  });
  host.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.id === 'clNew') { const a = rd(), n = { id: uid(), name: 'عميل جديد', phone: '', notes: '', projects: [{ id: uid(), name: '', loc: '' }], reports: [] }; a.push(n); wr(a); setAct(n.id, n.projects[0].id); editing = true; drawCl(); }
    else if (t.id === 'clEdit') { editing = !editing; drawCl(); }
    else if (t.id === 'clDel') { if (confirm('حذف العميل وكل سجله؟')) { wr(rd().filter((x) => x.id !== act().c)); setAct('', ''); editing = false; drawCl(); } }
    else if (t.id === 'prNew') { chg((c) => { c.projects = c.projects || []; c.projects.push({ id: uid(), name: '', loc: '' }); }); drawCl(); }
    else if (t.dataset.pdel) { chg((c) => { c.projects = c.projects.filter((p) => p.id !== t.dataset.pdel); }); drawCl(); }
    else if (t.id === 'clApply') { const f = cur(); if (!f.cl) return; const p = C.state.project; p.client = f.cl.name || p.client; if (f.pr) { if (f.pr.name) p.name = f.pr.name; if (f.pr.loc) p.location = f.pr.loc; } C.refresh(); if (C.full) C.full(); document.body.classList.remove('set-open'); }
  });
  PS.logPrint = () => { const f = cur(); if (!f.cl) return; chg((c) => { c.reports = c.reports || []; c.reports.push({ id: uid(), at: Date.now(), code: (location.pathname.split('/').pop() || '').replace('.html', '').toUpperCase(), project: (f.pr && f.pr.name) || C.state.project.name || '' }); }); };
  PS.sync = () => {
    drawCl(); $('#psLabAddr').placeholder = (window.I18N && I18N.lang() === 'en') ? 'Address, phone and email (two lines)' : 'العنوان والهاتف والإيميل في سطرين';
    const s = S(); $('#psShowStamp').checked = s.showStamp; $('#psShowSigs').checked = s.showSigs; $('#psLetter').checked = s.letterhead; $('#psQR').checked = s.showQR;
    $('#psLabName').value = s.labName; $('#psLabSub').value = s.labSub; $('#psLabAddr').value = s.labAddr;
    const en = window.I18N && I18N.lang() === 'en', n = s.sigs.filter(Boolean).length;
    $('#psImgState').textContent = (en ? 'Stamp: ' : 'الختم: ') + (s.stamp ? '✓' : '-') + ' | ' + (en ? 'Signatures: ' : 'التوقيعات: ') + n + '/3 | ' + (en ? 'Logo: ' : 'الشعار: ') + (C.state.logo ? '✓' : '-');
  };
  /* يُنفذ بعد بناء التقرير: ترويسة / ختم / توقيعات / QR */
  PS.decorate = () => {
    const s = S(), R = $('#report'); if (!R) return;
    if (!s.showQR) R.querySelectorAll('.rp-qr').forEach((q) => q.remove());
    if (s.showStamp && s.stamp) [...R.querySelectorAll('.rp-sig')].slice(-1).forEach((g) => { g.style.position = 'relative'; g.insertAdjacentHTML('beforeend', `<img class="rp-stamp" src="${s.stamp}">`); });
    if (s.showSigs) [...R.querySelectorAll('.rp-sig')].slice(-1).forEach((g) => g.querySelectorAll('.sigline').forEach((l, i) => { if (s.sigs[i]) { l.style.position = 'relative'; l.insertAdjacentHTML('beforeend', `<img class="rp-sigimg" src="${s.sigs[i]}">`); } }));
    if (s.letterhead && (s.labName || s.labSub || s.labAddr || C.state.logo)) {
      const esc = C.esc, lh = `<div class="rp-letter">${C.state.logo ? `<img src="${C.state.logo}">` : ''}<div><b>${esc(s.labName)}</b>${s.labSub ? `<div>${esc(s.labSub)}</div>` : ''}${s.labAddr ? `<div class="ad">${esc(s.labAddr).replace(/\n/g, '<br>')}</div>` : ''}</div></div>`;
      const first = R.querySelector('.ap'); if (first) { first.insertAdjacentHTML('afterbegin', lh.replace('rp-letter', 'rp-letter abs')); } else { R.insertAdjacentHTML('afterbegin', lh); }
    }
  };
})();
