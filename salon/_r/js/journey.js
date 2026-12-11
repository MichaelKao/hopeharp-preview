// v5 旅程的三個互動（首頁與 /hopeharp-preview/salon/harps/ 共用）：構造問號熱點、大小滑桿、三題選琴逐題前進。
// 沒有 JavaScript 時：構造＝照片＋完整清單、大小＝八台依比例並排、三題＝一般表單（/harps/ 的 harps.js 算結果）。
(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const track = (n, p) => window.HHTrack && window.HHTrack(n, p);
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 構造：點一個揭開一個 ── */
  $$('[data-an]').forEach((an) => {
    an.classList.add('an-js');
    const card = $('[data-an-card]', an), prog = $('[data-an-prog]', an), lis = $$('.an-list li', an), pins = $$('.an-pin', an);
    const open = new Set();
    const all = $('[data-an-all]', an);
    const show = (id, via) => {
      const li = lis.find((x) => x.dataset.p === id); if (!li) return;
      an.classList.remove('an-all'); if (all) all.hidden = false;
      open.add(id);
      pins.forEach((p) => { const on = p.dataset.p === id; p.classList.toggle('is-cur', on); if (open.has(p.dataset.p)) p.classList.add('is-open'); p.setAttribute('aria-expanded', String(on)); });
      lis.forEach((x) => x.classList.toggle('is-open', open.has(x.dataset.p)));
      $('[data-an-n]', card).textContent = li.dataset.n; $('[data-an-zh]', card).textContent = li.dataset.zh;
      $('[data-an-what]', card).textContent = li.dataset.what; const v = $('[data-an-v]', card); v.textContent = li.dataset.v; v.hidden = !li.dataset.v;
      card.hidden = false; card.classList.remove('is-in'); requestAnimationFrame(() => card.classList.add('is-in'));
      prog.textContent = `正在認識第 ${li.dataset.n}／${pins.length} 個部位：${li.dataset.zh}`;
      const ps = $('[data-an-pos]', card); if (ps) ps.textContent = `${li.dataset.n}／${pins.length}`;
      const k0 = +li.dataset.n - 1, pv0 = $('[data-an-prev]', card), nx0 = $('[data-an-next]', card); if (pv0) pv0.disabled = k0 === 0; if (nx0) nx0.disabled = k0 === pins.length - 1;
      if (via !== 'init') track('anatomy_reveal', { model: an.dataset.an, part: id, n: open.size, via });
      if (via === 'pin' && matchMedia('(max-width: 899px)').matches) { const r = card.getBoundingClientRect(); if (r.bottom > d.documentElement.clientHeight - 80) card.scrollIntoView({ block: 'nearest', behavior: still() ? 'auto' : 'smooth' }); }
    };
    pins.forEach((p) => { p.disabled = false; p.addEventListener('click', () => show(p.dataset.p, 'pin')); });
    const more = $('.an-more', an); if (more) more.hidden = false;
    const step = (k) => { const i = pins.findIndex((p) => p.classList.contains('is-cur')); const n = pins[i + k]; if (n) show(n.dataset.p, 'step'); };
    const pv = $('[data-an-prev]', an), nx = $('[data-an-next]', an); if (pv) pv.addEventListener('click', () => step(-1)); if (nx) nx.addEventListener('click', () => step(1));
    if (pins[0]) { show(pins[0].dataset.p, 'init'); }
    if (all) all.addEventListener('click', () => {
      pins.forEach((p) => { open.add(p.dataset.p); p.classList.add('is-open'); p.classList.remove('is-cur'); p.setAttribute('aria-expanded', 'false'); });
      lis.forEach((x) => x.classList.add('is-open')); an.classList.add('an-all'); card.hidden = true; prog.textContent = `${pins.length} 個部位都列在下面；點照片上的編號可以回到一個一個看。`;
      const list = $('.an-list', an); list.tabIndex = -1; all.hidden = true; list.focus({ preventScroll: false });
      track('anatomy_reveal', { model: an.dataset.an, part: 'all', n: pins.length });
    });
  });
  // /hopeharp-preview/salon/harps/ 的「換一台看構造」：沒有 JS 時八台都列出來；有 JS 才出現選擇鈕、只留目前那一台
  const picker = $('[data-an-picker]');
  if (picker) { const cur = $('[data-an-pick][aria-pressed="true"]', picker); const k0 = cur ? cur.dataset.anPick : ''; $$('[data-an]').forEach((an) => { an.hidden = an.dataset.an !== k0; }); picker.hidden = false; }
  $$('[data-an-pick]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.anPick;
    $$('[data-an-pick]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$('[data-an]').forEach((an) => { an.hidden = an.dataset.an !== k; });
  }));

  /* ── 大小滑桿 ── */
  $$('[data-sizer]').forEach((sz) => {
    let data = []; try { data = JSON.parse($('[data-sz-data]', sz).textContent); } catch (e) { return; }
    sz.classList.add('sz-js');
    const r = $('[data-sz-range]', sz), lis = $$('.sz-harps li', sz);
    let moved = false;
    const paint = () => {
      const i = +r.value, m = data[i];
      lis.forEach((li, k) => { li.classList.toggle('is-cur', k === i); li.classList.toggle('is-past', k < i); });
      $('[data-sz-name]', sz).textContent = m.name; const hl = $('[data-sz-hl]', sz); if (hl) { hl.textContent = m.h + ' 公分'; hl.style.bottom = (m.h / 170 * 100) + '%'; } const pos = $('[data-sz-pos]', sz); if (pos) pos.textContent = `${i + 1}／${data.length}`; const bp2 = $('[data-sz-prev]', sz), bn2 = $('[data-sz-next]', sz); if (bp2) bp2.disabled = i === 0; if (bn2) bn2.disabled = i === data.length - 1; $('[data-sz-h]', sz).textContent = m.h + ' 公分'; $('[data-sz-w]', sz).textContent = m.w; $('[data-sz-for]', sz).textContent = m.f;
      r.setAttribute('aria-valuetext', `${m.code}，高 ${m.h} 公分`);
      const li = lis[i], box = li && li.parentElement; if (box && box.scrollWidth > box.clientWidth) { const x = li.offsetLeft - (box.clientWidth - li.offsetWidth) / 2; box.scrollTo({ left: Math.max(0, x), behavior: still() ? 'auto' : 'smooth' }); }
    };
    r.addEventListener('input', () => { paint(); if (!moved) { moved = true; track('size_slider', { first: data[+r.value].code }); } });
    const go = (k) => { r.value = Math.min(data.length - 1, Math.max(0, +r.value + k)); paint(); if (!moved) { moved = true; track('size_slider', { first: data[+r.value].code }); } };
    const bp = $('[data-sz-prev]', sz), bn = $('[data-sz-next]', sz); if (bp) bp.addEventListener('click', () => go(-1)); if (bn) bn.addEventListener('click', () => go(1));
    paint();
  });

  /* ── 三題選琴：一題一個畫面、進度用三條弦亮起、答完「揭曉」（結果的計算在 harps.js） ── */
  const form = $('[data-finder]');
  if (form && form.closest('[data-finder-steps]')) {
    const wrap = form.closest('[data-finder-steps]'), sets = $$('fieldset', form);
    wrap.classList.add('fs-js');
    const prog = d.createElement('div'); prog.className = 'fs-prog'; prog.setAttribute('role', 'group'); prog.setAttribute('aria-label', '題目進度');
    prog.innerHTML = sets.map((_, k) => `<button type="button" class="fs-str" aria-label="回到第 ${k + 1} 題"></button>`).join('');
    const nav = d.createElement('div'); nav.className = 'fs-nav';
    nav.innerHTML = '<button type="button" class="btn btn-o btn-s" data-fs-back>上一題</button><button type="button" class="btn btn-s" data-fs-next hidden>下一題</button><p class="fs-pos" data-fs-pos aria-live="polite"></p>';
    form.prepend(prog); form.append(nav);
    let at = 0, timer = 0, ptrRadio = null;
    form.hidden = false;
    const back = $('[data-fs-back]', nav), next = $('[data-fs-next]', nav), pos = $('[data-fs-pos]', nav), strs = $$('.fs-str', prog);
    const answered = (k) => !!new FormData(form).get(sets[k].querySelector('input').name);
    // 用手指／滑鼠點到的那個答案才自動換題；鍵盤用方向鍵瀏覽答案時不跳走（出現「下一題」按鈕）
    form.addEventListener('pointerdown', (e) => { const l = e.target.closest('label'); ptrRadio = e.target.matches('input[type="radio"]') ? e.target : (l && l.querySelector('input[type="radio"]')); });
    form.addEventListener('keydown', () => { ptrRadio = null; clearTimeout(timer); });
    form.addEventListener('focusout', (e) => { if (!form.contains(e.relatedTarget)) clearTimeout(timer); });
    const go = (i, focus) => {
      clearTimeout(timer); at = Math.max(0, Math.min(sets.length - 1, i));
      sets.forEach((s, k) => { s.hidden = k !== at; });
      strs.forEach((s, k) => { s.classList.toggle('on', k < at || answered(k)); s.classList.toggle('cur', k === at); if (k === at) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current'); });
      back.hidden = at === 0; next.hidden = !(answered(at) && at < sets.length - 1); pos.textContent = `第 ${at + 1} 題／共 ${sets.length} 題`;
      if (focus) { const c = $('input:checked', sets[at]) || $('input', sets[at]); if (c) c.focus({ preventScroll: true }); }
    };
    back.addEventListener('click', () => go(at - 1, true)); next.addEventListener('click', () => go(at + 1, true));
    form.addEventListener('change', (e) => {
      const k = sets.indexOf(e.target.closest('fieldset'));
      track('finder_step', { q: k + 1, a: e.target.value });
      const byPtr = ptrRadio === e.target; ptrRadio = null; clearTimeout(timer);
      const done = sets.every((s, j) => answered(j));
      wrap.classList.toggle('fs-done', done);
      if (done) { strs.forEach((s) => s.classList.add('on')); wrap.classList.add('fs-done'); pos.textContent = '三題都答完了，結果在下面。'; setTimeout(() => { const r = $('#finder-result'); track('finder_complete', { best: r ? r.dataset.best || '' : '', next: r ? r.dataset.next || '' : '' }); }, 0); }
      else { go(at, false); if (byPtr && k < sets.length - 1) timer = setTimeout(() => { const ae = d.activeElement; if (at === k && (!ae || ae === d.body || sets[k].contains(ae))) go(k + 1, true); /* Safari 點選項不會把焦點給 radio（停在 body） */ }, still() ? 0 : 260); }
    });
    // 改答案：結果出來之後，點進度的弦或「上一題」回去
    strs.forEach((s, k) => s.addEventListener('click', () => go(k, true)));
    go(0, false);
  }
})();

