// v4 /hopeharp-preview/salon/harps/ 的互動：三題選琴、換顏色、選兩台來比、目前看到哪一台（型號索引＋底部行動列）。
// 沒有 JavaScript 時：八台的內容、規格表、預設的兩台比較都已經在 HTML 裡，錨點照常運作。
(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  let DATA = []; try { DATA = JSON.parse($('#hp-data').textContent); } catch (e) {}
  const info = (k) => DATA.find((x) => x.key === k) || {};

  /* ── 三題選琴：三題都答完 ⇒ 依分數排序、套用老師的硬規則，顯示第一名＋第二選擇 ── */
  const form = $('[data-finder]');
  if (form) {
    let score, order;
    try { score = JSON.parse(form.dataset.score); order = JSON.parse(form.dataset.order); } catch (e) { score = null; }
    const box = $('#finder-result'), wait = $('[data-wait]', box), second = $('[data-second]', box);
    const link = $('[data-second-link]', box), price = $('[data-second-price]', box), picks = $$('[data-pick]', box);
    let shown = '';
    const update = () => {
      const fd = new FormData(form), ans = ['who', 'goal', 'carry'].map((k) => [k, fd.get(k)]);
      const left = ans.filter(([, v]) => !v).length;
      if (left) { if (left < 3) wait.textContent = wait.dataset.left.replace('{n}', left); return; }
      const total = (key) => ans.reduce((s, [k, v]) => s + ((score[k][v] || {})[key] || 0), 0);
      let ranked = order.map((key, i) => ({ key, i, s: total(key) })).sort((a, b) => b.s - a.s || a.i - b.i).map((r) => r.key);
      const who = fd.get('who'), goal = fd.get('goal');
      const toFront = (key) => { ranked = [key, ...ranked.filter((k) => k !== key)]; };
      const out = (score.notTopTwo || {})[who];
      if (out) ranked = [...ranked.filter((k) => !out.includes(k)), ...ranked.filter((k) => out.includes(k))];
      const only = (score.firstOnly || {})[who];
      if (only && !only.includes(ranked[0])) toFront(ranked.find((k) => only.includes(k)));
      const not = (score.notFirst || {})[who];
      if (not && not.includes(ranked[0])) toFront(ranked.find((k) => !not.includes(k)));
      const fix = (score.fixed || []).find((f) => f.who === who && f.goal === goal);
      if (fix) ranked = [...fix.top, ...ranked.filter((k) => !fix.top.includes(k))];
      const [best, next] = ranked;
      picks.forEach((p) => { p.hidden = p.dataset.pick !== best; });
      wait.hidden = true;
      const s2 = picks.find((p) => p.dataset.pick === next);
      second.hidden = !s2;
      if (s2) { link.textContent = s2.dataset.name; link.href = '#' + next; price.textContent = '・' + s2.dataset.price; }
      box.dataset.best = best; box.dataset.next = next || '';
      // 12/03 晚（老師）：結果直接標在那一台上（型號、上面的八台縮圖、型號索引），第二選擇標淺一點
      $$('[data-model]').forEach((a) => {
        const k = a.dataset.model, badge = $('[data-best-badge]', a), t = badge && $('[data-best-t]', badge);
        a.classList.toggle('is-best', k === best); a.classList.toggle('is-next', k === next);
        if (badge) { badge.hidden = k !== best && k !== next; if (t) t.textContent = k === best ? '三題選琴：老師建議這一台' : '三題選琴：也可以考慮'; }
      });
      $$('[data-strip-k]').forEach((li) => { li.classList.toggle('is-best', li.dataset.stripK === best); li.classList.toggle('is-next', li.dataset.stripK === next); });
      $$('[data-rail-k]').forEach((a) => a.classList.toggle('is-best', a.dataset.railK === best));
      // 手機：結果在題目下面，第一次出現時捲過去讓人看到
      if (!shown && box.getBoundingClientRect().top > d.documentElement.clientHeight - 200) box.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      shown = best;
    };
    if (score) form.addEventListener('change', update);
  }

  /* ── 換顏色：換大照片、顏色名稱，加入購物車時帶著顏色 ── */
  const bar = $('[data-bar]'), barAdd = bar && $('[data-bar-add]', bar), barLine = bar && $('[data-bar-line]', bar);
  const barName = bar && $('[data-bar-name]', bar), barPrice = bar && $('[data-bar-price]', bar), barLineT = bar && $('[data-bar-line-t]', bar);
  let current = '';
  const colourOf = (art) => { const b = $('[role=radio][aria-checked=true]', art); return b ? b.dataset.name : ''; };
  function paintBar(art) {
    if (!bar) return;
    if (!art) {
      barName.textContent = barName.dataset.default; barPrice.textContent = barPrice.dataset.default;
      barAdd.hidden = true; barLine.hidden = false; barLineT.textContent = barLineT.dataset.default; return;
    }
    const x = info(art.dataset.model), col = colourOf(art);
    barName.textContent = art.dataset.name; barPrice.textContent = art.dataset.price + (col ? '・' + col : '');
    if (x.inStore || !x.sku) { barAdd.hidden = true; barLine.hidden = false; barLineT.textContent = barLineT.dataset.store; }
    else { barAdd.hidden = false; barLine.hidden = true; barAdd.setAttribute('data-add', x.sku); const sw = $('[role=radio][aria-checked=true]', art); if (col) { barAdd.dataset.color = col; if (sw && sw.dataset.thumb) barAdd.dataset.img = sw.dataset.thumb; } else { delete barAdd.dataset.color; delete barAdd.dataset.img; } }
  }
  d.addEventListener('click', (e) => {
    const b = e.target.closest('.hp-col-g [role=radio]'); if (!b) return;
    const art = b.closest('[data-model]'), img = $('[data-main]', art);
    $$('[role=radio]', art).forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    img.src = b.dataset.src; img.alt = art.dataset.name + '・' + b.dataset.name;
    $('[data-cname]', art).textContent = b.dataset.name;
    $$(`[data-add-k="${art.dataset.model}"]`).forEach((x) => { x.dataset.color = b.dataset.name; if (b.dataset.thumb) x.dataset.img = b.dataset.thumb; });
    const pc = $(`[data-pick="${art.dataset.model}"] [data-pick-col]`); if (pc) pc.textContent = b.dataset.name;
    if (current === art.dataset.model) paintBar(art);
  });
  d.addEventListener('keydown', (e) => {
    const b = e.target.closest && e.target.closest('.hp-col-g [role=radio]'); if (!b || !/^Arrow/.test(e.key)) return;
    const all = $$('[role=radio]', b.parentElement), i = all.indexOf(b) + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1);
    const n = all[(i + all.length) % all.length]; e.preventDefault(); n.focus(); n.click();
  });

  /* ── 手機：上面 8 台左右滑＋「上一台／下一台」按鈕與「第幾台／共幾台」（12/03 晚，ChatGPT：只靠露一角不夠直覺）── */
  const strip = $('[data-strip]'), nav = $('[data-strip-nav]');
  if (strip && nav) {
    const prev = $('[data-strip-prev]', nav), next = $('[data-strip-next]', nav), pos = $('[data-strip-pos]', nav), items = $$('li', strip);
    const step = () => (items[1] ? items[1].offsetLeft - items[0].offsetLeft : strip.clientWidth);
    const paintNav = () => {
      if (strip.scrollWidth <= strip.clientWidth + 4) { nav.hidden = true; return; }
      nav.hidden = false;
      const w = step(), first = Math.round(strip.scrollLeft / w), shown = Math.max(1, Math.floor((strip.clientWidth + 12) / w));
      const last = Math.min(items.length, first + shown);
      pos.textContent = `第 ${first + 1}${last > first + 1 ? '–' + last : ''} 台／共 ${items.length} 台`;
      prev.disabled = strip.scrollLeft <= 2; next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
    };
    const go = (dir) => strip.scrollBy({ left: dir * step(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    prev.addEventListener('click', () => go(-1)); next.addEventListener('click', () => go(1));
    let t = 0; strip.addEventListener('scroll', () => { if (!t) t = requestAnimationFrame(() => { t = 0; paintNav(); }); }, { passive: true });
    addEventListener('resize', paintNav); paintNav();
  }

  /* ── 目前看到哪一台：型號索引標出來，底部行動列換成這一台 ── */
  const arts = $$('[data-model]'), rail = $$('[data-rail-k]');
  const track = () => {
    const line = d.documentElement.clientHeight * 0.6; // 12/03 晚：原本 0.45，新一台的標題已經在畫面中間、底部列還是上一台 ⇒ 容易買錯
    let now = null;
    for (const a of arts) { const r = a.getBoundingClientRect(); if (r.top <= line && r.bottom > line * 0.6) now = a; }
    const k = now ? now.dataset.model : '';
    if (k === current) return;
    current = k;
    rail.forEach((a) => { if (a.dataset.railK === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    paintBar(now);
  };
  let tick = 0;
  const onScroll = () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; track(); }); };
  if (arts.length) { addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); addEventListener('load', track); track(); }

  /* ── 選兩台來比：值從下面那張完整規格表讀（同一份資料），不一樣的列標出來 ── */
  const two = $('[data-two]'), all = $('[data-all]');
  if (two && all) {
    const selA = $('[data-two-a]', two), selB = $('[data-two-b]', two), note = $('[data-two-n]', two);
    const heads = $$('thead th[data-k]', all), keys = heads.map((h) => h.dataset.k);
    const colOf = (k) => keys.indexOf(k);
    const head = (th, k) => { const h = heads[colOf(k)]; $('img', th).src = h.dataset.thumb; const a = $('a', th); a.textContent = h.dataset.name; a.href = '#' + k; };
    const paint = () => {
      const a = selA.value, b = selB.value, ia = colOf(a), ib = colOf(b);
      if (ia < 0 || ib < 0) return;
      head($('[data-two-h=a]', two), a); head($('[data-two-h=b]', two), b);
      let n = 0;
      $$('tbody tr', two).forEach((tr) => {
        const src = $(`tbody tr[data-f="${tr.dataset.f}"]`, all); if (!src) return;
        const ca = src.children[ia + 1], cb = src.children[ib + 1], tds = $$('td', tr);
        const copy = (to, from) => to.replaceChildren(...[...from.childNodes].map((x) => x.cloneNode(true)));
        copy(tds[0], ca); copy(tds[1], cb);
        const diff = ca.textContent.trim() !== cb.textContent.trim();
        tr.classList.toggle('is-diff', diff); $('th em', tr).textContent = diff ? '不一樣' : ''; if (diff) n++;
      });
      note.textContent = a === b ? '兩邊選了同一台。換一台，才看得出差別。' : `這兩台有 ${n} 項不一樣。`;
    };
    selA.addEventListener('change', paint); selB.addEventListener('change', paint);
    // 型號那一塊的「拿它跟別台比」：把這一台放進第一格
    d.addEventListener('click', (e) => {
      const l = e.target.closest('[data-cmp-with]'); if (!l) return;
      const k = l.dataset.cmpWith; if (selB.value === k) selB.value = selA.value; selA.value = k; paint();
    });
    paint();
  }
})();
