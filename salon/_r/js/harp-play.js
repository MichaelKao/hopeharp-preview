(() => {
  const d = document, root = d.querySelector('[data-harp-play]'); if (!root) return;
  const pic = root.querySelector('.h-hero-art'), img = pic && pic.querySelector('img'); if (!img) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
  const el = (tag, cls, html) => { const n = d.createElement(tag); if (cls) n.className = cls; if (html) n.innerHTML = html; return n; };

  const inp = (() => { let m = matchMedia('(hover: hover) and (pointer: fine)').matches ? 'mouse' : 'touch', g = null, g0 = null; const subs = new Set(), set = (x) => { if (x !== m) { m = x; subs.forEach((f) => f(x)); } }, o = { capture: true, passive: true };
    addEventListener('pointerdown', (e) => { set(e.pointerType === 'mouse' ? 'mouse' : 'touch'); }, o);
    addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && g0 && Math.abs(e.clientX - g0[0]) + Math.abs(e.clientY - g0[1]) > 6) { g0 = null; set('mouse'); } if (!g0) g0 = [e.clientX, e.clientY]; g = e.pointerType === 'mouse' ? [e.clientX, e.clientY, e.timeStamp] : null; }, o);
    addEventListener('keydown', (e) => { if (!e.ctrlKey && !e.metaKey && !e.altKey && /^(Tab|Arrow.+|[a-l1-3])$/i.test(e.key)) set('key'); }, o);
    return { get mode() { return m; }, on(f) { subs.add(f); return () => subs.delete(f); }, prev: (t) => (g && t - g[2] < 160 ? g : null) }; })();
  const gate = () => { const t = new Map(); let li = -1; return (i) => { const n = performance.now(), d0 = n - (t.get(i) || -1e4); if (d0 < (i === li ? 380 : 90)) return false; li = i; t.set(i, n); return true; }; };
  const ringOn = (host) => { const n = el('span', 'hp-ring'); n.setAttribute('aria-hidden', 'true'); host.append(n); return { at(x, y) { n.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; n.classList.add('on'); }, off() { n.classList.remove('on'); } }; };

  const FILES = { 55: 'g3', 57: 'a3', 59: 'b3', 60: 'c4', 62: 'd4', 64: 'e4', 65: 'f4', 67: 'g4', 69: 'a4', 71: 'b4', 72: 'c5', 74: 'd5', 76: 'e5', 77: 'f5', 79: 'g5', 81: 'a5', 83: 'b5', 84: 'c6', 86: 'd6', 88: 'e6', 89: 'f6', 91: 'g6' };
  const KEYS = Object.keys(FILES).map(Number), DIA = [0, 2, 4, 5, 7, 9, 11];
  const white = (i) => 48 + 12 * Math.floor(i / 7) + DIA[i % 7];
  const penta = (m) => (m % 12 === 5 ? m - 1 : m % 12 === 11 ? m + 1 : m);
  const Ctx = window.AudioContext || window.webkitAudioContext, Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const A = (() => {
    let latest = null, ac = null, bus, off = null, idle = 0, muted = store.get('hh_harp_mute') === '1', started = false, light = false;
    const buf = {}, lead = {}, pend = {}, live = new Set(), subs = new Set();
    const near = (m, set) => set.reduce((x, y) => (Math.abs(y - m) < Math.abs(x - m) ? y : x));
    const attack = (b) => { const x = b.getChannelData(0), n = Math.min(x.length, b.sampleRate * .3); let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(x[i])); for (let i = 0; i < n; i++) if (Math.abs(x[i]) > pk * .05) return Math.max(0, i - b.sampleRate * .002) / b.sampleRate; return 0; };
    const decode = (ab) => new Promise((ok, no) => { if (!off) off = new Off(1, 1, 44100); const p = off.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); });
    function load(k, hi) { return pend[k] || (pend[k] = fetch('/hopeharp-preview/salon/_r/static/harp/' + FILES[k] + '.mp3', { priority: hi ? 'high' : 'low' }).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(decode).then((b) => { lead[k] = attack(b); buf[k] = b; subs.forEach((f) => f()); return b; }).catch(() => { delete pend[k]; return null; })); }
    function warm(all) {
      if (!Off || (started && !all)) return; started = true;
      const rank = (k) => (penta(k) === k ? 0 : 100) + Math.abs(k - 72), q = KEYS.filter((k) => !buf[k] && !pend[k]).sort((a, b) => rank(a) - rank(b));
      const next = () => { const k = q.shift(); if (k) load(k).then(next); }; next(); next(); setTimeout(next, 300);
    }
    function impulse(a) { const n = Math.round(a.sampleRate * 1.2), b = a.createBuffer(2, n, a.sampleRate); for (let c = 0; c < 2; c++) { const x = b.getChannelData(c); for (let i = 0; i < n; i++) { const q = 1 - i / n; x[i] = (Math.random() * 2 - 1) * q * q * q; } } return b; }
    function make() {
      if (ac || !Ctx) return; ac = new Ctx({ latencyHint: 'interactive' }); const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -10; comp.knee.value = 4; comp.ratio.value = 20; comp.attack.value = .002; comp.release.value = .2;
      bus = ac.createGain(); bus.gain.value = .55; bus.connect(comp).connect(ac.destination);
      setTimeout(() => { const b = impulse(ac); setTimeout(() => { const wet = ac.createGain(), rev = ac.createConvolver(); wet.gain.value = .22; rev.normalize = true; rev.buffer = b; bus.connect(rev).connect(wet).connect(comp); }, 120); }, 120);
    }
    function prep() { if (ac) return; make(); if (ac) { const p = ac.suspend(); if (p && p.catch) p.catch(() => {}); } }
    function wake() {
      make(); if (!ac) return null;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {} // iPhone 靜音開關打開也聽得到
      if (ac.state !== 'running') { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); }
      return ac;
    }
    const ready = () => !!ac;
    function fire(k, m, vel, at) {
      if (!ac) return;
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.playbackRate.value = 2 ** ((m - k) / 12); g.gain.value = vel;
      s.connect(g).connect(bus); s.start(at || 0, lead[k] || 0); s.hhg = g; live.add(s); s.onended = () => { live.delete(s); g.disconnect(); };
      if (live.size > 28) { const o = live.values().next().value; live.delete(o); fade(o, .05); } // 很快地刮：最舊的收掉
      clearTimeout(idle); idle = setTimeout(() => { if (ac && ac.state === 'running') ac.suspend().catch(() => {}); }, 45000); // 一陣子沒彈就讓音效卡休息（省電）
    }
    function note(m, vel = .85, delay = 0) {
      if (muted || !ac) return false;
      if (ac.state !== 'running') wake();
      const k = near(m, KEYS), at = delay ? ac.currentTime + delay : 0;
      if (buf[k]) { fire(k, m, vel, at); return true; }
      const have = KEYS.filter((x) => buf[x] && Math.abs(x - m) <= 4);
      const t0 = performance.now(), me = (latest = {}), got = load(k, true); if (!light) warm();
      if (have.length) { fire(near(m, have), m, vel, at); return true; }
      got.then((b) => { if (b && !muted && me === latest && performance.now() - t0 < 7000) fire(k, m, vel, 0); }); // 網路慢：一載到就補響最後撥的那一條
      return false;
    }
    function fade(s, sec) { try { const t = ac.currentTime, p = s.hhg.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(0, t + sec); s.stop(t + sec + .01); } catch {} }
    function quiet() { for (const s of live) fade(s, .12); live.clear(); }
    function rest() { quiet(); clearTimeout(idle); setTimeout(() => { if (d.hidden && ac && ac.state === 'running') ac.suspend().catch(() => {}); }, 180); }
    d.addEventListener('visibilitychange', () => { if (d.hidden) rest(); }); addEventListener('pagehide', rest);
    return { prep, get: (ks) => ks.forEach((k) => buf[k] || load(k, true)), set light(v) { light = v; }, warm, wake, note, ready, quiet, rest, loaded: () => Object.keys(buf).length, onload: (f) => { subs.add(f); return () => subs.delete(f); }, get muted() { return muted; }, set muted(v) { muted = !!v; store.set('hh_harp_mute', v ? '1' : '0'); if (v) quiet(); d.querySelectorAll('[data-hh-mute]').forEach(paintMute); } };
  })();
  const ICON = { on: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>', off: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>' };
  function paintMute(b) { b.innerHTML = (A.muted ? ICON.off : ICON.on) + '<span>' + (A.muted ? '聲音關' : '聲音開') + '</span>'; b.setAttribute('aria-pressed', String(!A.muted)); b.setAttribute('aria-label', A.muted ? '聲音現在是關的，按一下打開' : '聲音現在是開的，按一下關掉'); }
  function muteBtn(cls) { const b = el('button', 'hp-b ' + (cls || '')); b.type = 'button'; b.setAttribute('data-hh-mute', ''); paintMute(b); b.addEventListener('click', () => { A.muted = !A.muted; if (!A.muted) { A.wake(); A.warm(); } }); return b; }

  const PIG = ['#6C93AB', '#7E9670', '#C89C52', '#C77B72', '#9B7BB4', '#F7BC55', '#FFFAE4'];
  const idle = window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 900 }) : (f) => setTimeout(f, 40);
  const stamps = PIG.map(() => []); let sheet = null, warming = null;
  const makeStamps = () => warming || (warming = new Promise((ok) => { const i = new Image(); i.onload = () => { const go = () => { sheet = i; ok(); const q = PIG.flatMap((_, c) => [[c, 0], [c, 1], [c, 2]]), next = () => { const x = q.shift(); if (x) { stamp(x[0], x[1]); idle(next); } }; idle(next); }; i.decode ? i.decode().then(go, go) : go(); }; i.onerror = () => { warming = null; ok(); }; i.src = '/hopeharp-preview/salon/_r/static/art/intro/stamps.webp'; }));
  function stamp(c, k) {
    if (!sheet) return null; if (stamps[c][k]) return stamps[c][k];
    const cv = el('canvas'); cv.width = cv.height = 168; const g = cv.getContext('2d'); g.drawImage(sheet, 168 * ((k + c) % 4), 0, 168, 168, 0, 0, 168, 168); g.globalCompositeOperation = 'source-in'; g.fillStyle = PIG[c]; g.fillRect(0, 0, 168, 168); return (stamps[c][k] = cv);
  }
  function Stage(canvas, opt) {
    const g = canvas.getContext('2d'); let W = 0, H = 0, raf = 0, last = 0, lastDab = 0; const amp = new Map(), dabs = [];
    const scale = opt.scale || 1;
    function size(w, h) { const k = Math.min(opt.dpr || 2, devicePixelRatio || 1); if (w === W && h === H && canvas.width === Math.round(w * k)) return; W = w; H = h; canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); g.setTransform(k, 0, 0, k, 0, 0); paint(performance.now()); }
    function hit(i, t, vel, dry) {
      amp.set(i, { a: Math.max(.55, vel), t0: performance.now(), k: t });
      if (!still.matches && !dry && (sheet || (makeStamps(), 0))) {
        const s = opt.line(i), x = s[0] + (s[2] - s[0]) * t, y = s[1] + (s[3] - s[1]) * t, c = Math.min(4, Math.floor(i / opt.count() * 5 + Math.random() * .7 - .35 + .35)), sp = opt.spread || 1, now = performance.now(), L = Math.hypot(s[2] - s[0], s[3] - s[1]) || 1, ux = (s[0] - s[2]) / L, uy = (s[1] - s[3]) / L;
        const slide = (Math.random() - .5) * Math.min(L * .34, 130 * sp), fast = now - lastDab < 70;
        if (!fast || Math.random() < .55) { lastDab = now; dabs.push({ x: x + ux * slide, y: y + uy * slide, im: stamp(c, (Math.random() * 3) | 0), r: (fast ? 20 + Math.random() * 26 : 36 + Math.random() * 20) * sp * (.75 + vel * .4), t0: now, life: 2600, rot: Math.random() * 6.28, a: .85, vx: 0, vy: 0 }); }
        for (let n = 0; n < 2; n++) { const q = (n ? -1 : 1) * (8 + Math.random() * 16) * sp, off = (Math.random() - .5) * 16 * sp; dabs.push({ x: x + ux * q - uy * off, y: y + uy * q + ux * off, im: stamp(c, n), r: (5 + Math.random() * 6) * sp, t0: performance.now() + 60 * n, life: 1500 + Math.random() * 500, rot: Math.random() * 6.28, a: .75, vx: ux * 9 * sp, vy: uy * 9 * sp }); }
        while (dabs.length > 90) dabs.shift();
      }
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }
    function paint(now) {
      g.clearRect(0, 0, W, H);
      for (let i = dabs.length; i--;) { const b = dabs[i], p = (now - b.t0) / b.life; if (p >= 1) { dabs.splice(i, 1); continue; } if (p < 0) continue;
        const grow = 1 - (1 - Math.min(1, (now - b.t0) / Math.min(2600, b.life))) ** 3, r = b.r * (.35 + .65 * grow), al = b.a * Math.min(1, (now - b.t0) / 280) * (b.hold ? Math.min(1, (1 - p) * 2) : (1 - p) ** 1.25);
        g.save(); g.globalAlpha = al; g.translate(b.x + b.vx * grow * 2, b.y + b.vy * grow * 2); g.rotate(b.rot); g.drawImage(b.im, -r, -r, r * 2, r * 2); g.restore(); }
      if (opt.base) opt.base(g, W, H);
      let on = dabs.length > 0;
      for (const [i, v] of amp) {
        const age = now - v.t0, a = v.a * Math.exp(-age / 520); if (a < .02) { amp.delete(i); continue; } on = true;
        const s = opt.line(i), dx = s[2] - s[0], dy = s[3] - s[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, col = opt.color(i), w = opt.width(i);
        const max = Math.min(opt.maxAmp * scale, L * .04) * a, cx = s[0] + dx * (.5 + (v.k - .5) * .35), cy = s[1] + dy * (.5 + (v.k - .5) * .35);
        const bow = (o, lw, al) => { g.globalAlpha = al; g.lineWidth = lw; g.beginPath(); g.moveTo(s[0], s[1]); g.quadraticCurveTo(cx + nx * o * 2, cy + ny * o * 2, s[2], s[3]); g.stroke(); };
        g.strokeStyle = col; g.lineCap = 'round';
        if (still.matches) { bow(0, w + 1.6, Math.min(1, a * 1.4)); continue; }
        g.globalAlpha = .13 + .12 * a; g.fillStyle = col; g.beginPath(); g.moveTo(s[0], s[1]); g.quadraticCurveTo(cx + nx * max * 2, cy + ny * max * 2, s[2], s[3]); g.quadraticCurveTo(cx - nx * max * 2, cy - ny * max * 2, s[0], s[1]); g.fill();
        bow(max, .7, .28 * a + .05); bow(-max, .7, .28 * a + .05); bow(max * Math.sin(age / 11 + i), w, .5 + .4 * a);
      }
      g.globalAlpha = 1; return on;
    }
    function frame(ts) { raf = 0; if (d.hidden) { amp.clear(); dabs.length = 0; paint(ts); return; } last = ts; if (paint(ts)) raf = requestAnimationFrame(frame); }
    function dab(x, y, c, r, life) { if (!sheet) return; dabs.push({ x, y, im: stamp(c, (Math.random() * 3) | 0), r, t0: performance.now(), life, hold: 1, rot: Math.random() * 6.28, a: .95, vx: 0, vy: -3 }); while (dabs.length > 90) dabs.shift(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    return { size, hit, dab, redraw: () => { if (!raf) paint(performance.now()); }, stop() { cancelAnimationFrame(raf); raf = 0; amp.clear(); dabs.length = 0; paint(performance.now()); }, get busy() { return !!raf; } };
  }

  const STR = /*@strings*/[[0.72679,0.15347,0.76801,0.76078],[0.73394,0.15895,0.77274,0.74178],[0.74088,0.16261,0.77694,0.72205],[0.74707,0.16882,0.78125,0.70231],[0.75342,0.17357,0.78561,0.68331],[0.75982,0.18088,0.7899,0.66395],[0.7658,0.18819,0.79429,0.64604],[0.77165,0.19622,0.7984,0.62741],[0.77805,0.20536,0.80276,0.6095],[0.78461,0.21267,0.80669,0.59123],[0.79017,0.22107,0.8111,0.57369],[0.79655,0.22948,0.81516,0.55652],[0.80248,0.23642,0.81932,0.53934],[0.8084,0.24409,0.82379,0.52144],[0.81446,0.2503,0.82761,0.50426],[0.82023,0.25579,0.83147,0.48672],[0.82529,0.25944,0.83607,0.46991],[0.83093,0.26127,0.83977,0.45347],[0.83612,0.26127,0.84368,0.4363],[0.8414,0.25944,0.84759,0.41839],[0.84619,0.25579,0.85216,0.40195],[0.85121,0.25286,0.85599,0.38477],[0.85624,0.24921,0.86007,0.3676],[0.86061,0.24555,0.86438,0.35079],[0.86536,0.24117,0.86779,0.33362],[0.86898,0.23569,0.87148,0.31681],[0.87186,0.23021,0.8753,0.29927]]/*strings@*/;
  const N = STR.length, INK = (i) => (i % 7 === 0 ? '#A33127' : i % 7 === 3 ? '#1F2A4A' : '#8A6A42');
  const layer = el('div', 'hp-layer'), cv = el('canvas', 'hp-cv'), hitBox = el('div', 'hp-hit');
  cv.setAttribute('aria-hidden', 'true');
  hitBox.tabIndex = 0; hitBox.setAttribute('role', 'application'); hitBox.setAttribute('aria-label', '可以彈的豎琴，' + N + ' 條弦。左右方向鍵一條一條撥，A 到 L 鍵也可以撥。');
  layer.append(cv, hitBox);
  const acts = el('div', 'hp-acts'), play = el('button', 'hp-b hp-go', '<span>撥撥看</span>'); play.type = 'button';
  acts.append(play);
  acts.style.visibility = 'hidden'; setTimeout(() => { acts.style.visibility = ''; }, 1200);
  root.append(layer, acts);
  let box = { x: 0, y: 0, w: 0, h: 0 }, o = { x: 0, y: 0 }, gap = 0;
  const PAD = 70;
  const px = (i) => { const s = STR[i]; return [s[0] * box.w + box.x - o.x, s[1] * box.h + box.y - o.y, s[2] * box.w + box.x - o.x, s[3] * box.h + box.y - o.y]; };
  const stage = Stage(cv, { line: px, color: INK, width: (i) => (i % 7 === 0 || i % 7 === 3 ? 1.5 : 1) * Math.max(.8, box.w / 1389), maxAmp: 5.2, spread: 1, count: () => N });
  function place() {
    const R = root.getBoundingClientRect(), r = img.getBoundingClientRect(); if (!r.width) return;
    const cs = getComputedStyle(img), ar = 1916 / 821; let w = r.width, h = r.height, x = r.left - R.left, y = r.top - R.top;
    if (cs.objectFit === 'cover' && Math.abs(w / h - ar) > .01) { const [ox, oy] = cs.objectPosition.split(' ').map((v) => parseFloat(v) / 100), W0 = Math.max(w, h * ar), H0 = W0 / ar; x += (w - W0) * ox; y += (h - H0) * oy; w = W0; h = H0; }
    box = { x, y, w, h };
    const xs = STR.flatMap((s) => [s[0], s[2]]), ys = STR.flatMap((s) => [s[1], s[3]]);
    const L = Math.min(...xs) * w + x, Rr = Math.max(...xs) * w + x, T = Math.min(...ys) * h + y, B = Math.max(...ys) * h + y;
    const p = Math.min(PAD, w * .06); o = { x: L - p, y: T - p };
    layer.style.cssText = `transform:translate(${o.x}px,${o.y}px);width:${Rr - L + 2 * p}px;height:${B - T + 2 * p}px`;
    stage.size(Rr - L + 2 * p, B - T + 2 * p);
    gap = (STR[N - 1][0] - STR[0][0]) * w / (N - 1);
    const out = Math.max(10, gap * 2), poly = [...STR.map((_, i) => px(i).slice(0, 2)), ...STR.map((_, i) => px(i).slice(2)).reverse()]; poly[0][0] -= out; poly[N - 1][0] += out; poly[N][0] += out; poly[2 * N - 1][0] -= out; // 兩邊多留一點，從琴弦外面開始刮也行
    hitBox.style.clipPath = 'polygon(' + poly.map((q) => q.map((v) => v.toFixed(1) + 'px').join(' ')).join(',') + ')';
    acts.style.setProperty('--ax', x + 'px'); acts.style.setProperty('--ay', y + 'px'); acts.style.setProperty('--aw', w + 'px'); acts.style.setProperty('--ah', h + 'px'); acts.style.setProperty('--vt', r.top - R.top + 'px'); acts.style.setProperty('--vh', r.height + 'px');
    root.classList.toggle('hp-fine', gap >= 5.6);
  }
  const ro = new ResizeObserver(place); ro.observe(root); ro.observe(img); if (!img.complete) img.addEventListener('load', place, { once: true }); place();

  let armed = false, count = 0, lastPt = null, lastI = -1, down = false, kb = 0;
  function pluck(i, t, vel, sound = true) { stage.hit(i, t, vel); if (!sound) return; A.note(penta(white(i)), vel); if (++count === 7) { after(); hintShow(); } }
  function cross(a, b) {
    const r = [];
    for (let i = 0; i < N; i++) { const s = px(i), x1 = s[2] - s[0], y1 = s[3] - s[1], x2 = b[0] - a[0], y2 = b[1] - a[1], D = x1 * y2 - y1 * x2; if (!D) continue; const t = ((a[0] - s[0]) * y2 - (a[1] - s[1]) * x2) / D, u = ((a[0] - s[0]) * y1 - (a[1] - s[1]) * x1) / D; if (t >= 0 && t <= 1 && u > 0 && u <= 1) r.push([u, i, t]); }
    return r.sort((m, n) => m[0] - n[0]);
  }
  function nearest(p) { let best = [1e9, 0, .5]; for (let i = 0; i < N; i++) { const s = px(i), dx = s[2] - s[0], dy = s[3] - s[1], t = Math.max(0, Math.min(1, ((p[0] - s[0]) * dx + (p[1] - s[1]) * dy) / (dx * dx + dy * dy))), q = Math.hypot(p[0] - s[0] - dx * t, p[1] - s[1] - dy * t); if (q < best[0]) best = [q, i, t]; } return best; }
  const at = (e) => { const r = layer.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const arm = () => { armed = true; setTimeout(hintShow, 0); A.wake(); A.warm(); root.classList.add('hp-on'); };
  const small = () => gap < 5.6;
  const noSel = (on) => { root.style.userSelect = root.style.webkitUserSelect = on ? 'none' : ''; if (on) { const q = getSelection(); if (q) q.removeAllRanges(); } };
  const fresh = gate(), ring = ringOn(layer); let touched = false;
  function feed(p) { if (lastPt) { const sp = Math.hypot(p[0] - lastPt[0], p[1] - lastPt[1]); for (const [, i, t] of cross(lastPt, p)) { if ((i === lastI && down) || !fresh(i)) continue; lastI = i; pluck(i, t, armed ? Math.min(.95, .5 + sp / 60) : .5, armed); } } lastPt = p; }
  hitBox.addEventListener('pointerenter', (e) => { if (small()) return; touched = true; lastPt = null; if (e.pointerType !== 'mouse') return; A.warm(); makeStamps(); const g = inp.prev(e.timeStamp); if (g) { lastPt = at({ clientX: g[0], clientY: g[1] }); feed(at(e)); } hintShow(); });
  hitBox.addEventListener('pointerdown', (e) => {
    if (e.button) return; A.warm(); makeStamps(); if (small()) return;
    down = true; touched = true; noSel(1); arm(); lastPt = at(e); const [, i, t] = nearest(lastPt); lastI = i; fresh(i); pluck(i, t, .85);
  });
  hitBox.addEventListener('pointermove', (e) => {
    if (small()) return;
    if (e.pointerType === 'mouse' && (e.buttons & 1) && !down) { down = true; lastI = -1; arm(); noSel(1); }
    const list = (e.getCoalescedEvents && e.getCoalescedEvents()) || [e], p = at(e);
    for (const ev of list.length ? list : [e]) feed(at(ev));
    if (e.pointerType === 'mouse') { const [q, i, t] = nearest(p); if (q < gap * 1.6) { const z = px(i); ring.at(z[0] + (z[2] - z[0]) * t, z[1] + (z[3] - z[1]) * t); } else ring.off(); }
  });
  root.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && e.target !== hitBox && !small() && !(e.buttons & 1)) feed(at(e)); }, { passive: true });
  hitBox.addEventListener('mousedown', (e) => { if (!small()) e.preventDefault(); });
  const up = () => { down = false; lastI = -1; if (armed) A.wake(); };
  hitBox.addEventListener('pointerup', up); hitBox.addEventListener('pointercancel', () => { up(); lastPt = null; }); hitBox.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !small()) feed(at(e)); up(); lastPt = null; ring.off(); }); for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { noSel(0); });
  hitBox.addEventListener('click', () => { if (small()) { A.wake(); openPlay(); } });
  hitBox.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; let i = -1; const L = 'asdfghjkl'.indexOf(e.key.toLowerCase());
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') i = kb = Math.min(N - 1, kb + 1); else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') i = kb = Math.max(0, kb - 1); else if (e.key === ' ' || e.key === 'Enter') i = kb; else if (L >= 0) i = kb = 7 + L; // A＝中央 C
    if (i < 0) return; e.preventDefault(); if (e.repeat && L >= 0) return; touched = true; arm(); pluck(i, .55, .8); { const z = px(i); ring.at(z[0] + (z[2] - z[0]) * .55, z[1] + (z[3] - z[1]) * .55); } hintShow();
  });
  hitBox.addEventListener('focus', () => { if (hitBox.matches(':focus-visible')) { A.warm(); hintShow(); } });
  hitBox.addEventListener('blur', () => ring.off()); img.draggable = false;
  const tipEl = el('p', 'hp-hint'); tipEl.setAttribute('aria-live', 'polite'); let shown = false;
  function hintShow() { if (small() || count >= 7) { tipEl.classList.remove('on'); return; } shown = true; const m = inp.mode, t = m === 'key' ? '按 A 到 L，或左右鍵' : m === 'touch' ? '手指滑過琴弦' : armed ? '滑鼠移過琴弦' : '點一下琴，打開聲音'; if (tipEl.textContent !== t) tipEl.textContent = t; tipEl.classList.add('on'); }
  acts.prepend(tipEl); inp.on(() => shown && hintShow());
  setTimeout(() => { if (touched || still.matches || small() || d.hidden || scrollY > 260 || d.querySelector('.in, .hp-view')) return; if (inp.mode === 'mouse') hintShow(); let k = 2; const go = () => { if (touched || k > 25) return; stage.hit(k, .45, .42, true); k++; setTimeout(go, 42); }; go(); }, 3200);
  for (const ev of ['pointerenter', 'focus', 'touchstart']) play.addEventListener(ev, () => A.warm(), { passive: true });
  play.addEventListener('click', () => { A.wake(); A.warm(); if (small()) { openPlay(); return; } arm(); sweep(); hitBox.focus({ preventScroll: true }); });
  let sw = 0; function sweep() { clearTimeout(sw); let k = 4; const step = () => { if (k > 24) return; pluck(k, .42 + k * .006, .62); k += 1; sw = setTimeout(step, 46 + (k > 18 ? (k - 18) * 12 : 0)); }; step(); }

  let more = null;
  const tail = () => `<p>不用先買琴，教室有琴可以彈。<b>${root.dataset.trial}</b></p><a class="btn btn-line btn-s" href="${root.dataset.line}" rel="noopener"><span>用 LINE 預約體驗課</span></a>`;
  function after() {
    if (more) return; more = el('div', 'hp-more', tail()); const m = muteBtn('hp-mute'); acts.append(m); const big = el('button', 'hp-b hp-big', '<span>放大來彈</span>'); big.type = 'button'; big.addEventListener('click', () => { A.wake(); openPlay(); }); acts.append(big);
    acts.append(more); root.classList.add('hp-done');
  }

  let view = null;
  function openPlay() {
    if (view) return; makeStamps(); A.wake(); A.warm();
    const back = d.activeElement, v = el('div', 'hp-view'); v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', '彈豎琴');
    const top = el('div', 'hp-vtop'), modes = el('div', 'hp-modes'), area = el('div', 'hp-area'), wood = el('canvas', 'hp-wood'), c = el('canvas', 'hp-vcv'), foot = el('div', 'hp-vfoot', tail());
    const close = el('button', 'hp-b hp-x', '<span>回到網站</span>'); close.type = 'button';
    modes.setAttribute('role', 'group'); modes.setAttribute('aria-label', '音階');
    const mk = (id, t) => { const b = el('button', 'hp-b', '<span>' + t + '</span>'); b.type = 'button'; b.dataset.m = id; b.addEventListener('click', () => { mode = id; paintModes(); size(); }); modes.append(b); };
    let mode = 'p'; mk('p', '輕鬆彈'); mk('d', '全部的弦'); const paintModes = () => modes.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === mode)));
    paintModes(); top.append(close, modes, muteBtn('hp-mute'));
    const tipT = () => (inp.mode === 'mouse' ? '滑鼠移過琴弦，就會響' : inp.mode === 'key' ? '按 A 到 L，或左右鍵' : '手指滑過琴弦，就會響'), tip = el('p', 'hp-tip', tipT()), unIn = inp.on(() => { if (!total) tip.textContent = tipT(); }); tip.setAttribute('aria-hidden', 'true');
    area.tabIndex = 0; area.setAttribute('role', 'application'); area.setAttribute('aria-label', '放大的豎琴。左右方向鍵一條一條撥，A 到 L 鍵也可以撥。按 Esc 回到網站。');
    const view0 = el('img', 'hp-far'); view0.alt = ''; const far = () => { if (!view0.src && A.loaded() >= 4) { view0.src = '/hopeharp-preview/salon/_r/static/art/intro/far-s.webp'; un0(); } }, un0 = A.onload(far); view0.onload = () => view0.classList.add('on'); view0.draggable = false;
    area.append(view0, wood, c, tip); v.append(top, area, foot); d.body.append(v);
    const notes = () => KEYS.filter((m) => (mode === 'd' ? true : penta(m) === m));
    let W = 0, H = 0, up = true, NN = [], L = [];
    const isC = (i) => NN[i] % 12 === 0, isF = (i) => NN[i] % 12 === 5;
    const st = Stage(c, { line: (i) => L[i], color: (i) => (isC(i) ? '#A33127' : isF(i) ? '#1F2A4A' : '#8A6A42'), width: (i) => (isC(i) || isF(i) ? 2.6 : 2) - i * .03, maxAmp: 11, spread: 1.7, count: () => NN.length });
    function size() {
      const r = area.getBoundingClientRect(); W = r.width; H = r.height; up = W >= H; NN = notes(); L = layout(W, H, up, NN.length);
      const k = Math.min(2, devicePixelRatio || 1); wood.width = W * k; wood.height = H * k; const g = wood.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); drawFrame(g, W, H, up, L, isC, isF, () => view && size()); st.size(W, H); st.redraw();
    }
    const ptr = new Map(), vg = gate(); let total = 0;
    const loc = (e) => { const r = area.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const go = (i, t, vel) => { st.hit(i, t, vel); A.note(NN[i], vel); if (++total === 1) { if (A.loaded() || A.muted) tip.classList.add('off'); else { tip.textContent = '琴音正在來，等一下下'; const un = A.onload(() => { un(); tip.classList.add('off'); }); } } if (total === 10) v.classList.add('hp-done'); };
    const cx = (a, b) => { const out = []; for (let i = 0; i < L.length; i++) { const s = L[i], x1 = s[2] - s[0], y1 = s[3] - s[1], x2 = b[0] - a[0], y2 = b[1] - a[1], D = x1 * y2 - y1 * x2; if (!D) continue; const t = ((a[0] - s[0]) * y2 - (a[1] - s[1]) * x2) / D, u = ((a[0] - s[0]) * y1 - (a[1] - s[1]) * x1) / D; if (t >= -.06 && t <= 1.06 && u > 0 && u <= 1) out.push([u, i, Math.max(.06, Math.min(.94, t))]); } return out.sort((m, n) => m[0] - n[0]); };
    const nr = (p) => { let b = [1e9, 0, .5]; for (let i = 0; i < L.length; i++) { const s = L[i], dx = s[2] - s[0], dy = s[3] - s[1], t = Math.max(0, Math.min(1, ((p[0] - s[0]) * dx + (p[1] - s[1]) * dy) / (dx * dx + dy * dy))), q = Math.hypot(p[0] - s[0] - dx * t, p[1] - s[1] - dy * t); if (q < b[0]) b = [q, i, t]; } return b; };
    area.addEventListener('pointerdown', (e) => { if (e.button) return; e.preventDefault(); A.wake(); try { area.setPointerCapture(e.pointerId); } catch {} const p = loc(e), [q, i, t] = nr(p); ptr.set(e.pointerId, { p, i }); vg(i); if (q < Math.max(26, (up ? W : H) / L.length * .7)) go(i, t, .85); area.focus({ preventScroll: true }); });
    const vr = ringOn(area); let hv = null;
    const run = (o, p) => { const sp = Math.hypot(p[0] - o.p[0], p[1] - o.p[1]); for (const [, i, t] of cx(o.p, p)) { if (i === o.i || !vg(i)) continue; o.i = i; go(i, t, Math.min(.95, .5 + sp / 70)); } o.p = p; };
    area.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; const g = inp.prev(e.timeStamp); hv = { p: g ? loc({ clientX: g[0], clientY: g[1] }) : loc(e), i: -1 }; run(hv, loc(e)); });
    area.addEventListener('pointerleave', (e) => { if (hv && e.pointerType === 'mouse') run(hv, loc(e)); hv = null; vr.off(); });
    area.addEventListener('pointermove', (e) => { const mouse = e.pointerType === 'mouse', o = ptr.get(e.pointerId) || (mouse ? hv || (hv = { p: loc(e), i: -1 }) : null); if (!o) return; const list = (e.getCoalescedEvents && e.getCoalescedEvents()) || [e]; for (const ev of list.length ? list : [e]) run(o, loc(ev)); if (hv) hv.p = o.p; if (mouse) { const [q, i, t] = nr(o.p); if (q < 22) { const z = L[i]; vr.at(z[0] + (z[2] - z[0]) * t, z[1] + (z[3] - z[1]) * t); } else vr.off(); if (o === hv && q > 8) o.i = -1; } });
    const end = (e) => ptr.delete(e.pointerId); area.addEventListener('pointerup', end); area.addEventListener('pointercancel', end);
    let kk = 7; v.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); shut(); return; }
      if (e.key === 'Tab') { const f = [...v.querySelectorAll('a[href],button,[tabindex="0"]')], i = f.indexOf(d.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } return; }
      if (d.activeElement !== area || e.ctrlKey || e.metaKey || e.altKey) return; let i = -1; const q = 'asdfghjkl'.indexOf(e.key.toLowerCase());
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') i = kk = Math.min(L.length - 1, kk + 1); else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') i = kk = Math.max(0, kk - 1); else if (e.key === ' ' || e.key === 'Enter') i = kk; else if (q >= 0) { i = kk = Math.min(L.length - 1, 3 + q); if (e.repeat) return; }
      if (i < 0) return; e.preventDefault(); A.wake(); go(i, .55, .8);
    });
    const vo = new ResizeObserver(size); vo.observe(area);
    const prev = d.body.style.overflow; d.body.style.overflow = 'hidden'; d.body.classList.add('hp-lock');
    let viaPop = false; const pop = () => { viaPop = true; shut(); };
    try { history.pushState({ hh: 'play' }, ''); addEventListener('popstate', pop); } catch {}
    function shut() {
      if (!view) return; view = null; vo.disconnect(); st.stop(); un0(); unIn(); A.quiet(); removeEventListener('popstate', pop); v.remove(); d.body.style.overflow = prev; d.body.classList.remove('hp-lock');
      if (!viaPop) { try { if (history.state && history.state.hh === 'play') history.back(); } catch {} }
      if (total) after0(); if (back && back.focus) back.focus({ preventScroll: true });
    }
    close.addEventListener('click', shut); view = { shut }; size(); far(); area.focus({ preventScroll: true });
    if (!still.matches) { let k = 2; const run = () => { if (!view || total > 0 || k >= Math.min(L.length, 13)) return; st.hit(k, .5, .5); if (A.loaded() > 6) A.note(NN[k], .4); k++; setTimeout(run, 70); }; setTimeout(run, 350); }
  }
  function after0() { if (!small()) after(); }
  addEventListener('pageshow', (e) => { if (e.persisted && view) view.shut(); });

  /*@frame*/
  const wood = {}; const woodImg = (n) => wood[n] || (wood[n] = new Promise((ok) => { const i = new Image(); i.onload = () => { wood[n + '!'] = i; ok(i); }; i.onerror = () => ok(null); i.src = '/hopeharp-preview/salon/_r/static/art/intro/' + n + '.webp'; }));
  const NECK = [[.189,.828],[.119,.743],[.071,.678],[.04,.636],[.023,.61],[.023,.602],[.04,.607],[.071,.63],[.116,.667],[.175,.718],[.24,.774],[.308,.833],[.379,.89],[.438,.932],[.486,.963],[.517,.98],[.528,.986],[.517,.977],[.486,.949],[.435,.91],[.364,.85],[.274,.777],[.186,.701],[.124,.641],[.09,.61]];
  const neckAt = (u) => { const t = Math.max(0, Math.min(1, u)) * 24, i = Math.min(23, Math.floor(t)), f = t - i, a = NECK[i], b = NECK[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  const dims = (W, H, up) => { const L = up ? W : H, S = up ? H : W, nh = Math.min(S * .36, L * .23, 230), bh = Math.min(S * .17, 92); return { L, S, nh, bh, map: (u, v) => (up ? [u, v] : [v, H - u]) }; };
  function layout(W, H, up, n) {
    const { L, S, nh, bh, map } = dims(W, H, up), pad = L * .035;
    return Array.from({ length: n }, (_, i) => { const u = pad + (L - 2 * pad) * (i + .5) / n, [t, b] = neckAt(u / L), p = map(u - L * .004, (t + (b - t) * .62) * nh), q = map(u, S - bh * .46); return [p[0], p[1], q[0], q[1]]; });
  }
  function drawFrame(g, W, H, up, Ls, isC, isF, again) {
    const { L, S, nh, bh } = dims(W, H, up); g.clearRect(0, 0, W, H); g.save(); if (!up) { g.translate(0, H); g.rotate(-Math.PI / 2); }
    const ni = wood['neck!'], bi = wood['board!'];
    if (bi) g.drawImage(bi, 0, S - bh * 1.02, L, bh); if (ni) g.drawImage(ni, 0, 0, L, nh);
    if ((!ni || !bi) && again) Promise.all([woodImg('neck'), woodImg('board')]).then((r) => r[0] && r[1] && again());
    g.restore();
    Ls.forEach((s, i) => { // 弦：一條有粗細變化的墨線（不是等寬的直線）
      const n = 3, col = isC(i) ? '#A33127' : isF(i) ? '#1F2A4A' : '#9A7B52', w = (isC(i) || isF(i) ? 2.5 : 1.9) * (1 - i / Ls.length * .42);
      const dx = s[2] - s[0], dy = s[3] - s[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; g.fillStyle = col; g.globalAlpha = .92;
      g.beginPath(); for (let k = 0; k <= n; k++) { const t = k / n, h = w * (.46 + .12 * Math.sin(i * 2.1 + t * 5)); g[k ? 'lineTo' : 'moveTo'](s[0] + dx * t + nx * h, s[1] + dy * t + ny * h); } for (let k = n; k >= 0; k--) { const t = k / n, h = w * (.46 + .12 * Math.sin(i * 3.7 + t * 4)); g.lineTo(s[0] + dx * t - nx * h, s[1] + dy * t - ny * h); } g.fill(); g.globalAlpha = 1;
      const r = Math.max(3.4, Math.min(6.5, L / Ls.length * .13));
      for (const [x, y, k] of [[s[0], s[1], 1], [s[2], s[3], .62]]) { const q = r * k * (.9 + .2 * Math.abs(Math.sin(i * 12.9 + k * 4)));
        if (k === 1) { const a = -.5 + .5 * Math.sin(i * 7.3), t = q * 1.9; g.strokeStyle = '#4A3826'; g.lineWidth = q * .62; g.lineCap = 'round'; g.globalAlpha = .9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - (up ? 1.2 : 2.6)) * t, y + Math.sin(a - (up ? 1.2 : 2.6)) * t); g.stroke(); g.strokeStyle = '#A79A88'; g.lineWidth = q * .36; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a - (up ? 1.2 : 2.6)) * t, y + Math.sin(a - (up ? 1.2 : 2.6)) * t); g.stroke(); g.globalAlpha = 1; } g.fillStyle = 'rgba(80,50,24,.28)'; g.beginPath(); g.ellipse(x + q * .35, y + q * .5, q * 1.05, q * .95, .3, 0, 7); g.fill(); g.fillStyle = k === 1 ? '#8F8577' : '#6B5A44'; g.strokeStyle = '#4A3826'; g.lineWidth = .9; g.beginPath(); g.ellipse(x, y, q, q * .92, .2, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,250,236,.75)'; g.beginPath(); g.ellipse(x - q * .3, y - q * .32, q * .32, q * .2, -.6, 0, 7); g.fill(); }
    });
  }
  /*frame@*/

  function greet(snd) { if (still.matches) return; let k = 6; const step = () => { if (k > 22) return; stage.hit(k, .45, .6); if (snd) A.note(penta(white(k)), .4); k++; setTimeout(step, 52); }; setTimeout(step, 250); }
  window.HHHarp = { A, ICON, inp, gate, ringOn, greet, Stage, PIG, stamp, makeStamps, muteBtn, el, store, still, root, acts, place, openPlay, get view() { return view; }, penta, white, _dbg: () => ({ box, o, gap, STR, px }) };
})();
