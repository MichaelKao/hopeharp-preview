// v5 首屏「聽見」：15 條可以撥的琴弦（C4–C6，C 大調；紅＝C、深藍＝F，跟真的豎琴一樣認弦）。
// 聲音＝賴薇伊老師 22 弦豎琴的真實錄音（每一條弦一個音檔，/_r/static/harp/*.mp3）；畫面不說是哪一台型號的聲音。
// - 沒按過不出聲、不下載音檔；手指或滑鼠第一次碰到琴弦區才開始下載（15 個檔，約 440 KB）。
// - 點一條＝撥那一條；按住橫著劃＝刮奏（glissando）；直的滑動交給瀏覽器捲頁（touch-action: pan-y）。
// - 鍵盤：Tab 進到琴弦，左右鍵換弦並撥響，Enter／空白鍵撥目前這條；「刮奏一次」「聲音 開／關」都是按鈕。
// - 減少動態：琴弦不晃，只亮一下。沒有 JavaScript：琴弦區不出現（是 JS 加上去的），首屏照常。
(() => {
  const d = document, box = d.querySelector('[data-strings]'); if (!box) return;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const track = (n, p) => window.HHTrack && window.HHTrack(n, p);
  const NOTES = ['c4', 'd4', 'e4', 'f4', 'g4', 'a4', 'b4', 'c5', 'd5', 'e5', 'f5', 'g5', 'a5', 'b5', 'c6'];
  const NAME = { c: 'Do', d: 'Re', e: 'Mi', f: 'Fa', g: 'Sol', a: 'La', b: 'Si' };
  const P = window.HH_STORAGE_PREFIX || ''; // 預覽版另外一組名稱，不跟同網域的其他預覽互相蓋
  const store = { get(k) { try { return localStorage.getItem(P + k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(P + k, v); } catch (e) {} } };
  let muted = store.get('hh_harp_mute') === '1';

  /* ── 介面 ── */
  const row = d.createElement('div'); row.className = 'sg-row'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', '15 條琴弦，可以撥');
  const strs = NOTES.map((n, i) => {
    const b = d.createElement('button'); b.type = 'button'; b.className = 'sg-s' + (n[0] === 'c' ? ' is-c' : n[0] === 'f' ? ' is-f' : '');
    b.style.setProperty('--len', (1 - i * 0.032).toFixed(3)); b.tabIndex = i === 7 ? 0 : -1;
    b.setAttribute('aria-label', `第 ${i + 1} 條弦：${NAME[n[0]]}（${n.toUpperCase()}）`); b.dataset.i = i;
    b.innerHTML = '<span class="sg-line" aria-hidden="true"></span>';
    row.appendChild(b); return b;
  });
  const bar = d.createElement('div'); bar.className = 'sg-bar';
  bar.innerHTML = '<button type="button" class="sg-btn" data-gliss>刮奏一次</button><button type="button" class="sg-btn" data-mute aria-pressed="false"></button>';
  const msg = box.querySelector('[data-sg-msg]');
  box.querySelector('[data-sg-slot]').append(row, bar);
  box.classList.add('sg-on');
  const muteB = bar.querySelector('[data-mute]'), glissB = bar.querySelector('[data-gliss]');
  const paintMute = () => { muteB.textContent = '靜音'; muteB.setAttribute('aria-pressed', String(muted)); }; // 名稱固定，狀態交給 aria-pressed（畫面上用樣式表示）
  paintMute();

  /* ── 聲音 ── */
  const Ctx = window.AudioContext || window.webkitAudioContext;
  let ac = null, out = null; const buf = {}, pend = {};
  const wake = () => {
    if (!Ctx) return null;
    if (!ac) {
      try { ac = new Ctx({ latencyHint: 'interactive' }); } catch (e) { try { ac = new Ctx(); } catch (e2) { return null; } }
      out = ac.createGain(); out.gain.value = muted ? 0 : 0.7; const comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 12; out.connect(comp).connect(ac.destination);
    }
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (ac.state !== 'running') { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); }
    return ac;
  };
  const decode = (ab) => new Promise((ok, no) => { const p = ac.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); });
  const load = (n) => pend[n] || (pend[n] = fetch('/hopeharp-preview/salon/_r/static/harp/' + n + '.mp3').then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(decode).then((b) => { buf[n] = b; return b; }).catch(() => { delete pend[n]; return null; }));
  let warmed = false;
  const warm = () => { if (warmed || !Ctx || muted) return; if (!wake()) return; warmed = true; const q = NOTES.slice().sort((a, b) => Math.abs(NOTES.indexOf(a) - 7) - Math.abs(NOTES.indexOf(b) - 7)); const next = () => { if (muted) { warmed = false; return; } const n = q.shift(); if (n) load(n).then(next); }; next(); next(); next(); };
  let ver = 0; // 每次靜音＋1：還在載入、還沒播的音就作廢
  const voices = new Set(); // 正在響的音；靜音時全部停掉，解除靜音也不會再冒出來
  const sound = (n) => {
    if (muted || !wake()) return;
    const v = ver;
    const go = (b) => { if (!b || muted || v !== ver) return; const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = b; g.gain.setValueAtTime(0.9, t); g.gain.setTargetAtTime(0, t + 2.2, 0.5); s.connect(g).connect(out); voices.add(s); s.onended = () => { voices.delete(s); try { s.disconnect(); g.disconnect(); } catch (_) {} }; s.start(t); s.stop(t + 4.5); };
    if (buf[n]) go(buf[n]); else { const t0 = performance.now(); load(n).then((b) => { if (performance.now() - t0 < (plucks <= 1 ? 1200 : 350)) go(b); }); }
  };

  /* ── 撥 ── */
  let plucks = 0, hinted = false;
  const pluck = (i, via) => {
    const s = strs[i]; if (!s) return;
    sound(NOTES[i]);
    s.classList.remove('is-on'); requestAnimationFrame(() => s.classList.add('is-on')); // 不用 offsetWidth 強制重排
    clearTimeout(s._t); s._t = setTimeout(() => s.classList.remove('is-on'), still() ? 260 : 900);
    plucks++;
    if (plucks === 1) track('harp_pluck', { via, note: NOTES[i] });
    if (plucks >= 5 && !hinted && msg) { hinted = true; msg.hidden = false; }
  };
  const at = (x) => { const r = row.getBoundingClientRect(); if (x < r.left || x > r.right) return -1; return Math.min(NOTES.length - 1, Math.max(0, Math.floor((x - r.left) / r.width * NOTES.length))); };
  // 只有按住（主要指標、左鍵）時才會滑奏；聲音在第一次真的撥弦時才開始載入（不在滑過、聚焦時）
  let active = null, last = -1, swept = 0;
  row.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || (e.pointerType === 'mouse' && e.button !== 0)) return;
    warm(); active = e.pointerId; swept = 0; try { row.setPointerCapture(e.pointerId); } catch (_) {}
    const i = at(e.clientX); last = i; if (i > -1) pluck(i, e.pointerType); if (e.pointerType === 'mouse') e.preventDefault();
  });
  row.addEventListener('pointermove', (e) => {
    if (e.pointerId !== active) return;
    const i = at(e.clientX); if (i < 0 || i === last) return;
    const step = i > last ? 1 : -1; if (last > -1) for (let k = last + step; k !== i; k += step) pluck(k, 'sweep'); pluck(i, 'sweep');
    swept += Math.abs(i - last); last = i;
    if (swept >= 5) { track('harp_glissando', { via: e.pointerType }); swept = -999; }
  });
  const up = (e) => { if (e.pointerId !== active) return; active = null; last = -1; };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => row.addEventListener(t, up));
  // 點擊（鍵盤 Enter／空白鍵會觸發 click，detail＝0）
  row.addEventListener('click', (e) => { const s = e.target.closest('.sg-s'); if (s && e.detail === 0) { warm(); pluck(+s.dataset.i, 'key'); } });
  row.addEventListener('keydown', (e) => {
    const s = e.target.closest('.sg-s'); if (!s) return; let i = +s.dataset.i;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') i = Math.min(NOTES.length - 1, i + 1); else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') i = Math.max(0, i - 1); else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = NOTES.length - 1; else return;
    e.preventDefault(); strs.forEach((x, k) => { x.tabIndex = k === i ? 0 : -1; }); strs[i].focus(); warm(); pluck(i, 'key');
  });
  let gl = [];
  const stopGliss = () => { gl.forEach(clearTimeout); gl = []; };
  glissB.addEventListener('click', () => { stopGliss(); warm(); track('harp_glissando', { via: 'button' }); gl = strs.map((s, i) => setTimeout(() => pluck(i, 'button'), i * 70)); });
  muteB.addEventListener('click', () => {
    muted = !muted; ver++; store.set('hh_harp_mute', muted ? '1' : '0'); paintMute();
    if (muted) { stopGliss(); voices.forEach((v) => { try { v.stop(); } catch (_) {} }); voices.clear(); }
    if (out && ac) { out.gain.cancelScheduledValues(ac.currentTime); out.gain.setTargetAtTime(muted ? 0 : 0.7, ac.currentTime, 0.015); } // 正在響的也一起靜下來
    if (!muted) warm();
  });
})();
