/* verify.js - باركود التحقق (QR) والنشر على Firebase (نفس نظام منظومة القصبي) */
(function () {
  const VF = (window.VF = {});
  const V = '10.12.2', B = `https://www.gstatic.com/firebasejs/${V}/`;
  VF.cfg = () => {
    try { const l = JSON.parse(localStorage.getItem('plate-fb-config') || 'null'); if (l && l.apiKey && l.projectId) return l; } catch (e) {}
    const c = window.FB_CONFIG; return c && c.apiKey && c.projectId ? c : null;
  };
  VF.token = () => { const a = new Uint8Array(20); crypto.getRandomValues(a); return Array.from(a, (x) => x.toString(16).padStart(2, '0')).join(''); };
  VF.sha = async (s) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))), (x) => x.toString(16).padStart(2, '0')).join('');
  VF.url = (t) => new URL('verify.html?r=' + t, location.href).href;
  VF.qrSvg = (text, px) => { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 2, margin: 0, scalable: true }).replace('<svg', `<svg style="width:${px}px;height:${px}px"`); };
  VF.qrPng = (text) => { const q = qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(), s = 8, m = 4, c = document.createElement('canvas'); c.width = c.height = (n + 2 * m) * s; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000'; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + m) * s, (r + m) * s, s, s); return c.toDataURL('image/png'); };

  let sdk = null;
  VF.sdk = async () => {
    if (sdk) return sdk;
    const cfg = VF.cfg(); if (!cfg) throw new Error('لم يتم ضبط إعداد Firebase');
    const [app, auth, fs] = await Promise.all([import(B + 'firebase-app.js'), import(B + 'firebase-auth.js'), import(B + 'firebase-firestore.js')]);
    const a = app.initializeApp(cfg); sdk = { app, auth, fs, a, au: auth.getAuth(a), db: fs.getFirestore(a) };
    return sdk;
  };
  VF.login = async (email, pass) => { const s = await VF.sdk(); await s.auth.signInWithEmailAndPassword(s.au, email, pass); };
  VF.google = async () => { const s = await VF.sdk(); await s.auth.signInWithPopup(s.au, new s.auth.GoogleAuthProvider()); };
  VF.user = async () => { const s = await VF.sdk(); await s.au.authStateReady(); return s.au.currentUser; };

  VF.snapshot = () => {
    const src = document.getElementById('report'), cl = src.cloneNode(true);
    src.querySelectorAll('canvas').forEach((cv, i) => { const im = document.createElement('img'); im.src = cv.toDataURL('image/png'); im.style.cssText = 'width:100%;height:100%'; cl.querySelectorAll('canvas')[i].replaceWith(im); });
    cl.querySelectorAll('[contenteditable]').forEach((e) => e.removeAttribute('contenteditable'));
    return cl.outerHTML;
  };
  VF.fingerprint = (C) => VF.sha(JSON.stringify([C.state.project, C.state.plate, C.state.setup, C.state.d[C.state.code], C.state.methods[C.state.code], C.state.lang]));

  VF.publish = async (C, refresh) => {
    const u = await VF.user(); if (!u) throw new Error('سجّل دخول المعمل أولا');
    const s = await VF.sdk(), old = C.state.pub && C.state.pub.token, token = VF.token();
    C.state.pub = { token, pending: true }; refresh();
    const html = VF.snapshot(), hfp = await VF.sha(html), fp = await VF.fingerprint(C);
    await s.fs.setDoc(s.fs.doc(s.db, 'reports', token), { id: token, fp, hfp, html, at: Date.now(), status: 'active', code: C.state.code, method: C.state.methods[C.state.code], lang: C.state.lang || 'ar', demo: !!C.state.demo });
    if (old) { try { await s.fs.updateDoc(s.fs.doc(s.db, 'reports', old), { status: 'superseded', supersededBy: token }); } catch (e) {} }
    C.state.pub = { token, fp, hfp, at: Date.now() }; C.save(); refresh();
    return token;
  };
  VF.fetch = async (token) => { const s = await VF.sdk(); const d = await s.fs.getDoc(s.fs.doc(s.db, 'reports', token)); return d.exists() ? d.data() : null; };

  /* لوحة الإعدادات */
  VF.panel = (C) => {
    const cfg = VF.cfg(), p = C.state.pub;
    return `<section class="card noprint" id="vfCard"><h3>التحقق بالباركود والنشر <small>QR verification (Firebase)</small></h3>
    <p class="srcline"><span>الباركود يفتح التقرير الأصلي كاملا للقراءة فقط: أخضر "أصلي ومطابق" / أحمر "معدّل" / أصفر "استُبدل بنسخة أحدث". النشر بتسجيل دخول المعمل، والمسح بدون حساب.</span></p>
    <div class="grid3">
      <label class="fld"><span class="lbl">إعداد Firebase (firebaseConfig) - يُحفظ في هذا المتصفح فقط</span><textarea id="vfCfg" rows="4" placeholder='{"apiKey":"...","authDomain":"...","projectId":"...","appId":"..."}' style="width:100%;font-family:monospace;font-size:11px"></textarea><span class="src">أو الصقه مرة واحدة في assets/js/firebase-config.js ليعمل على كل الأجهزة (مطلوب لصفحة التحقق عند العميل)</span></label>
      <label class="fld"><span class="lbl">إيميل المعمل</span><input id="vfEmail" type="email" placeholder="lab@example.com"></label>
      <label class="fld"><span class="lbl">كلمة السر</span><input id="vfPass" type="password" autocomplete="current-password"></label>
    </div>
    <div class="toolbar"><button class="btn" id="vfSave">حفظ الإعداد</button><button class="btn" id="vfLogin">دخول بالإيميل</button><button class="btn" id="vfGoogle">دخول بجوجل</button><button class="btn primary" id="vfPub">نشر التقرير وتوليد الباركود</button><button class="btn" id="vfPng">تنزيل الباركود كصورة</button></div>
    <div id="vfMsg" class="warn" style="display:none"></div>
    <div id="vfStat" class="srcline"></div></section>`;
  };
  VF.mount = (C, refresh) => {
    const host = document.getElementById('vfHost'); if (!host) return;
    host.innerHTML = VF.panel(C);
    const $ = (i) => document.getElementById(i), msg = (t, ok) => { const m = $('vfMsg'); m.style.display = t ? 'block' : 'none'; m.textContent = t || ''; m.style.background = ok ? '#e6f4ea' : ''; };
    $('vfCfg').value = localStorage.getItem('plate-fb-config') || '';
    const stat = () => { const p = C.state.pub; $('vfStat').innerHTML = `<span>الإعداد: ${VF.cfg() ? 'مضبوط (' + C.esc(VF.cfg().projectId) + ')' : 'غير مضبوط: التقرير يعرض مكان الباركود فقط'}</span><span>الحالة: ${p && p.token && !p.pending ? 'منشور (' + p.token.slice(0, 8) + '...)' + (p.fp ? '' : '') : 'غير منشور'}</span>`; };
    stat();
    $('vfSave').onclick = () => { try { const t = $('vfCfg').value.trim(); if (!t) { localStorage.removeItem('plate-fb-config'); msg('تم مسح الإعداد', true); } else { const o = JSON.parse(t.replace(/^[^{]*/, '').replace(/[^}]*$/, '')); if (!o.apiKey || !o.projectId) throw new Error('الإعداد ناقص'); localStorage.setItem('plate-fb-config', JSON.stringify(o)); msg('تم حفظ الإعداد', true); } stat(); } catch (e) { msg('الإعداد غير صالح: يجب أن يكون JSON فيه apiKey و projectId'); } };
    $('vfLogin').onclick = async () => { try { await VF.login($('vfEmail').value, $('vfPass').value); msg('تم تسجيل الدخول', true); } catch (e) { msg('فشل الدخول: ' + e.message); } };
    $('vfGoogle').onclick = async () => { try { await VF.google(); msg('تم تسجيل الدخول بجوجل', true); } catch (e) { msg('فشل الدخول: ' + e.message); } };
    $('vfPub').onclick = async () => { try { msg('جاري النشر...', true); await VF.publish(C, refresh); msg('تم النشر. الباركود في التقرير الآن يفتح النسخة الأصلية. اطبع أو احفظ PDF بعد هذه الخطوة.', true); stat(); } catch (e) { msg('تعذر النشر: ' + e.message); } };
    $('vfPng').onclick = () => { const p = C.state.pub; if (!p || !p.token) return msg('انشر التقرير أولا'); const a = document.createElement('a'); a.href = VF.qrPng(VF.url(p.token)); a.download = 'report-qr.png'; a.click(); };
  };
  /* باركود داخل شريط التوقيع */
  VF.qrBlock = (C) => {
    const p = C.state.pub, lang = C.state.lang === 'en';
    if (p && p.token) {
      const stale = p.fp && !p.pending ? '' : '';
      return `<div class="rp-qr">${VF.qrSvg(VF.url(p.token), 62)}<small>${lang ? 'Scan to verify the original report' : 'امسح للتحقق من أصل التقرير'}</small><small class="tok">${p.token.slice(0, 8)}</small></div>`;
    }
    return `<div class="rp-qr empty"><div class="ph">QR</div><small>${lang ? 'QR appears after publishing' : 'يظهر الباركود بعد النشر'}</small></div>`;
  };
})();
