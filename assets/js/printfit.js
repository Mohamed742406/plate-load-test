/* printfit.js - توزيع صفحات التقرير المطبوع
   المشكلة: التقرير كان ينتهي بصفحة فيها جدول المطابقة والتوقيعات فقط وباقي الصفحة أبيض،
   لأن جدول المطابقة لا يُقسَّم فينزل كتلة واحدة إلى صفحة جديدة.
   الحل: نقيس كتل التقرير بعرض الطباعة، نوزّعها على الصفحات بحيث تكون كل صفحة مستغلة،
   ثم نطبّق التوزيع على نفس عناصر التقرير (بدون إعادة بناء) بفواصل صفحات وبقسّم جداول القراءات.
   لا يمس أي رقم أو حساب. تقارير ASTM توزّع صفحاتها بنفسها. */
(function () {
  const Z = 0.92;                       /* نفس تكبير الطباعة في report.css */
  const PW_MM = 190, PH_MM = 281;       /* منطقة الطباعة داخل @page rpt */
  const mm2px = (v) => (v * 96) / 25.4;
  const PAGE = mm2px(PH_MM);            /* ارتفاع محتوى صفحة A4 داخل الهوامش */
  const CAP = PAGE * 0.95;              /* سقف التعبئة بهامش أمان */
  const LAST_MIN = 0.45;                /* أقل امتلاء مقبول للصفحة الأخيرة */
  const PREV_MIN = 0.50;                /* ولا نُفرغ الصفحة السابقة تحت هذا الحد */

  const setBreak = (el, on) => {
    el.style.setProperty('break-before', on ? 'page' : 'auto', 'important');
    el.style.setProperty('page-break-before', on ? 'always' : 'auto', 'important');
  };

  /* 1) القياس: نسخة خفية بعرض الطباعة، ترجع وحدات (كتل + جداول) بمساراتها في شجرة التقرير */
  function measure(report, zoom) {
    const Z2 = zoom || Z;
    const host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;left:-40000px;top:0;width:' + PW_MM + 'mm;visibility:hidden;pointer-events:none;';
    document.body.appendChild(host);
    const clone = report.cloneNode(true);
    clone.removeAttribute('id');
    clone.style.cssText = 'display:block;width:100%;height:auto;min-height:0;max-height:none;margin:0;padding:0;border:0;box-shadow:none;background:#fff;zoom:' + Z2 + ';';
    host.appendChild(clone);
    Array.prototype.forEach.call(clone.querySelectorAll('.rp-sig'), (s) => { s.style.marginTop = '6px'; s.style.paddingTop = '12px'; });
    const hOf = (el) => el.getBoundingClientRect().height;

    const units = [];
    const walk = (parent, path) => {
      Array.prototype.forEach.call(parent.children, (c, idx) => {
        const p = path.concat(idx);
        if (c.tagName === 'TABLE') { units.push({ kind: 'table', path: p }); return; }
        if (c.querySelector && c.querySelector('table')) { walk(c, p); return; }
        units.push({ kind: 'block', path: p, h: 0 });
      });
    };
    walk(clone, []);

    /* قياس الوحدات من نسخة القياس */
    const at = (path) => path.reduce((n, i) => (n ? n.children[i] : null), clone);
    units.forEach((u) => {
      u.el = at(u.path);
      if (u.kind === 'block') { u.h = hOf(u.el); return; }
      const rows = [];
      Array.prototype.forEach.call(u.el.tBodies, (b) => { Array.prototype.forEach.call(b.rows, (r) => rows.push(r)); });
      u.rows = rows.map((r) => hOf(r));
      u.theadH = u.el.tHead ? hOf(u.el.tHead) : 0;
      u.prefix = []; u.prefixH = 0;
    });

    /* أشرطة الأقسام وعناوين الجداول الصغيرة تبقى ملتصقة بالجدول الذي يليها */
    const out = [];
    for (let i = units.length - 1; i >= 0; i--) {
      const u = units[i], nxt = out[0];
      const glue = u.kind === 'block' && nxt && nxt.kind === 'table' && u.h < 90 && !u.el.classList.contains('rp-chart') && nxt.prefix.length < 3;
      if (glue) { nxt.prefix.unshift(u); nxt.prefixH += u.h; continue; }
      out.unshift(u);
    }
    host.remove();
    return out;
  }

  /* 1ب) درجات ضغط متدرجة: رسم أصغر وحشو أضيق، من الأخف إلى الأشد */
  const DENSE = [
    { chart: 0.85, pad: '1px 4px', lh: '1.25', spad: '1px 3px', slh: '1.18', sec: '1px 8px', secm: '3px 0 2px' },
    { chart: 0.72, pad: '0 4px', lh: '1.18', spad: '0 3px', slh: '1.14', sec: '1px 8px', secm: '3px 0 2px' },
    { chart: 0.60, pad: '0 4px', lh: '1.14', spad: '0 3px', slh: '1.10', sec: '0 8px', secm: '2px 0 2px' },
    { chart: 0.50, pad: '0 3px', lh: '1.10', spad: '0 3px', slh: '1.08', sec: '0 8px', secm: '2px 0 2px' }
  ];
  function applyDense(root, lv) {
    const set = (el, prop, v) => { if (v == null) el.style.removeProperty(prop); else el.style.setProperty(prop, v, 'important'); };
    Array.prototype.forEach.call(root.querySelectorAll('.rp-chart'), (c) => set(c, 'zoom', lv ? String(lv.chart) : null));
    Array.prototype.forEach.call(root.querySelectorAll('table.rp-t th, table.rp-t td'), (c) => {
      const small = c.closest('table.rp-t.small') || c.closest('table.rp-t.chk');
      set(c, 'padding', lv ? (small ? lv.spad : lv.pad) : null);
      set(c, 'line-height', lv ? (small ? lv.slh : lv.lh) : null);
    });
    Array.prototype.forEach.call(root.querySelectorAll('.rp-sec'), (c) => { set(c, 'padding', lv ? lv.sec : null); set(c, 'margin', lv ? lv.secm : null); });
    Array.prototype.forEach.call(root.querySelectorAll('.rp-demo'), (c) => { set(c, 'padding', lv ? '1px' : null); set(c, 'margin-bottom', lv ? '3px' : null); });
    Array.prototype.forEach.call(root.querySelectorAll('.rp-head'), (c) => { set(c, 'padding-bottom', lv ? '3px' : null); set(c, 'margin-bottom', lv ? '4px' : null); });
    Array.prototype.forEach.call(root.querySelectorAll('.rp-notes'), (c) => { set(c, 'padding', lv ? '2px 6px' : null); set(c, 'margin-bottom', lv ? '3px' : null); });
    Array.prototype.forEach.call(root.querySelectorAll('.rp-sig'), (c) => { set(c, 'padding-top', lv ? '6px' : null); set(c, 'margin-top', lv ? '4px' : null); });
    Array.prototype.forEach.call(root.querySelectorAll('.rp-foot'), (c) => { set(c, 'margin-top', lv ? '4px' : null); });
  }

  /* 2) التوزيع: تعبئة بسقف معيّن، ثم أقل عدد صفحات، ثم أنسب سقف يجعل الصفحات متقاربة */
  function packWith(units, cap) {
    const pages = [{ atoms: [], used: 0 }];
    let page = pages[0];
    const cost = (pg, u, i) => {
      if (u.kind === 'block') return u.h;
      const p = pg.atoms[pg.atoms.length - 1];
      const same = p && p.unit === u;
      return u.rows[i] + (same ? 0 : u.theadH + (i === 0 ? u.prefixH : 0));
    };
    units.forEach((u) => {
      if (u.kind === 'block') {
        if (page.used + u.h > cap && page.atoms.length) { page = { atoms: [], used: 0 }; pages.push(page); }
        page.atoms.push({ unit: u }); page.used += u.h;
        return;
      }
      if (u.rows.length < 16) {            /* الجداول القصيرة لا تُقسم: تنزل كاملة للصفحة التالية */
        const h = u.theadH + u.prefixH + u.rows.reduce((a, b) => a + b, 0);
        if (page.used + h > cap && page.atoms.length) { page = { atoms: [], used: 0 }; pages.push(page); }
        u.rows.forEach((r, i) => page.atoms.push({ unit: u, i }));
        page.used += h;
        return;
      }
      for (let i = 0; i < u.rows.length; i++) {
        let c = cost(page, u, i);
        if (page.used + c > cap && page.atoms.length) { page = { atoms: [], used: 0 }; pages.push(page); c = cost(page, u, i); }
        page.atoms.push({ unit: u, i }); page.used += c;
      }
    });
    return pages;
  }

  const recalc = (pg) => {
    let used = 0;
    pg.atoms.forEach((a, idx) => {
      const u = a.unit;
      if (u.kind === 'block') { used += u.h; return; }
      const p = pg.atoms[idx - 1];
      used += u.rows[a.i] + ((p && p.unit === u) ? 0 : u.theadH + (a.i === 0 ? u.prefixH : 0));
    });
    pg.used = used;
    return pg;
  };

  const pack = (units) => packWith(units, CAP);

  /* أمان أخير: لو بقيت الصفحة الأخيرة فقيرة ننقل من نهاية الصفحة السابقة إلى أولها.
     الترتيب محفوظ دائما. الجداول الطويلة تُنقل صفا صفا، والقصيرة تُنقل كاملة. */
  function balance(pages) {
    if (pages.length < 2) return pages;
    const small = PAGE * 0.40, LONG_ROWS = 12;
    for (let guard = 0; guard < 400; guard++) {
      const last = pages[pages.length - 1], prev = pages[pages.length - 2];
      if (!last || !prev) break;
      if (last.used / PAGE >= LAST_MIN) break;
      const atom = prev.atoms[prev.atoms.length - 1];
      if (!atom) break;
      const u = atom.unit, first = last.atoms[0];
      let moved = null;
      if (u.kind === 'block') {
        if (u.h > small || last.used + u.h > CAP) break;
        if ((prev.used - u.h) / PAGE < PREV_MIN) break;
        moved = [prev.atoms.pop()];
      } else if (u.rows.length >= LONG_ROWS) {
        const c = u.rows[atom.i] + ((first && first.unit === u) ? 0 : u.theadH + (atom.i === 0 ? u.prefixH : 0));
        if (last.used + c > CAP) break;
        if ((prev.used - c) / PAGE < PREV_MIN) break;
        moved = [prev.atoms.pop()];
      } else {
        let k = prev.atoms.length - 1;
        while (k > 0 && prev.atoms[k - 1].unit === u) k--;
        moved = prev.atoms.slice(k);
        let c = 0;
        moved.forEach((g, idx) => { c += u.rows[g.i] + (idx === 0 ? ((first && first.unit === u) ? 0 : u.theadH) + (g.i === 0 ? u.prefixH : 0) : 0); });
        if (last.used + c > CAP) break;
        if ((prev.used - c) / PAGE < PREV_MIN) break;
        prev.atoms.length = k;
      }
      last.atoms = moved.concat(last.atoms);
      recalc(prev); recalc(last);
      if (!prev.atoms.length) pages.splice(pages.length - 2, 1);
    }
    return pages;
  }

  /* 3) التطبيق على نفس عناصر التقرير: فواصل صفحات + تقسيم جداول القراءات */
  function applyPlan(report, pages) {
    const resolve = (path) => { let n = report; for (let i = 0; i < path.length; i++) { n = n && n.children[path[i]]; } return n; };

    /* نحوّل مسارات القياس إلى عناصر حقيقية قبل أي تعديل */
    const nodeOf = new Map();
    pages.forEach((pg) => pg.atoms.forEach((a) => {
      const u = a.unit;
      if (!nodeOf.has(u)) nodeOf.set(u, resolve(u.path));
      if (u.kind === 'table' && !u.nodePrefix) u.nodePrefix = u.prefix.map((p) => resolve(p.path));
    }));

    /* أغلفة rp-keep كانت تمنع التقسيم */
    Array.prototype.forEach.call(report.querySelectorAll('.rp-keep'), (k) => k.style.setProperty('break-inside', 'auto', 'important'));

    const segs = new Map();
    pages.forEach((pg, pi) => {
      let i = 0;
      while (i < pg.atoms.length) {
        const a = pg.atoms[i], u = a.unit;
        if (u.kind === 'block') {
          const el = nodeOf.get(u);
          if (el) setBreak(el, i === 0 && pi > 0);
          i++; continue;
        }
        let j = i;
        while (j + 1 < pg.atoms.length && pg.atoms[j + 1].unit === u) j++;
        const list = segs.get(u) || [];
        list.push({ from: pg.atoms[i].i, to: pg.atoms[j].i, brk: i === 0 && pi > 0 });
        segs.set(u, list);
        i = j + 1;
      }
    });

    segs.forEach((list, u) => {
      const table = nodeOf.get(u);
      if (!table || !table.parentNode) return;
      /* نكسر قبل العنصر الكتلي الذي يحمل عنوان الجدول (b مضمّنة فلا تقبل break-before) */
      const breakCarrier = () => {
        let el = u.nodePrefix && u.nodePrefix[0];
        if (!el) return null;
        while (el && el !== table && getComputedStyle(el).display === 'inline' && el.parentElement && el.parentElement.querySelectorAll('table').length === 1) el = el.parentElement;
        return el && el !== table ? el : null;
      };
      if (list.length === 1 && list[0].from === 0 && list[0].to === u.rows.length - 1) {
        if (list[0].brk && u.nodePrefix.length) {
          const car = breakCarrier();
          if (car) { setBreak(car, true); setBreak(table, false); } else { setBreak(table, true); }
        } else setBreak(table, list[0].brk);
        return;
      }
      const rows = [];
      Array.prototype.forEach.call(table.tBodies, (b) => { Array.prototype.forEach.call(b.rows, (r) => rows.push(r)); });
      const parts = list.map((sg) => {
        const t = table.cloneNode(false);
        t.style.setProperty('break-inside', 'auto', 'important');
        if (table.tHead) t.appendChild(table.tHead.cloneNode(true));
        const tb = document.createElement('tbody');
        for (let k = sg.from; k <= sg.to && k < rows.length; k++) tb.appendChild(rows[k]);
        t.appendChild(tb);
        setBreak(t, sg.brk);
        return t;
      });
      const parent = table.parentNode;
      parts.forEach((p) => parent.insertBefore(p, table));
      parent.removeChild(table);
      if (list[0].brk && u.nodePrefix.length) { const car = breakCarrier(); if (car) { setBreak(car, true); setBreak(parts[0], false); } }
    });
  }

  window.PF = {
    /* يعيد مصفوفة امتلاء الصفحات (0..1) عند إعادة التوزيع، أو null لو التقرير صفحة واحدة */
    apply(report) {
      if (!report || report.dataset.pfDone === '1') return null;
      report.dataset.pfDone = '1';
      if (report.querySelector('.ap-wrap')) return null;   /* ASTM: توزيع صفحات يدوي */
      /* شبكات الجداول الصغيرة (rp-3) تُعرض كبلوك عادي حتى تُقسَّم مع عناوينها بشكل صحيح */
      Array.prototype.forEach.call(report.querySelectorAll('div, section'), (c) => {
        const d = getComputedStyle(c).display;
        if ((d === 'grid' || d === 'flex') && c.querySelector('table')) c.style.setProperty('display', 'block', 'important');
      });

      let units;
      try { units = measure(report, Z); } catch (e) { return null; }
      if (!units.length) return null;
      const total = (us) => us.reduce((s, u) => s + (u.kind === 'block' ? u.h : u.theadH + u.prefixH + u.rows.reduce((a, b) => a + b, 0)), 0);
      window.PF.lastTotal = Math.round((total(units) / PAGE) * 100);

      /* تقرير قريب من صفحة واحدة: نجرّب درجات ضغط من الأخف للأشد حتى يدخل في صفحة */
      if (total(units) > CAP && total(units) <= PAGE * 1.15) {
        let best = null;
        for (const lv of DENSE) {
          applyDense(report, lv);
          let us = null;
          try { us = measure(report, Z); } catch (e) { us = null; }
          if (!us) break;
          if (total(us) <= CAP) { best = { lv, us }; break; }
        }
        if (best) { units = best.us; report.dataset.pfDense = String(DENSE.indexOf(best.lv) + 1); window.PF.lastDense = DENSE.indexOf(best.lv) + 1; }
        else { applyDense(report, null); try { units = measure(report, Z); } catch (e) { return null; } }
        window.PF.lastTotalDense = Math.round((total(units) / PAGE) * 100);
      }

      window.PF.lastUnits = units.map((u) => ({ k: u.kind, p: u.path.join('.'), c: (u.el.className || u.el.tagName) + '', h: Math.round(u.h || 0), r: u.rows ? u.rows.length : 0, ph: Math.round(u.prefixH || 0) }));
      const pages = pack(units);
      if (pages.length > 1) { try { applyPlan(report, pages); } catch (e) { return null; } }
      window.PF.lastPlan = pages.map((pg) => ({ used: Math.round(pg.used / PAGE * 100), atoms: pg.atoms.map((a) => (a.unit.kind === 'block' ? 'B:' + (a.unit.el.className || a.unit.el.tagName) + ':' + Math.round(a.unit.h) : 'R' + a.i + '/' + a.unit.rows.length)) }));
      const fills = pages.map((p) => Math.round((p.used / PAGE) * 100) / 100);
      report.dataset.pfPages = fills.join(',');
      return fills;
    }
  };
})();
