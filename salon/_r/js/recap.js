// /hopeharp-preview/salon/concert-2026-11-29/ 專用。
// 12/03 晚（老師）：第一部先顯示前幾首，其餘按「展開」才出現。
// 12/06（老師的優先清單 P1「音樂會列表可摺疊」）：第一部、第二部各是一個可以收合的段落（標題本身是按鈕，aria-expanded／aria-controls，
//   鍵盤 Tab 到標題按 Enter 或空白鍵就能開關）；預設兩部都打開。「展開其餘 10 首」也可以再收起來。
// 沒有 JavaScript 時什麼都不收：18 首全部照常顯示、標題是一般標題、展開鈕不出現。
// 網址帶 #v07 這種（或在「曲目一覽」點曲名）指到收起來的那一首 ⇒ 先把那一部打開、展開，再跳過去。
(() => {
  const d = document;

  /* ── 每一部的收合（標題變成按鈕）── */
  const parts = [...d.querySelectorAll('h2[data-acc]')].map((h) => {
    const panel = d.getElementById(h.dataset.acc); if (!panel) return null;
    const btn = d.createElement('button');
    btn.type = 'button'; btn.className = 'cv-acc'; btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-controls', panel.id);
    btn.append(...h.childNodes);
    const st = d.createElement('span'); st.className = 'cv-acc-s'; st.setAttribute('aria-hidden', 'true'); btn.append(st);
    h.append(btn);
    const set = (open) => { btn.setAttribute('aria-expanded', String(open)); panel.hidden = !open; st.textContent = open ? '收起' : '打開'; };
    set(true);
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    return { panel, set, isOpen: () => !panel.hidden };
  }).filter(Boolean);
  const openPartOf = (el) => { const p = parts.find((x) => x.panel.contains(el)); if (p && !p.isOpen()) p.set(true); };

  /* ── 第一部：先顯示前 N 首 ── */
  const list = d.querySelector('[data-fold]'), wrap = d.querySelector('[data-unfold-wrap]');
  let hidden = [], btn = null, lab = null;
  const fold = (on) => {
    hidden.forEach((li) => { li.hidden = on; });
    btn.setAttribute('aria-expanded', String(!on));
    lab.textContent = on ? btn.dataset.more : btn.dataset.less;
    btn.classList.toggle('is-open', !on);
  };
  if (list && wrap) {
    btn = wrap.querySelector('[data-unfold-btn]'); lab = btn.querySelector('span');
    const n = +list.dataset.fold || 4;
    hidden = [...list.children].slice(n);
    if (hidden.length) {
      wrap.hidden = false; fold(true);
      btn.addEventListener('click', () => {
        const opening = hidden[0].hidden;
        fold(!opening);
        if (opening) { const t = hidden[0].querySelector('h3'); if (t) { t.tabIndex = -1; t.focus({ preventScroll: false }); } }
        else btn.scrollIntoView({ block: 'nearest' });
      });
    }
  }
  const reveal = (el) => { openPartOf(el); if (hidden.includes(el) && el.hidden) fold(false); };

  const go = () => {
    let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
    const el = id && d.getElementById(id);
    if (el && /^v\d\d$/.test(id)) { reveal(el); el.scrollIntoView({ block: 'start' }); }
  };
  addEventListener('hashchange', go);
  if (location.hash) requestAnimationFrame(go);
  // 「曲目一覽」的連結：hash 沒有改變（同一首按第二次）也要打開
  d.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href^="#v"]'); if (!a) return;
    const el = d.getElementById(a.getAttribute('href').slice(1));
    if (el) reveal(el);
  });
})();
