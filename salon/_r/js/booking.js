// v5 /hopeharp-preview/salon/booking/ 預約表（預覽版）：不送出任何資料。
// 欄位在 HTML 裡預設停用（<fieldset disabled>）：JavaScript 沒載入或初始化失敗時按不了送出，個人資料不會跑進網址。
// ?want=trial|try|lesson|rental|teacher|senior|aoyama|other、?model=27（試琴）、?kind=small17|small27|pedal（租琴）會預先選好，只收白名單裡的值。
// 「整理預約資料」⇒ 檢查必填 ⇒ 在本機整理成一段文字 ⇒ 訪客按「複製」、再按「打開 LINE」貼上送出（個人帳號的 LINE 網址帶不了預設訊息）。
(() => {
  const d = document, f = d.querySelector('[data-booking]');
  if (!f) return;
  const $ = (s, r = d) => r.querySelector(s);
  const E = (n) => f.elements.namedItem(n); // 不用 f.name：表單本身就有 name 屬性
  const q = new URLSearchParams(location.search);
  const pick = (sel, v) => { if (!v) return false; const o = [...sel.options].find((x) => x.value && x.value.toLowerCase() === v.toLowerCase()); if (o) sel.value = o.value; return !!o; };
  const want = q.get('want');
  const radio = want && [...f.querySelectorAll('input[name="want"]')].find((r) => r.value === want);
  if (radio) radio.checked = true;
  if (pick(E('model'), q.get('model')) && !radio) $('input[name="want"][value="try"]', f).checked = true;
  if (pick(E('kind'), q.get('kind')) && !radio) $('input[name="want"][value="rental"]', f).checked = true;

  const wantNow = () => (f.querySelector('input[name="want"]:checked') || {}).value || '';
  const sync = () => {
    const w = wantNow();
    f.querySelectorAll('[data-show]').forEach((el) => {
      const on = el.dataset.show.split(' ').includes(w);
      el.hidden = !on; el.querySelectorAll('input, select, textarea, button').forEach((x) => { x.disabled = !on; });
    });
  };
  f.addEventListener('change', (e) => { if (e.target.name === 'want') sync(); });

  // 簽名板（操作示範：只畫在畫面上，不儲存）
  const pad = $('[data-sign]', f), g = pad && pad.getContext && pad.getContext('2d');
  if (g) {
    let active = null, last = null;
    const pt = (e) => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) * pad.width / r.width, (e.clientY - r.top) * pad.height / r.height]; };
    g.lineWidth = 2.4; g.lineCap = 'round'; g.strokeStyle = '#142433';
    pad.addEventListener('pointerdown', (e) => { if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return; active = e.pointerId; last = pt(e); try { pad.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); });
    pad.addEventListener('pointermove', (e) => { if (e.pointerId !== active) return; const p = pt(e); g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); last = p; pad.dataset.signed = '1'; });
    const up = (e) => { if (e.pointerId === active) active = null; };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => pad.addEventListener(t, up));
    $('[data-sign-clear]', f).addEventListener('click', () => { g.clearRect(0, 0, pad.width, pad.height); delete pad.dataset.signed; });
  }

  const err = $('[data-err]', f), done = $('[data-done]'), sum = $('[data-sum]');
  const label = (r) => (r ? r.nextElementSibling.textContent : '');
  const optText = (sel) => (sel && !sel.disabled && sel.value ? sel.options[sel.selectedIndex].textContent : '');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const miss = [E('name'), E('contact')].filter((x) => !x.value.trim());
    f.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid'));
    if (miss.length) { miss.forEach((x) => x.setAttribute('aria-invalid', 'true')); err.textContent = '請填「怎麼稱呼您」和「電話或 LINE ID」，老師才聯絡得到您。'; err.hidden = false; miss[0].focus(); return; }
    err.hidden = true;
    const w = wantNow(), lines = ['您好，我想預約：' + label(f.querySelector('input[name="want"]:checked'))];
    const model = optText(E('model')), kind = optText(E('kind')), batch = optText(E('batch'));
    if (model) lines.push('琴：' + model); if (kind) lines.push('租：' + kind); if (batch) lines.push('梯次：' + batch);
    lines.push('稱呼：' + E('name').value.trim(), '聯絡：' + E('contact').value.trim());
    [['time', '方便時間'], ['who', '誰要學'], ['level', '程度'], ['area', '縣市'], ['note', '想問的事']].forEach(([k, t]) => { const v = (E(k).value || '').trim(); if (v) lines.push(t + '：' + v); });
    lines.push('（從官網預約表整理）');
    sum.textContent = lines.join('\n');
    f.hidden = true; done.hidden = false; done.focus();
    window.HHTrack && window.HHTrack('booking_preview_submit', { want: w }); // 只送預約種類，不送姓名、電話、備註
  });
  $('[data-again]').addEventListener('click', () => { done.hidden = true; f.hidden = false; E('name').focus(); });
  $('[data-copy]').addEventListener('click', async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(sum.textContent); ok = true; } catch (_) {
      const r = d.createRange(); r.selectNodeContents(sum); const s = getSelection(); s.removeAllRanges(); s.addRange(r); // 舊瀏覽器：先幫忙選好，請訪客自己複製
    }
    window.HHToast && window.HHToast(ok ? '已複製。接著按「打開老師的 LINE」，在對話框貼上送出。' : '文字已經選好了，請按「複製」，再打開 LINE 貼上。');
  });
  $('[data-open-line]').addEventListener('click', () => { window.HHTrack && window.HHTrack('line_click', { cta_src: 'booking' }); });

  // 全部準備好才打開欄位與送出鈕
  sync();
  $('[data-bk-fields]', f).disabled = false; sync();
  $('[data-bk-go]', f).disabled = false;
})();
