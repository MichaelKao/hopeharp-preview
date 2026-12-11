// /hopeharp-preview/salon/events/：只看某一種活動（全部／音樂會／師資班／樂齡課程）。沒有 JS 時篩選鈕不出現、全部活動照樣看得到。
(() => {
  const d = document, box = d.querySelector('[data-evt-filters]'), list = d.querySelector('[data-evt-list]');
  if (!box || !list) return;
  const none = d.querySelector('[data-evt-none]');
  const btns = [...box.querySelectorAll('[data-evt-f]')];
  const apply = (f) => {
    let shown = 0;
    list.querySelectorAll('[data-evt-mo]').forEach((mo) => {
      let n = 0;
      mo.querySelectorAll('[data-cat]').forEach((row) => { const on = f === 'all' || row.dataset.cat === f; row.hidden = !on; if (on) n++; });
      mo.hidden = !n; shown += n;
    });
    if (none) none.hidden = shown > 0;
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.evtF === f)));
  };
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-evt-f]'); if (b) apply(b.dataset.evtF); });
  box.hidden = false;
  // 從「最近的一個」跳到某一列時，把那一列的細節打開
  const openHash = () => { const el = location.hash && d.getElementById(location.hash.slice(1)); const det = el && el.querySelector('details'); if (det) { apply('all'); det.open = true; } };
  addEventListener('hashchange', openHash); openHash();
})();
