// v4「豎琴問答」的互動：索引頁的搜尋（支援 ?q=）、文章頁的目錄與「回到目錄」。
(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const wide = window.matchMedia('(min-width: 1100px)');

  /* ── 索引頁：搜尋。比對每一列的標題＋分類＋一行說明；多個字用空白隔開＝都要有 ── */
  const input = $('[data-q-input]');
  if (input) {
    const rows = $$('.kq-row'), groups = $$('[data-group]'), hide = $$('[data-q-hide]');
    const status = $('[data-q-status]'), none = $('[data-q-none]'), form = $('[data-find]');
    const apply = (push) => {
      const q = input.value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean);
      let n = 0;
      rows.forEach((r) => { const ok = words.every((w) => (r.dataset.q || '').includes(w)); r.hidden = !ok; if (ok) n++; });
      groups.forEach((g) => { g.hidden = !$$('.kq-row', g).some((r) => !r.hidden); });
      hide.forEach((el) => { el.hidden = !!q; });
      $$('.kq-clear').forEach((b) => { b.hidden = !q; });
      status.hidden = !q || !n;
      if (q && n) status.textContent = '「' + input.value.trim() + '」找到 ' + n + ' 篇';
      none.hidden = !(q && !n);
      d.body.classList.toggle('kq-searching', !!q);
      if (push) { const u = new URL(location.href); if (q) u.searchParams.set('q', input.value.trim()); else u.searchParams.delete('q'); history.replaceState(null, '', u); }
    };
    const first = new URLSearchParams(location.search).get('q');
    if (first) input.value = first;
    apply(false);
    input.addEventListener('input', () => apply(true));
    form.addEventListener('submit', (e) => { e.preventDefault(); apply(true); input.blur(); const t = status.hidden ? none : status; if (!t.hidden) t.scrollIntoView({ block: 'start' }); });
    d.addEventListener('click', (e) => { if (!e.target.closest('[data-q-clear]')) return; input.value = ''; apply(true); input.focus(); });
  }

  /* ── 文章頁：目錄。手機＝收合的一塊；寬螢幕＝搬到右邊固定的欄位並展開 ── */
  const toc = $('[data-toc]'), body = $('[data-article]');
  if (toc && body) {
    const home = d.createComment('toc'), side = $('[data-side-toc]');
    toc.before(home);
    const place = () => { if (wide.matches && side) { side.appendChild(toc); toc.open = true; } else { home.after(toc); toc.open = false; } };
    place(); wide.addEventListener('change', place);
    const links = $$('a', toc);
    // 手機點了目錄的某一段：收起目錄再跳過去
    toc.addEventListener('click', (e) => {
      const a = e.target.closest('a'); if (!a || wide.matches) return;
      const t = d.getElementById(a.getAttribute('href').slice(1)); if (!t) return;
      e.preventDefault(); toc.open = false; t.scrollIntoView({ block: 'start' }); history.replaceState(null, '', a.getAttribute('href'));
    });
    // 寬螢幕的目錄一直展開：不讓點標題把它收起來
    toc.addEventListener('toggle', () => { if (wide.matches && !toc.open) toc.open = true; });
    // 「回到目錄」：加在每一段的結尾（執行時才加，不在原始 HTML 裡）。寬螢幕目錄一直看得到，用 CSS 藏起來
    const heads = $$('h2[id]', body);
    const up = () => { const p = d.createElement('p'); p.className = 'kn-up'; p.innerHTML = '<a href="#toc" data-up>回到目錄</a>'; return p; };
    heads.slice(1).forEach((h) => { let box = h; while (box.parentElement !== body) box = box.parentElement; box.before(up()); });
    body.appendChild(up());
    d.addEventListener('click', (e) => {
      if (!e.target.closest('[data-up]')) return;
      e.preventDefault(); toc.open = true; toc.scrollIntoView({ block: 'start' }); const s = $('summary', toc); if (s) s.focus({ preventScroll: true });
    });
    // 讀到哪一段：目錄上標出來
    const paint = () => { let cur = null; heads.forEach((h) => { if (h.getBoundingClientRect().top < 160) cur = h.id; }); links.forEach((a) => { if (a.getAttribute('href') === '#' + cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
    let tick = 0; window.addEventListener('scroll', () => { if (tick) return; tick = requestAnimationFrame(() => { tick = 0; paint(); }); }, { passive: true });
    paint();
  }

  // 文章頁：頁邊的小畫（寬螢幕時正文右邊有一條空白紙面）。對齊第 2、5、8 段的標題；那一段不存在、或放不下，就不放。
  // 小畫在 .art-body 外面（.kn-marg），這裡只算位置，不動正文
  const marg = $$('[data-marg-i]'), main = $('.kn-main'), text = $('[data-article]');
  if (marg.length && text && main) {
    const roomy = window.matchMedia('(min-width: 1320px)'), AT = [1, 4, 7];
    const lay = () => {
      const hs = $$('h2[id]', text), top0 = main.getBoundingClientRect().top, end = text.getBoundingClientRect().bottom - top0;
      marg.forEach((m, i) => {
        const h = hs[AT[i]];
        if (!roomy.matches || !h) { m.hidden = true; return; }
        m.hidden = false;
        const y = Math.round(h.getBoundingClientRect().top - top0 + 8);
        if (y + m.offsetHeight > end || main.clientWidth - h.offsetWidth < m.offsetWidth + 28) { m.hidden = true; return; }
        if (m.style.top !== y + 'px') m.style.top = y + 'px';
      });
    };
    lay(); window.addEventListener('load', lay);
    if (roomy.addEventListener) roomy.addEventListener('change', lay);
    if ('ResizeObserver' in window) new ResizeObserver(lay).observe(text);
  }
})();
