/* i18n.js - ثنائية اللغة للواجهة (عربي RTL / English LTR). التقارير المطبوعة إنجليزي دائما.
   الاختيار يُحفظ في localStorage (plate-lang). الترجمة على مستوى الجمل الكاملة (ui-dict.js) بدون المساس بأي رقم أو معادلة. */
(function () {
  const KEY = 'plate-lang';
  const AR_RX = /[\u0600-\u06FF]/;
  let lang = 'ar';
  try { lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'ar'; } catch (e) {}
  const I = (window.I18N = { lang: () => lang });

  /* ar -> en: يستخدم قاموس التقرير + قاموس الواجهة (lang-en.js) */
  const toEn = (s) => (window.translateReport && window.translateReport.str ? window.translateReport.str(s) : s);
  /* en -> ar: للنصوص المكتوبة بالإنجليزية فقط في المصدر، ولإزالة الأجزاء الإنجليزية من النصوص الثنائية */
  const AR = (window.UI_AR || []).slice().sort((a, b) => b[0].length - a[0].length);
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const ARX = AR.map((e) => [new RegExp('(?<![A-Za-z])' + esc(e[0]) + '(?![A-Za-z])', 'g'), e[1]]);
  const EXA = window.UI_EXACT_AR || {};
  const exactAr = (s) => { const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/); const nums = []; const key = m[2].replace(/\s+/g, ' ').replace(/\d+(?:[.,]\d+)?/g, (x) => { nums.push(x); return '#'; }); const v = EXA[key]; if (v == null) return null; let k = 0; return m[1] + v.replace(/#/g, () => nums[k++]) + m[3]; };
  const toAr = (s) => { const ex = exactAr(s); if (ex != null) return ex; let o = s; ARX.forEach(([r, b]) => { o = o.replace(r, b); }); return o; };
  I.t = (s) => { if (typeof s !== 'string' || !s.trim()) return s; return lang === 'en' ? (AR_RX.test(s) ? toEn(s) : s) : toAr(s).replace(/[٠-٩]/g, (c) => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, (c) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)); };

  /* أرقام لاتينية فقط في كل الخانات: type=number/date يعرض أرقام المتصفح المحلية (عربية) فيتحول إلى نص لاتيني */
  const AD = '٠١٢٣٤٥٦٧٨٩', PD = '۰۱۲۳۴۵۶۷۸۹';
  const toLat = (v) => String(v).replace(/[٠-٩]/g, (c) => AD.indexOf(c)).replace(/[۰-۹]/g, (c) => PD.indexOf(c)).replace(/[٫]/g, '.').replace(/[٬،]/g, ',');
  function latin(el) {
    const t = el.getAttribute('type');
    if (t === 'number') { el.setAttribute('type', 'text'); el.setAttribute('inputmode', 'decimal'); el.setAttribute('dir', 'ltr'); el.setAttribute('autocomplete', 'off'); }
    else if (t === 'date') { el.setAttribute('type', 'text'); el.setAttribute('inputmode', 'numeric'); el.setAttribute('dir', 'ltr'); el.setAttribute('placeholder', 'YYYY-MM-DD'); el.setAttribute('maxlength', '10'); el.setAttribute('autocomplete', 'off'); }
    if (/[٠-٩۰-۹]/.test(el.value)) el.value = toLat(el.value);
  }
  document.addEventListener('input', (e) => { const t = e.target; if (t && t.tagName === 'INPUT' && /[٠-٩۰-۹٫٬]/.test(t.value)) { const p = t.selectionStart; t.value = toLat(t.value); try { t.setSelectionRange(p, p); } catch (x) {} } }, true);

  const memo = new WeakMap();
  const SKIP = 'script,style,textarea,#report,[data-noi18n],.rp-demo';
  const skipEl = (el) => !el || (el.closest && el.closest(SKIP));
  function node(n) {
    if (n.nodeType === 3) {
      const p = n.parentElement; if (skipEl(p)) return;
      const m = memo.get(n); let orig = n.data;
      if (m && m.out === n.data) orig = m.orig;
      const out = I.t(orig);
      memo.set(n, { orig, out }); if (out !== n.data) n.data = out;
    } else if (n.nodeType === 1) {
      if (n.tagName === 'INPUT') latin(n);
      if (skipEl(n)) return;
      ['placeholder', 'title', 'alt', 'aria-label'].forEach((a) => {
        if (!n.hasAttribute(a)) return; const key = '_i18n_' + a; const cur = n.getAttribute(a);
        let orig = cur; if (n[key] && n[key].out === cur) orig = n[key].orig;
        const out = I.t(orig); n[key] = { orig, out }; if (out !== cur) n.setAttribute(a, out);
      });
      for (let c = n.firstChild; c; c = c.nextSibling) node(c);
    }
  }
  I.apply = (root) => {
    node(root || document.body);
    const t = document.querySelector('title'); if (t && t.firstChild) { node(t.firstChild.parentElement === t ? t.firstChild : t); }
  };
  function titleFix() { const t = document.querySelector('title'); if (!t) return; if (!t._o) t._o = t.textContent; t.textContent = I.t(t._o); }

  let obs;
  function observe() {
    obs = new MutationObserver((ms) => {
      ms.forEach((m) => {
        if (m.type === 'childList') m.addedNodes.forEach((n) => node(n));
        else if (m.type === 'characterData') node(m.target);
        else if (m.type === 'attributes') node(m.target);
      });
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'alt', 'aria-label'] });
  }

  I.set = (l) => {
    lang = l === 'en' ? 'en' : 'ar';
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
    if (document.body) { document.body.classList.toggle('lang-en', lang === 'en'); I.apply(document.body); const b = document.getElementById('langBtn'); if (b) { b.textContent = lang === 'en' ? 'العربية' : 'English'; b.setAttribute('aria-label', lang === 'en' ? 'التبديل إلى العربية' : 'Switch to English'); b.title = lang === 'en' ? 'Switch to Arabic' : 'التبديل إلى English'; } }
    titleFix();
    document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  };

  /* alert / confirm */
  const _alert = window.alert.bind(window), _confirm = window.confirm.bind(window);
  window.alert = (m) => _alert(I.t(String(m))); window.confirm = (m) => _confirm(I.t(String(m)));

  /* رسوم Chart.js: ترجمة العناوين والتسميات */
  function deep(o, d) { if (!o || typeof o !== 'object' || d > 8) return; Object.keys(o).forEach((k) => { const v = o[k]; if (typeof v === 'string') { if (k === 'label' || k === 'text' || k === 'content' || k === 'title') o[k] = I.t(v); } else if (Array.isArray(v)) { if (k === 'text') o[k] = v.map((x) => (typeof x === 'string' ? I.t(x) : x)); else if (k !== 'data') v.forEach((x) => deep(x, d + 1)); } else if (typeof v === 'object') deep(v, d + 1); }); }
  I.chartCfg = (cfg) => { deep(cfg, 0); return cfg; };
  if (window.C && window.C.chart) { const old = window.C.chart; window.C.chart = (id, cfg) => old(id, id === 'rpChart' ? cfg : I.chartCfg(cfg)); }

  if (window.Chart && window.Chart.defaults) window.Chart.defaults.locale = 'en-US'; /* أرقام لاتينية في الرسوم دائما */
  document.addEventListener('DOMContentLoaded', () => {
    let top = document.querySelector('header.top');
    if (!top) { top = document.createElement('header'); top.className = 'top'; top.innerHTML = '<span style="flex:1"></span>'; document.body.insertBefore(top, document.body.firstChild); }
    const b = document.createElement('button'); b.id = 'langBtn'; b.type = 'button'; b.className = 'btn langbtn'; b.setAttribute('data-noi18n', '');
    b.addEventListener('click', () => I.set(lang === 'en' ? 'ar' : 'en'));
    top.appendChild(b);
    observe();
    I.set(lang);
  });
  /* اتجاه الصفحة مبكرا لتفادي الوميض */
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
})();
