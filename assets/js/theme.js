/* theme.js - ثيمات ألوان المنصة. الاختيار يُحفظ في localStorage (plate-theme) مثل زر اللغة.
   الثيم الافتراضي "blue" هو الشكل الحالي؛ باقي الثيمات تغيّر متغيرات الألوان فقط دون المساس بأي رقم أو معادلة. */
(function () {
  const KEY = 'plate-theme';
  const THEMES = [
    ['blue', 'أزرق / Blue'],
    ['green', 'أخضر / Green'],
    ['violet', 'بنفسجي / Violet'],
    ['burgundy', 'عنابي / Burgundy']
  ];
  let theme = 'blue';
  try { const t = localStorage.getItem(KEY); if (THEMES.some((x) => x[0] === t)) theme = t; } catch (e) {}
  function apply() {
    if (theme === 'blue') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', theme);
    const s = document.getElementById('themeSel'); if (s) s.value = theme;
  }
  window.THEME = {
    get: () => theme,
    set: (t) => {
      if (!THEMES.some((x) => x[0] === t)) return;
      theme = t;
      try { localStorage.setItem(KEY, theme); } catch (e) {}
      apply();
    }
  };
  document.addEventListener('DOMContentLoaded', () => {
    let top = document.querySelector('header.top');
    if (!top) { top = document.createElement('header'); top.className = 'top'; top.innerHTML = '<span style="flex:1"></span>'; document.body.insertBefore(top, document.body.firstChild); }
    const s = document.createElement('select');
    s.id = 'themeSel'; s.className = 'themesel'; s.setAttribute('data-noi18n', '');
    s.title = 'لون المنصة / Theme'; s.setAttribute('aria-label', 'لون المنصة / Theme');
    THEMES.forEach(([v, l]) => { const o = document.createElement('option'); o.value = v; o.textContent = l; s.appendChild(o); });
    s.value = theme;
    s.addEventListener('change', () => window.THEME.set(s.value));
    top.appendChild(s);
    apply();
  });
  apply(); /* تطبيق مبكر على <html> لتفادي الوميض */
})();
