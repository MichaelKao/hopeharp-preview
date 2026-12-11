// v5 晨光沙龍：全站共用的小互動（2026-12-11）。沒有 JavaScript 時頁面內容全部照常看得到、按得到。
//  1. 頁首：捲動後加細影；「選一台琴／學豎琴」下拉（按鈕開合、滑鼠移入也開、Esc 關）
//  2. 手機只留一條固定列：頁面的購買／預約列（[data-bar]）出現時，底部快捷列收起來（body.bar-on）
//  3. 互動追蹤：事件一律先放進 window.dataLayer（GA4 的格式）；沒有 GA4 評估 ID 就不載入任何外部程式（老師還沒給，報價文件資料第 12 項）
//  4. 來源：第一次進站帶的 utm_* 與前一頁，記在 sessionStorage（預約表單會一起帶給老師）
//  5. LINE 預填：老師的 LINE 是個人帳號，網址帶不進訊息 ⇒ 按下時先把一句話複製好，提示「到 LINE 貼上」再打開 LINE
//  6. 首頁章節琴弦導覽（[data-chapter]）
(() => {
  const d = document, de = d.documentElement, W = window;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 3. 追蹤 ── */
  W.dataLayer = W.dataLayer || [];
  const page = location.pathname;
  const track = (name, params) => { try { W.dataLayer.push(Object.assign({ event: name, page_path: page }, params || {})); } catch (e) {} };
  W.HHTrack = track;
  const GA = (d.querySelector('meta[name="hh-ga4"]') || {}).content || '';
  if (GA && /^G-[A-Z0-9]{4,}$/.test(GA) && !W.HH_PREVIEW) {
    const s = d.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA; d.head.appendChild(s);
    W.gtag = function () { W.dataLayer.push(arguments); }; W.gtag('js', new Date()); W.gtag('config', GA);
  }

  /* ── 4. 來源 ── */
  const SRC_KEY = (W.HH_STORAGE_PREFIX || '') + 'hh_src';
  try {
    if (!sessionStorage.getItem(SRC_KEY)) {
      const q = new URLSearchParams(location.search), src = {};
      const clean = (v) => String(v || '').replace(/[^\w.\-]/g, '').slice(0, 60); // 只留英數、底線、點、減號
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach((k) => { const v = clean(q.get(k)); if (v) src[k] = v; });
      try { const r = new URL(d.referrer); if (r.origin !== location.origin) src.ref = r.origin; } catch (_) { /* 沒有 referrer */ }
      src.landing = page;
      sessionStorage.setItem(SRC_KEY, JSON.stringify(src));
    }
  } catch (e) {}
  W.HHSource = () => { try { return JSON.parse(sessionStorage.getItem(SRC_KEY) || '{}'); } catch (e) { return {}; } };

  /* ── 提示 ── */
  let toastEl = null, toastT = 0;
  const toast = (msg, ms) => {
    if (!toastEl) { toastEl = d.createElement('div'); toastEl.className = 'sx-toast'; toastEl.setAttribute('role', 'status'); d.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { toastEl.hidden = true; }, ms || 4000);
  };
  W.HHToast = toast;

  /* ── 1. 頁首 ── */
  const hd = d.querySelector('[data-hd]');
  if (hd) { const paint = () => hd.classList.toggle('is-scrolled', scrollY > 8); addEventListener('scroll', paint, { passive: true }); paint(); }
  const groups = [...d.querySelectorAll('[data-navg]')];
  const setOpen = (g, open) => { const b = g.querySelector('.nav-x'), sub = g.querySelector('.nav-sub'); if (!b || !sub) return; b.setAttribute('aria-expanded', String(open)); sub.hidden = !open; };
  // 鍵盤正在選單裡操作（:focus-visible）才保護；滑鼠點過箭頭留下的焦點不算，不然選單會黏住
  const kbIn = (g) => { try { return !!g.querySelector(':focus-visible'); } catch (_) { return g.contains(d.activeElement); } };
  const closeAll = (except) => groups.forEach((g) => { if (g !== except) setOpen(g, false); });
  groups.forEach((g) => {
    const b = g.querySelector('.nav-x'); let t = 0;
    b.addEventListener('click', () => { const open = Date.now() - (g._hov || 0) < 700 || b.getAttribute('aria-expanded') !== 'true'; // 滑鼠移過來剛打開，緊接著的點擊不要把它關掉
      closeAll(g); setOpen(g, open); });
    g.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !groups.some((x) => x !== g && kbIn(x) && !x.querySelector('.nav-sub').hidden)) { clearTimeout(t); closeAll(g); if (g.querySelector('.nav-sub').hidden) g._hov = Date.now(); setOpen(g, true); } });
    g.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(() => { if (!kbIn(g)) setOpen(g, false); }, 220); } });
    g.addEventListener('focusin', () => clearTimeout(t));
    g.addEventListener('focusout', (e) => { if (!g.contains(e.relatedTarget)) setOpen(g, false); });
  });
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape' && groups.some((g) => g.querySelector('.nav-x[aria-expanded="true"]'))) { const g = groups.find((x) => x.querySelector('.nav-x[aria-expanded="true"]')); closeAll(); g.querySelector('.nav-x').focus(); } });
  d.addEventListener('click', (e) => { if (!e.target.closest('[data-navg]')) closeAll(); });
  // 底部快捷列：目前這一頁標出來
  d.querySelectorAll('.dock a[href^="/"]').forEach((a) => { const h = a.getAttribute('href'); if (h !== '/' && page.startsWith(h)) a.setAttribute('aria-current', 'page'); });

  /* ── 2. 一條固定列 ── */
  const bar = d.querySelector('[data-bar]');
  if (bar) { const sync = () => d.body.classList.toggle('bar-on', !bar.hidden); new MutationObserver(sync).observe(bar, { attributes: true, attributeFilter: ['hidden'] }); sync(); }

  /* ── 5. LINE 預填＋追蹤點擊 ── */
  const isLine = (a) => /^https:\/\/line\.me\//.test(a.href || '');
  const lineMsg = (a) => {
    if (a.dataset.lineMsg) return a.dataset.lineMsg;
    const scope = a.closest('[data-model-name], [data-model][data-name], [data-pick][data-name]');
    const m = a.dataset.model || (scope && (scope.dataset.modelName || scope.dataset.name)) || '';
    const h1 = (d.querySelector('h1') || {}).textContent || d.title;
    return m ? `您好，我想了解 ${m}，請問現貨顏色與試琴時間。（官網：${h1.trim().slice(0, 30)}）` : `您好，我在官網看到「${h1.trim().slice(0, 30)}」，想請問老師。`;
  };
  let lineBusy = false; addEventListener('pageshow', () => { lineBusy = false; });
  d.addEventListener('click', (e) => {
    const a = e.target.closest('a[href], button[data-ev]'); if (!a) return;
    const ev = a.dataset.ev, src = a.dataset.from || '';
    if (a.tagName === 'A' && isLine(a) && !a.hasAttribute('data-line-plain')) {
      const msg = lineMsg(a);
      track('line_click', { cta_src: src, model: a.dataset.model || '', line_msg: msg.slice(0, 60) });
      if (navigator.clipboard && navigator.clipboard.writeText && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault();
        if (lineBusy) return; lineBusy = true; // 同時只跑一個「複製＋打開 LINE」
        const go = () => { toast('已幫您複製一句話：到 LINE 對話框「貼上」就可以送出。正在打開 LINE…', 2600); setTimeout(() => { location.href = a.href; }, 1100); };
        let done = false; const once = (f) => () => { if (!done) { done = true; f(); } };
        navigator.clipboard.writeText(msg).then(once(go), once(() => { location.href = a.href; }));
        setTimeout(once(() => { location.href = a.href; }), 700); // 剪貼簿卡住也照樣打開 LINE
      }
      return;
    }
    if (ev) track(ev, { cta_src: src, model: a.dataset.model || '' });
    else if (a.tagName === 'A' && /^tel:/.test(a.getAttribute('href'))) track('tel_click', { cta_src: src });
  }, true);
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]'); if (b) track('add_to_cart', { sku: b.getAttribute('data-add'), color: b.dataset.color || '' });
    const y = e.target.closest('[data-yt]'); if (y) track('listen', { video: y.dataset.yt, title: (y.dataset.title || '').slice(0, 60) });
  });
  d.addEventListener('submit', (e) => { const f = e.target; if (f && /\/checkout/.test(f.action || '')) track('begin_checkout', {}); }, true);

  /* ── 6. 章節琴弦導覽 ── */
  const chs = [...d.querySelectorAll('[data-chapter]')];
  if (chs.length > 2 && 'IntersectionObserver' in W) {
    const nav = d.createElement('nav'); nav.className = 'chnav'; nav.setAttribute('aria-label', '章節'); nav.hidden = true;
    const ol = d.createElement('ol');
    chs.forEach((s, i) => { const li = d.createElement('li'), a = d.createElement('a'), st = d.createElement('span'), t = d.createElement('span'); a.href = '#' + encodeURIComponent(s.id); a.dataset.i = i; st.className = 's'; st.setAttribute('aria-hidden', 'true'); t.className = 't'; t.textContent = s.dataset.chapter; a.append(st, t); li.append(a); ol.append(li); });
    nav.append(ol);
    d.body.appendChild(nav);
    const links = [...nav.querySelectorAll('a')];
    let cur = -1, seen = new Set(), booted = false;
    const paint = (i) => {
      if (i === cur) return; cur = i;
      links.forEach((a, k) => { a.classList.toggle('on', k === i); a.classList.toggle('done', k < i); if (k === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
      nav.hidden = i < 0 && !nav.contains(d.activeElement); nav.classList.toggle('at0', i === 0);
      if (i >= 0) { const a = links[i]; if (booted) a.classList.add('flash'); clearTimeout(a._f); a._f = setTimeout(() => a.classList.remove('flash'), 1400); if (!still()) { a.classList.remove('pluck'); void a.offsetWidth; a.classList.add('pluck'); } if (!seen.has(i)) { seen.add(i); track('chapter_reach', { chapter: chs[i].dataset.chapter, n: i + 1 }); } }
    };
    const pick = () => { const y = de.clientHeight * 0.4; let i = -1; chs.forEach((s, k) => { const r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) i = k; }); paint(i); };
    let raf = 0; addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; pick(); }); }, { passive: true }); addEventListener('resize', pick); pick(); booted = true;
    links.forEach((a) => a.addEventListener('click', () => track('chapter_jump', { chapter: chs[+a.dataset.i].dataset.chapter })));
    nav.addEventListener('focusout', (e) => { if (cur < 0 && !nav.contains(e.relatedTarget)) nav.hidden = true; });
  }
})();
