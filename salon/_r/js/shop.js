// /hopeharp-preview/salon/shop/ 專用（v4）：分類（手機＝下拉、桌機＝文字分頁）、搜尋、選顏色、加入購物車、#p-<貨號> 深連結、?paid=1、即時同步。
// 購物車本身（儲存、抽屜、結帳）在 cart.js。
// 藏東西的四種方式互不干擾：搜尋＝.sh-out（列）、分類＝.sh-off（段）、後台下架＝hidden 屬性、豎琴弦數篩選＝.sh-xs（列）。
// 排序（12/03 晚）只在瀏覽器裡搬動每一類裡的列；HTML 原本的順序不變（結構化資料的 ItemList 照原順序）。
(() => {
  const d = document;
  const $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const Cart = window.HHCart;
  let DATA = {}; try { DATA = JSON.parse($('#hh-shop-data').textContent); } catch {}
  const LINE = DATA.line || 'https://line.me/ti/p/~pianoaaa';
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const keep = (s) => esc(s).replace(/Hope Harp希望豎琴|賴薇伊|Hope Harp/g, (n) => `<span class="nw">${n}</span>`);
  const ntd = (n) => 'NT$' + Number(n).toLocaleString('en-US');
  const LINE_IC = '<svg class="ic" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.2.9c0 .3-.2 1 .9.5s6-3.5 8.2-6.1C21.4 14 22 12.6 22 11c0-4.4-4.5-8-10-8z"/></svg>';

  // ── 付款完成回來 ──
  if (Cart && Cart.justPaid) { const pb = $('[data-paid]'); if (pb) { pb.hidden = false; pb.tabIndex = -1; } }

  const secs = $$('[data-cat]'), tabs = $$('[data-tab]'), sel = $('[data-cat-select]'), bar = $('.sh-bar'), list = $('#shop');
  const form = $('[data-find]'), q = $('[data-find-q]'), found = $('[data-found]'), foundT = $('[data-found-t]'), none = $('[data-none]'), all = $('[data-find-all]');
  const cats = secs.map((s) => s.dataset.cat);
  let current = 'all', query = '';

  // ── 搜尋：名稱、說明、貨號、分類的字都算；多個字要全部符合 ──
  const norm = (t) => String(t || '').normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
  const rowText = (el) => norm([el.dataset.sku || '', el.closest('[data-cat]').dataset.words || '', $('.sh-txt', el).textContent].join(' '));
  function apply() {
    const terms = query ? query.split(' ') : [], on = terms.length > 0;
    let n = 0, nAll = 0;
    secs.forEach((sec) => {
      let k = 0;
      $$('.pc', sec).forEach((el) => {
        const hit = !on || (() => { const t = rowText(el); return terms.every((w) => t.includes(w)); })();
        el.classList.toggle('sh-out', !hit);
        if (hit && !el.hidden && !el.classList.contains('sh-xs')) k++;
      });
      sec.classList.toggle('sh-empty', on && !k);
      nAll += k; if (!sec.classList.contains('sh-off')) n += k;
    });
    if (foundT) { const msg = on ? `「${q.value.trim()}」找到 ${n} 項` : ''; if (foundT.textContent !== msg) foundT.textContent = msg; }
    if (found) found.hidden = !on || !n;
    if (none) none.hidden = !on || n > 0;
    if (all) all.hidden = !(on && !n && current !== 'all' && nAll > 0);
    const x = form && $('[data-find-clear]', form); if (x) x.hidden = !(q && q.value);
  }
  function clearFind(focus) {
    if (!q || (!query && !q.value)) return;
    q.value = ''; query = ''; apply();
    if (focus) q.focus();
  }
  const top = () => list.getBoundingClientRect().top + scrollY - (bar ? bar.offsetHeight : 0) - ($('.hd') ? $('.hd').offsetHeight : 64) + 2;
  const go = (y) => scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });

  // ── 分類 ──
  function pick(cat, { scroll = true, hash = true } = {}) {
    if (cat !== 'all' && !cats.includes(cat)) cat = 'all';
    current = cat;
    tabs.forEach((a) => { if (a.dataset.tab === cat) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    secs.forEach((s) => s.classList.toggle('sh-off', cat !== 'all' && s.dataset.cat !== cat));
    if (sel) sel.value = cat;
    apply();
    if (hash) try { history.replaceState(null, '', location.pathname + location.search + (cat === 'all' ? '' : '#' + cat)); } catch {}
    if (scroll && (cat !== 'all' || scrollY > top())) go(top());
  }
  tabs.forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); pick(a.dataset.tab); }));
  if (sel) sel.addEventListener('change', () => pick(sel.value));
  if (form && q) {
    const run = () => { query = norm(q.value); apply(); };
    q.addEventListener('input', run);
    form.addEventListener('submit', (e) => { e.preventDefault(); run(); if (!query) return; q.blur(); go(top()); });
    $$('[data-find-clear]').forEach((b) => b.addEventListener('click', () => clearFind(!!b.closest('[data-find]'))));
    if (all) all.addEventListener('click', () => pick('all', { scroll: false }));
    if (q.value) run(); // 按「上一頁」回來，瀏覽器會把字留在欄位裡
  }

  // ── 選顏色：換那一列的照片；加入購物車時把顏色（與那個顏色的照片）帶進去 ──
  d.addEventListener('change', (e) => {
    const s = e.target.closest && e.target.closest('[data-colour]'); if (!s) return;
    const row = s.closest('.pc'), im = row && $('.pc-pic img', row), o = s.selectedOptions[0];
    if (im) { if (!im.dataset.src0) im.dataset.src0 = im.getAttribute('src'); im.src = (o && o.dataset.img) || im.dataset.src0; }
  });

  // ── 加入購物車（這一頁自己處理 data-buy；按鈕字變成「已加入」）──
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-buy]');
    if (b) {
      if (!Cart) return;
      const row = b.closest('.pc'), s = row && $('[data-colour]', row), o = s && s.value ? s.selectedOptions[0] : null;
      const lab = $('span', b); if (!b._t0) b._t0 = lab.textContent;
      Cart.add(b.dataset.buy, 1, o ? { color: o.value, img: o.dataset.img || '' } : {}).then((ok) => {
        if (!ok) return;
        b.classList.add('added'); lab.textContent = '已加入購物車';
        clearTimeout(b._tm); b._tm = setTimeout(() => { b.classList.remove('added'); lab.textContent = b._t0; }, 1800);
      });
      return;
    }
    // 商品名稱（不是豎琴的）連到自己：展開這一列的照片／檔案清單
    const a = e.target.closest('.pc-name a[href^="#p-"]');
    if (a) { e.preventDefault(); const det = $('.sh-more', a.closest('.pc')); if (det) det.open = !det.open; }
  });

  // ── 網址的 #：#p-<貨號> ⇒ 拿掉搜尋與分類、捲到那一列、展開、亮一下；#harp／#book… ⇒ 只看那一類 ──
  function fromHash(first) {
    let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch {}
    if (!h || h === 'cart') return;
    if (h === 'shop') { pick('all', { scroll: !first, hash: false }); return; }
    if (cats.includes(h)) { pick(h, { scroll: true, hash: false }); return; }
    const el = h.startsWith('p-') && d.getElementById(h);
    if (!el || !el.classList.contains('pc')) return;
    clearFind();
    if (el.closest('[data-cat]').classList.contains('sh-off')) pick('all', { scroll: false, hash: false });
    const det = $('.sh-more', el); if (det) det.open = true;
    el.scrollIntoView({ block: 'center', behavior: first || reduce ? 'auto' : 'smooth' });
    el.classList.remove('sh-hl'); void el.offsetWidth; el.classList.add('sh-hl');
    setTimeout(() => el.classList.remove('sh-hl'), 4000);
  }
  addEventListener('hashchange', () => fromHash(false));
  if (location.hash) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    requestAnimationFrame(() => fromHash(true));
  }

  // ── 排序：依價格（即時同步後的價格優先），課程不動；選「老師推薦的順序」就回到原本的順序 ──
  const sortSel = $('[data-sort]'), sortWrap = $('[data-sort-wrap]');
  $$('.sh-list').forEach((l) => $$(':scope > .pc', l).forEach((el, i) => { el.dataset.i = i; }));
  const priceOf = (el) => { const c = Cart && Cart.catalog && Cart.catalog(el.dataset.sku); const n = c && c.p > 0 ? c.p : +el.dataset.price; return n > 0 ? n : Infinity; };
  function sortRows() {
    const how = sortSel ? sortSel.value : '';
    $$('.sh-list').forEach((l) => {
      if (l.closest('[data-cat="course"]')) return;
      const rows = $$(':scope > .pc', l);
      rows.sort((a, b) => (how === 'asc' ? priceOf(a) - priceOf(b) : how === 'desc' ? priceOf(b) - priceOf(a) : 0) || a.dataset.i - b.dataset.i);
      rows.forEach((el) => l.appendChild(el));
    });
  }
  if (sortSel && sortWrap) { sortWrap.hidden = false; sortSel.addEventListener('change', sortRows); }

  // ── 豎琴依弦數篩選（按鈕上的弦數清單＝data-str）──
  const strTools = $('[data-strtools]');
  if (strTools) {
    strTools.hidden = false;
    strTools.addEventListener('click', (e) => {
      const b = e.target.closest('[data-str]'); if (!b) return;
      const want = b.dataset.str === 'all' ? null : b.dataset.str.split(',');
      $$('[data-str]', strTools).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      $$('.pc[data-strings]').forEach((el) => el.classList.toggle('sh-xs', !!want && !want.includes(el.dataset.strings)));
      apply();
    });
  }

  // ── 即時資料（cart.js 從後台抓到、已經檢查過數字與網址）⇒ 蓋過每一列的底稿 ──
  // 文字一律 esc／keep 後才放進 HTML；後台下架的整列藏起來（hidden）、賣完的按鈕換成 LINE 詢問。
  addEventListener('hh-live', () => {
    if (!Cart) return;
    $$('.pc[data-sku]').forEach((el) => {
      const sku = el.dataset.sku, c = Cart.catalog(sku); if (!c) return; // 課程不在目錄裡
      if (c.gone) { el.hidden = true; return; }
      const L = c.live || {};
      const nm = $('.pc-name a', el); if (nm) nm.innerHTML = keep(c.n);
      const pr = $('.pc-price', el);
      if (pr) {
        const tag = $('.tag', pr), tagHtml = c.lp ? (tag ? tag.outerHTML : '') : '';
        pr.innerHTML = `${tagHtml}<span class="price">${ntd(c.p)}</span>${c.lp ? `<s class="price-was">原價 ${ntd(c.lp)}</s>` : ''}`;
      }
      // 優惠那一行與照片上的標籤：後台拿掉原價 ⇒ 一起收起來；價格變了 ⇒ 重算省多少
      const promo = $('[data-promo]', el), rib = $('.sh-ribbon', el);
      if (promo) { promo.hidden = !(c.lp > c.p); const sv = $('[data-save]', promo); if (sv && c.lp > c.p) sv.textContent = '比原價省 ' + ntd(c.lp - c.p); }
      if (rib) rib.hidden = !(c.lp > c.p);
      const coloured = el.hasAttribute('data-coloured'); // 分顏色的型號照片（建置時對好顏色）保留底稿；其他照後台
      const sm = $('.pc-sum', el); if (sm && L.summary) sm.innerHTML = keep(L.summary);
      const im = $('.pc-pic img', el);
      if (im && !coloured && L.images && L.images.length) {
        if (im.getAttribute('src') !== L.images[0]) im.src = L.images[0];
        const rail = $('[data-pics]', el);
        if (rail) rail.innerHTML = L.images.slice(1).map((src) => `<img src="${esc(src)}" width="240" height="320" alt="${esc(c.n)}" loading="lazy">`).join('');
      }
      const soldOut = c.st === 0, st = $('[data-stock]', el);
      if (st && !/現場/.test(st.textContent)) { const t = soldOut ? '已售完' : c.st != null && c.st <= 3 ? `只剩 ${c.st} 件` : ''; st.textContent = t; st.hidden = !t; }
      const buy = $('[data-buy]', el);
      if (buy && (c.ok === false || soldOut)) {
        const a = d.createElement('a');
        a.className = 'btn btn-line pc-add'; a.href = LINE; a.rel = 'noopener';
        a.innerHTML = LINE_IC + `<span>${soldOut ? '已售完・用 LINE 詢問' : '用 LINE 詢問'}</span>`;
        buy.replaceWith(a);
        const col = $('.sh-col', el); if (col) col.hidden = true;
      }
    });
    apply(); // 名稱、上下架變了 ⇒ 搜尋結果與件數跟著更新
    if (sortSel && sortSel.value) sortRows(); // 價格變了 ⇒ 排序跟著更新
  });
})();