// 學習影片：選一支 ⇒ 大播放器換成那一支，說明文字一起換（老師 12/10：切換影片時說明要同步，B-10）
(() => {
  const d = document;
  d.querySelectorAll('[data-vlist]').forEach((box) => {
    const main = box.querySelector('[data-vmain]'), cap = box.querySelector('[data-vcap]'), items = [...box.querySelectorAll('[data-vid]')];
    items.forEach((b) => b.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return; // 新分頁開 YouTube 照常
      e.preventDefault();
      items.forEach((x) => { if (x === b) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
      const id = b.dataset.vid, t = b.dataset.vtitle, say = b.dataset.vsay;
      const btn = d.createElement('button'); btn.className = 'yt'; btn.type = 'button'; btn.dataset.yt = id; btn.dataset.title = t; btn.setAttribute('aria-label', '播放：' + t);
      const img = d.createElement('img'); img.src = 'https://i.ytimg.com/vi/' + encodeURIComponent(id) + '/hqdefault.jpg'; img.width = 480; img.height = 360; img.alt = '';
      const lab = d.createElement('span'); lab.className = 'yt-b'; lab.textContent = '播放';
      btn.append(img, lab); main.replaceChildren(btn);
      cap.querySelector('b').textContent = say; cap.querySelector('span').textContent = t;
      window.HHTrack && window.HHTrack('video_select', { video: id });
      if (matchMedia('(max-width: 999px)').matches) main.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));
  });
})();
