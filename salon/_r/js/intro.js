(() => {
  const X = window.HHHarp; if (!X || location.pathname !== '/') return;
  const d = document, { el, A, Stage, store, still, acts, makeStamps, inp } = X, P = '/hopeharp-preview/salon/_r/static/art/intro/';
  const KEY = 'hh_garden', BACK = 'hh_garden_at', seen = store.get(KEY);
  const go0 = el('button', 'hp-b in-go', '<img src="' + P + 'arch-i.webp" width="28" height="42" alt="" loading="lazy"><span>' + (seen ? '再走一次花園' : '走進豎琴花園') + '</span>'); go0.type = 'button'; acts.prepend(go0); acts.style.visibility = '';
  const small = () => Math.max(d.documentElement.clientWidth, d.documentElement.clientHeight) * Math.min(2, devicePixelRatio || 1) < 1900 && d.documentElement.clientWidth < 1000;

  const blobs = {}, stopDl = new Set(), BMP = !!window.createImageBitmap && !!window.AbortController;
  const blob = (k) => blobs[k] || (blobs[k] = (() => { const c = new AbortController(); stopDl.add(c); return fetch(P + k + '.webp', { signal: c.signal }).then((r) => { if (!r.ok) throw new Error(k); return r.blob(); }).finally(() => stopDl.delete(c)).catch((e) => { delete blobs[k]; throw e; }); })());
  const viaImg = (k) => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = () => no(new Error(k)); i.src = P + k + '.webp'; });
  const load = (name, sz) => { const k = name + (sz && small() ? '-s' : ''); return BMP ? blob(k).then((b) => createImageBitmap(b)).catch((e) => { if (e.name === 'AbortError') throw e; return viaImg(k); }) : viaImg(k); };
  const SETS = [[['far', 1], ['arch', 1], ['near', 1], ['branch'], ['water']], [['bridge', 1], ['bridge-ink'], ['peg']]];
  const prefetch = () => { if (BMP) blob('far' + (small() ? '-s' : '')).then(() => SETS[0].slice(1).forEach(([n, z]) => blob(n + (z && small() ? '-s' : '')).catch(() => {}))).catch(() => {}); };
  for (const ev of ['pointerenter', 'touchstart', 'focus']) go0.addEventListener(ev, prefetch, { passive: true });
  go0.addEventListener('click', () => open());

  const ARC = [
    { box: [1146, 420, 1284, 680], n: [79, 81, 84, 86, 88], L: [[1175, 468, 1204, 610], [1190, 466, 1214, 588], [1206, 474, 1224, 564], [1222, 480, 1234, 548], [1238, 484, 1245, 528]] },
    { box: [1330, 330, 1522, 690], n: [67, 69, 72, 74, 76, 79], L: [[1367, 384, 1408, 602], [1384, 380, 1419, 578], [1408, 394, 1433, 546], [1425, 404, 1444, 526], [1445, 418, 1458, 494], [1465, 420, 1471, 460]] },
    { box: [1552, 205, 1764, 690], n: [55, 57, 60, 62, 64, 67, 69], L: [[1591, 268, 1635, 562], [1610, 270, 1648, 534], [1637, 282, 1665, 487], [1656, 300, 1678, 458], [1677, 316, 1693, 422], [1694, 318, 1704, 398], [1711, 316, 1715, 370]] },
  ];
  const CEG = [60, 64, 67, 69, 72, 76, 79, 84];
  const STOPS = [
    { id: 'arcade', dim: [1216, 821], x0: 700, cx: .618, size: [1.7, 1.15, .8, 1.36], H: ARC, say: { touch: '大琴、小琴，撥撥看。', mouse: '滑鼠移過琴弦，聽聽看。', key: '按 A 到 L，聽聽看。' }, href: '/hopeharp-preview/salon/harps/', go: '去看豎琴', see: '去看看：選一台琴' },
    { id: 'theatre', dim: [1256, 821], x0: 660, cx: .69, size: [1.86, 1.24, .94, 1.48], H: [{ box: [1476, 215, 1648, 530], n: CEG, L: [[1512, 278, 1542, 441], [1520, 276, 1550, 432], [1529, 278, 1557, 423], [1535, 282, 1560, 418], [1545, 288, 1566, 408], [1554, 296, 1573, 397], [1563, 302, 1579, 388], [1576, 306, 1587, 378]] }], shut: { touch: '滑一下，拉開布幕。', mouse: '拖一下，拉開布幕。', key: '按 A，拉開布幕。' }, say: { touch: '台上的琴，撥撥看。', mouse: '滑鼠移過琴弦，聽聽看。', key: '按 A 到 L，聽聽看。' }, href: '/hopeharp-preview/salon/events/', go: '去看活動', see: '去看看：音樂會與活動' },
    { id: 'bench', dim: [1226, 821], x0: 690, cx: .6, size: [1.62, 1.12, .82, 1.36], H: [{ box: [1570, 300, 1768, 670], n: CEG, L: [[1611, 378, 1650, 556], [1620, 369, 1656, 551], [1630, 367, 1662, 538], [1635, 370, 1666, 529], [1645, 376, 1672, 510], [1657, 385, 1680, 500], [1667, 391, 1687, 488], [1679, 394, 1697, 470]] }], say: { touch: '坐多久都可以，滑過會亮。', mouse: '坐多久都可以，滑鼠會點燈。', key: '坐多久都可以，按 A 到 L 點燈。' }, href: '/hopeharp-preview/salon/courses/senior/', go: '去看課程', see: '去看看：樂齡音樂課' },
  ];
  STOPS.forEach((q) => { q.hl = q.H.flatMap((h, k) => h.L.map((l, i) => ({ k, i, note: h.n[i], l }))); q.idx = q.hl.map((_, i) => i); q.byn = [...q.idx].sort((a, b) => q.hl[a].note - q.hl[b].note); });

  const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x), sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  let cur = null;
  function open(from) {
    if (cur) return; const back = d.activeElement; let dead = false; const timers = new Set();
    const wait = (ms) => new Promise((r) => { const t = setTimeout(() => { timers.delete(t); r(); }, ms); timers.add(t); });
    const v = el('div', 'in'); v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', '走進豎琴花園');
    const page = el('div', 'in-page'), top = el('div', 'in-top'), stage = el('div', 'in-stage'), cam = el('div', 'in-cam'), cap = el('div', 'in-cap'), say = el('p', 'in-say'), nav = el('div', 'in-btns in-nav');
    say.setAttribute('aria-live', 'polite'); stage.setAttribute('aria-hidden', 'true');
    const btn = (t, f, cls = '') => { const b = el('button', 'hp-b ' + cls, '<span>' + t + '</span>'); b.type = 'button'; b.addEventListener('click', f); return b; };
    const skip = btn('直接看網站', () => close(true), 'in-skip');
    const path = el('span', 'in-path'), lv = el('span'), pn = el('b'); path.setAttribute('role', 'img'); path.append(lv, pn);
    const bk = btn('', () => step(-1), 'in-back'), main = btn('伴著琴聲走', () => act(), 'in-main'), quiet = btn('安靜地走', () => { pick(false); }, 'in-quiet'), see = el('a', 'hp-b in-see', '<span>去看看</span>'), third = el('span', 'in-third');
    bk.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg>'; bk.setAttribute('aria-label', '回上一站');
    const sb = btn('', () => setSnd(!snd), 'hp-mute'); let snd = false;
    const paintS = () => { sb.innerHTML = X.ICON[snd ? 'on' : 'off'] + '<span>' + (snd ? '聲音開' : '聲音關') + '</span>'; sb.setAttribute('aria-pressed', String(snd)); sb.setAttribute('aria-label', snd ? '聲音現在是開的，按一下關掉' : '聲音現在是關的，按一下打開'); };
    const getStop = () => [...new Set(STOPS[at - 2].hl.map((x) => x.note))].forEach((m, i) => wait(60 + i * 45).then(() => { if (!dead) A.get([m]); }));
    function setSnd(on) { snd = on; if (on) { A.muted = false; A.wake(); A.get([60, 67, 76, 72, 79]); if (STOPS[at - 2]) getStop(); } else A.quiet(); paintS(); }
    const note = (m, vl, dl) => { if (snd) A.note(m, vl, dl); };
    third.append(quiet, see); nav.append(bk, main, third); top.append(sb, path, skip); cap.append(say, nav); stage.append(cam); page.append(top, stage, cap); v.append(page); paintS();
    let said = ''; const line = (t) => { if (said === t) return; said = t; if (still.matches || !say.animate || !say.textContent) { say.getAnimations && say.getAnimations().forEach((x) => x.cancel()); say.textContent = t; return; } const a = say.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-5px)' }], { duration: 140, fill: 'forwards' }); a.onfinish = () => { say.textContent = said; a.cancel(); say.animate([{ opacity: 0, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' }); }; };
    const show = (n, on) => n.classList.toggle('off', !on);

    const N = STOPS.length + 3, DOOR = N - 1; let W, H, G, S = [], sA;
    for (let i = 0; i < N; i++) { const q = el('img'); q.src = P + 'leaf' + (i % 3) + '.webp'; q.alt = ''; q.width = 16; q.height = 20; lv.append(q); }
    const IMG = { far: [1536, 1024], bridge: [1536, 1024], arch: [1024, 1536], door: [1024, 1536], near: [1536, 504], branch: [936, 430] }; STOPS.forEach((q) => { IMG[q.id] = q.dim; }); IMG.mead = IMG.mead2 = [1536, 600];
    function geo() {
      const r = stage.getBoundingClientRect(); W = stage.clientWidth || r.width; H = stage.clientHeight || r.height; const tall = W < H * .95;
      const bw = tall ? Math.min(W * 1.17, H * .86) : Math.min(W * .62, H * 1.02), bh = bw / 1.5, by = H - bh * (tall ? 1.03 : .93), bx = W / 2 - bw * .5013;
      const vx = W / 2, wl = by + bh * .392;
      const fw = tall ? Math.max(W * 2.05, H * .98) : Math.max(bw * 1.3, Math.min(W * 1.02, H * 1.75)), fh = fw / 1.5, fx = vx - fw * .5045, fy = wl - fh * .708;
      const aw = fw * .141, ah = aw * 1.5, ax = vx - aw * .478, ay = fy + fh * .583 - ah * .925, vy = fy + fh * .583 - ah * .24;
      const nw = tall ? W * 1.8 : Math.max(W * 1.12, bw * 1.15), nh = nw * 504 / 1536, rw = tall ? W * 1.02 : Math.min(W * .58, 900);
      const dw = tall ? Math.min(H * .96 / 1.5, W * 1.22) : Math.min(W * .7, H * 1.12);
      G = { tall, vx, vy, bridge: [bx, by, bw], far: [fx, fy, fw], arch: [ax, ay, aw], near: [W / 2 - nw / 2, H - nh * (tall ? .98 : .86), nw], branch: [W - rw * .995, tall ? 34 : -H * .02, rw], door: [W / 2 - dw * .505, tall ? H - dw * 1.5 * .985 : H * .54 - dw * .75, dw] };
      STOPS.forEach((q) => { const z = q.size, w = tall ? Math.min(W * z[0], H * z[1]) : Math.min(W * z[2], H * z[3]); G[q.id] = [W / 2 - w * q.cx, H * (tall ? .985 : 1.035) - w * q.dim[1] / q.dim[0], w]; }); { const w = tall ? Math.max(W * 2.8, H * 1.5) : Math.max(W * 1.26, H * 1.9); G.mead = [vx - w * .5045, vy - w * .225, w]; G.mead2 = G.mead; }
      sA = Math.log(Math.max(W, H * .8) * 1.2 / (aw * .62)); S = [Math.log(.78), 0]; STOPS.forEach((_, i) => S.push(sA + .22 + i * 1.7)); S.push(S[N - 2] + 1.6);
    }
    let sized = false; const box = {}, isW = { far: 1, bridge: 1, door: 1, theatre: 1, bench: 1 };
    ['far', 'mead', 'mead2', 'door', ...STOPS.map((q) => q.id).reverse(), 'arch', 'bridge', 'branch', 'near'].forEach((n) => { const b = el(isW[n] ? 'div' : 'canvas', 'in-l in-' + n); b.style.opacity = 0; cam.append(b); box[n] = { n: b, o: 0, ready: false }; });
    function paint(c, bmp) { c.width = bmp.width || bmp.naturalWidth; c.height = bmp.height || bmp.naturalHeight; const g = bmp.close && c.getContext('bitmaprenderer'); if (g) g.transferFromImageBitmap(bmp); else c.getContext('2d').drawImage(bmp, 0, 0); return c; }
    function fit() { for (const n in box) { const [w0, h0] = IMG[n], w = G[n][2], q = box[n].n.style; q.width = w + 'px'; q.height = w * h0 / w0 + 'px'; } cv.style.width = W + 'px'; cv.style.height = H + 'px'; if (sized) st.size(W, H); }
    const put = (n, x, y, k, o, flip) => { const b = box[n]; if (!b.ready || o < .004) o = 0; if (!o && !b.o) return; if (o) b.n.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${flip ? (-k).toFixed(5) + ',' + k.toFixed(5) : k.toFixed(5)})`; if (b.o !== o) { b.o = o; b.n.style.opacity = o.toFixed(3); } };
    function prime(n) { const b = box[n]; b.ready = true; if (b.o) return; b.n.style.transform = `translate3d(${W / 2}px,${H / 2}px,0) scale(.02)`; b.n.style.opacity = .01; wait(160).then(() => { if (!dead && !b.o) b.n.style.opacity = 0; }); }
    const zoom = (n, k, o, dx = 0, dy = 0, flip) => { const [a, y, w] = G[n], x = flip ? W - a - w : a; put(n, G.vx + (x - G.vx) * k + dx + (flip ? w * k : 0), G.vy + (y - G.vy) * k + dy, k, o, flip); };
    function render() {
      const k = Math.exp(s), bob = still.matches ? 0 : Math.sin(walked * 9) * Math.min(1, Math.abs(vel) * 1.3) * (G.tall ? 2.6 : 3.4);
      cam.style.transform = `translate3d(0,${bob.toFixed(2)}px,0)`;
      zoom('far', k, 1 - sm(sA - 1.05, sA + .08, s)); zoom('arch', k, 1 - sm(sA - .22, sA + .02, s)); zoom('bridge', k, bridgeOn ? 1 - sm(sA - 1.15, sA - .55, s) : 0);
      if (s < 1) { const a = s + .25, p = Math.max(0, s); zoom('near', Math.exp((G.tall ? .24 : .73) * a + 3.2 * p * p + p), 1 - sm(.05, .5, s)); zoom('branch', Math.exp(1.05 * a + 2.4 * p * p), 1 - sm(.08, .62, s)); }
      else { let m = 0; STOPS.forEach((_, i) => { if (Math.abs(s - S[i + 2]) < Math.abs(s - S[m + 2])) m = i; }); const ds = s - S[m + 2], fl = m !== 1, kk = [1, 1.16, 1.06][m], xx = [0, .05, -.06][m] * W, p = Math.max(0, ds), e = 1 - sm(-.9, .05, ds), kn = kk * Math.exp(ds * .3 + .5 * p * p), o = sm(-.85, -.3, ds), nb = G.near[2] * 504 / 1536; put('near', G.vx + (fl ? 1 : -1) * G.near[2] * kn / 2 + xx + (fl ? -1 : 1) * W * .3 * p, H - nb * kn * .94 + H * (.16 * e + [0, .05, .03][m]), kn, o * (1 - sm(.3, 1.05, ds)), fl); zoom('branch', [1, .82, .94][m] * Math.exp(ds * .3 + p * p), o * (1 - sm(.1, .6, ds)), (fl ? -1 : 1) * W * (.5 * p + [.1, .13, .16][m]), -H * (.12 * e + [.035, .13, .07][m]), fl); }
      let cm = null; STOPS.forEach((q, i) => { const z = spot(q.id, s - S[i + 2], i ? (i % 2 ? 1 : -1) : 0, i % 2 ? 1 : -1, sm(.35, 1.2, s)); if (q === cq) cm = z; });
      { let j = 0; while (j < STOPS.length - 1 && s > S[j + 3] - .85) j++; for (const n of [j - 1, j]) { const q = s - S[n + 2], l = n === STOPS.length - 1; if (n >= 0) zoom(n % 2 ? 'mead2' : 'mead', Math.exp(q * .27), (sm(-.6, 0, q) * .5 + sm(0, .5, q) * .42) * (1 - sm(1.1, 1.65, q) * (l ? .5 : 1)), 0, 0, n % 2 === 0); } if (s < S[2] - .7) zoom('mead', 1, 0); if (j === 0 || s < S[3] - .85) put('mead2', 0, 0, 1, 0); }
      if (dusk) { const o = (sm(-.45, .06, s - S[STOPS.length + 1]) * .23).toFixed(2); if (dusk.o !== o) dusk.style.opacity = dusk.o = o; }
      const dd = s - S[DOOR]; spot('door', dd, 1, 0, 1); if (dawn) { const o = (sm(-.5, .05, dd) * .55).toFixed(2); if (dawn.o !== o) { dawn.o = o; dawn.style.opacity = o; } }
      let m = 1; if (s >= 1.2) { m = 2; while (m < N - 2 && s > (S[m] + S[m + 1]) / 2) m++; } if (m !== mode) { mode = m; cq = STOPS[Math.max(0, m - 2)]; st.stop(); }
      const [kz, kx] = m === 1 ? [k, 0] : cm, o = m === 1 ? sm(-.22, -.08, s) * (1 - sm(.02, .34, s)) : 1 - sm(.06, .3, Math.abs(s - S[m]));
      const os = o.toFixed(2); if (cvO !== os) { cvO = os; cv.style.opacity = os; } if (o) cv.style.transform = kz === 1 && !kx ? 'none' : `translate3d(${(G.vx * (1 - kz) + kx).toFixed(2)}px,${(G.vy * (1 - kz)).toFixed(2)}px,0) scale(${kz.toFixed(5)})`;
    }
    function spot(n, q, side, exit, o0) { const p = Math.max(0, q), inn = side * W * .5 * (1 - sm(-1.55, 0, q)), out = exit * (W * .5 + G[n][2] * .8) * p * p * .76, k = exit && p ? Math.exp(.5 * p + (1 - Math.exp(-3 * p)) / 6) : Math.exp(q); zoom(n, k, q < -2.9 ? 0 : (side ? sm(-1.4, -.8, q) : 1) * o0 * (exit ? 1 - sm(.85, 1.3, q) : 1), inn + out); return [k, inn + out]; }

    let s = 0, goal = 0, target = 0, vel = 0, walked = 0, at = 0, dest = 0, raf = 0, last = 0, mode = 1, cvO = '', bridgeOn = false, leaving = false, slow = 0, lowQ = false, ui = -1, crossing = false;
    function tick(now) {
      raf = 0; if (dead) return; const dt0 = last ? now - last : 16.7, dt = Math.min(lowQ ? .14 : .06, dt0 / 1000); last = now;
      if (dt0 > 26 && dt0 < 250) { if (++slow > 8 && !lowQ) { lowQ = true; opt.dpr = 1; st.size(W, H); v.classList.add('in-low'); } } else if (slow > 0) slow -= .25;
      goal += (target - goal) * (1 - Math.exp(-dt / .16));
      const T = leaving ? .42 : .5, om = 2 / T, x = om * dt, ex = 1 / (1 + x + .48 * x * x + .235 * x * x * x), mx = 1.02 * T, c0 = s - goal, ch = c0 > mx ? mx : c0 < -mx ? -mx : c0, tmp = (vel + om * ch) * dt; vel = (vel - om * tmp) * ex; const ns = s - ch + (ch + tmp) * ex; walked += Math.abs(ns - s); s = ns;
      let busy = Math.abs(target - s) > .0006 || Math.abs(vel) > .002; if (!busy) { s = goal = target; vel = 0; }
      busy = grow(dt) || busy; busy = drape(dt) || busy; if (leaving) busy = wash(dt) || busy; else busy = arrive(dt) || busy;
      render(); if (busy) raf = requestAnimationFrame(tick); else last = 0;
    }
    const kick = () => { if (!raf && !dead) { last = 0; raf = requestAnimationFrame(tick); } };
    function arrive(dt) { if (ui !== dest && Math.abs(s - S[dest]) < (dest === 1 && at === 0 ? .1 : .42)) { at = dest; setUI(); } if (drawn < 1 && s > -.13 && s < .5 && bridgeOn) { drawn = Math.min(1, drawn + dt / .55); st.redraw(); return true; } return false; }
    const ready = [], need = (i) => ready[i] || (ready[i] = build(i).catch((e) => { ready[i] = null; throw e; })), upTo = (i) => Promise.all(Array.from({ length: i + 1 }, (_, j) => need(j)));
    const ahead = (i, ms) => wait(ms).then(() => { if (!dead && !leaving && at === i && i < DOOR) return need(i + 1).then(() => { if (!dead && at === i && vel === 0 && i + 2 < N) return need(i + 2); }); }).catch(() => {});
    let tok = 0;
    async function walkTo(i) {
      if (dead || leaving || i < 0 || i >= N) return; const me = ++tok;
      let ok = false; const p = upTo(i).then(() => { ok = true; }); p.catch(() => {});
      await Promise.race([p, wait(60)]).catch(() => {}); if (dead || me !== tok) return;
      if (!ok) { const t = wait(240).then(() => { if (!ok && me === tok) line('畫還沒乾，等一下下。'); }); try { await Promise.race([p, wait(12000).then(() => { throw 0; })]); } catch { if (!dead && me === tok) line('網路有點慢，先看網站吧。'); crossing = false; return; } await t; if (dead || me !== tok) return; }
      dest = i; ui = -1; show(see, false); if (at > 1) line(''); stage.classList.remove('in-play', 'in-tap');       if (i === 2 && at === 1 && !still.matches && !lowQ) leaves();
      if (still.matches) { fadeTo(i); return; } target = S[i]; kick();
    }
    async function fadeTo(i) { const f = (a, b) => cam.animate([{ opacity: a }, { opacity: b }], { duration: 170, fill: 'forwards' }), a = f(1, 0); await wait(180); if (dead) return; s = goal = target = S[i]; vel = 0; drawn = 1; at = dest = i; setUI(); render(); st.redraw(); const b = f(0, 1); a.cancel(); await wait(180); b.cancel(); }
    const step = (k) => { const i = dest + k; if (dead || leaving) return; if (k > 0 && at === 0 && !picked) { pick(snd); return; } if (k > 0 && dest === 1 && strIx < 3) { strum(); return; } if (k > 0 && at === dest && shut()) { unveil(); return; } if (i === N) { enter(); return; } walkTo(i); };
    let picked = false; function pick(on) { if (main.disabled) return; picked = true; if (on) setSnd(true); step(1); }
    function act() { if (!picked) pick(true); else step(1); }
    function talk() { const q = STOPS[at - 2], m = inp.mode; line(shut() ? q.shut[m] : at === 0 ? '沿著河流，慢慢走。' : at === 1 ? (strIx < 3 ? { touch: '滑過三條弦，橋就會出現。', mouse: '滑鼠移過三條弦，橋就會出現。', key: '按 1、2、3，橋就會出現。' }[m] : '過了橋，就是花園。') : q ? q.say[m] : '門開著，進來坐坐，撥撥看。'); }
    const unIn = inp.on(() => { if (!dead && ui === dest && !leaving) talk(); });
    function setUI() {
      ui = dest; const q = STOPS[at - 2], b = at === 1 && strIx < 3;
      talk();
      main.firstChild.textContent = at === 0 && !picked ? '伴著琴聲走' : b ? '一次彈完' : shut() ? '拉開布幕' : at === DOOR ? '走進去' : '往前走';
      show(bk, at > 0); show(quiet, at === 0 && !picked); show(see, !!q); if (q) { see.href = q.href; see.firstChild.textContent = q.go; see.setAttribute('aria-label', q.see); }
      stage.classList.toggle('in-play', b || !!q); stage.classList.toggle('in-tap', !b && !q);
      path.setAttribute('aria-label', `第 ${at + 1} 站，共 ${N} 站`); pn.textContent = `${at + 1}／${N}`; [...lv.children].forEach((x, i) => { x.className = i < at ? 'was' : i === at ? 'now' : ''; });
      const f = d.activeElement; if (v.isConnected && (f === d.body || (f && f.classList.contains('off')))) main.focus({ preventScroll: true });
      if (at) ahead(at, 900); if (b) hint(); if (q) { if (snd) getStop(); hello(); }
    }

    const cv = el('canvas', 'in-cv'); stage.append(cv);
    const INK = ['#9C4433', '#8A6A42', '#344466'], NOTE = [60, 67, 76];
    const str = (i) => { const [bx, by, bw] = G.bridge, bh = bw / 1.5, o = (i - 1); return [G.vx + o * bw * .05, by + bh * .392, G.vx + o * bw * .27, by + bh * (o ? .865 : .885)]; };
    const toArc = (x, y) => { const [ax, ay, w] = G[cq.id], f = w / cq.dim[0]; return [ax + (x - cq.x0) * f, ay + y * f]; };
    const hs = (i) => { const l = cq.hl[i].l; return [...toArc(l[0], l[1]), ...toArc(l[2], l[3])]; };
    const on = [0, 0, 0]; let cq = STOPS[0], drawn = 0, strIx = 0, pegI = null, arc = 0;
    const opt = { dpr: 1.6, line: (i) => (mode === 1 ? str(i) : hs(i)), color: (i) => (mode === 1 ? INK[i] : cq.hl[i].note % 12 === 0 ? '#A33127' : '#7A5C34'), width: () => (mode === 1 ? Math.max(2.4, G.bridge[2] * .005) : Math.max(1.1, G[cq.id][2] * .0022)), maxAmp: 12, get spread() { return mode === 1 ? 1.5 : .72; }, count: () => (mode === 1 ? 3 : cq.hl.length), base: (g) => {
      if (drawn <= 0 || mode > 1) return;
      for (let i = 0; i < 3; i++) {
        const q = str(i), e = drawn * drawn * (3 - 2 * drawn), ex = q[0] + (q[2] - q[0]) * e, ey = q[1] + (q[3] - q[1]) * e, L = Math.hypot(ex - q[0], ey - q[1]) || 1, nx = -(ey - q[1]) / L, ny = (ex - q[0]) / L, w = Math.max(2.4, G.bridge[2] * .0064) * e, w0 = .8;
        const band = (o, k0, k1) => { g.beginPath(); for (const z of [-1, 1]) for (let n = 0; n <= 18; n++) { const t = z < 0 ? n / 18 : 1 - n / 18, ww = w0 + (w - w0) * t, k = (k0 + (k1 - k0) * t) * (1 + .22 * Math.sin(t * 23 + i * 2 + z) + .14 * Math.sin(t * 51 + i)), f = ww * (o + z * k); g.lineTo(q[0] + (ex - q[0]) * t + nx * f, q[1] + (ey - q[1]) * t + ny * f); } g.fill(); };
        if (!on[i]) { g.globalAlpha = .16; g.fillStyle = '#3D5566'; g.save(); g.translate(w * 1.6, w * 1.5); band(0, .8, .8); g.restore(); }
        g.globalAlpha = .62; g.fillStyle = '#4A3322'; band(0, .6, .58); g.globalAlpha = .7; g.fillStyle = INK[i]; band(0, .5, .48); g.globalAlpha = .45; band(.14, .22, .2); g.fillStyle = '#FFF6E2'; band(-.16, .06, .09);
        if (pegI && drawn > .9) { const z = G.bridge[2] * .062, h = z * 236 / 158; g.globalAlpha = Math.min(1, (drawn - .9) * 10); g.drawImage(pegI, q[2] - z / 2, q[3] - h * .34, z, h); }
      }
      if (arc > 0 && strIx === 0) { // 提示：鉛筆弧線＋指尖的一小圈濕痕
        const [, by, bw] = G.bridge, y = by + bw / 1.5 * .735, x0 = G.vx - bw * .3, x1 = G.vx + bw * .3, X1 = x0 + (x1 - x0) * arc, yy = (x) => y - Math.sin((x - x0) / (x1 - x0) * Math.PI) * bw * .05;
        g.strokeStyle = '#5A4632'; g.lineWidth = Math.max(1.4, bw * .003); g.lineCap = 'round'; g.globalAlpha = .55; g.setLineDash([1, 7]); g.beginPath(); for (let x = x0; x <= X1; x += 4) g[x === x0 ? 'moveTo' : 'lineTo'](x, yy(x)); g.stroke(); g.setLineDash([]);
        const r = Math.max(13, bw * .03); g.globalAlpha = .5; g.fillStyle = '#FFFDF8'; g.beginPath(); g.ellipse(X1, yy(X1), r, r * .94, .3, 0, 7); g.fill(); g.globalAlpha = .6; g.lineWidth = 1.4; g.beginPath(); g.ellipse(X1, yy(X1), r, r * .94, .3, 0, 7); g.stroke();
      }
      g.globalAlpha = 1;
    } };
    const st = Stage(cv, opt);

    let inkC, washC, inkB, washB, maskC, final, lamp, glass, dawn, dusk, inkP = 0, washP = 0, lampP = 0, inkT = 0, washT = 0, drawnBridge = false;
    function brush(c, b, p) { const g = c.getContext('2d'), w = c.width, h = c.height; g.globalCompositeOperation = 'copy'; g.drawImage(b, 0, 0); if (p < 1) { g.globalCompositeOperation = 'destination-in'; g.drawImage(maskC, 0, h * (1.06 - p * 1.22), w, w * 800 / 480 * 1.4); } }
    function lampTo(e) { lamp.style.opacity = glass.style.opacity = e; lamp.style.transform = `scale(${(.4 + .6 * e).toFixed(3)})`; }
    function grow(dt) {
      if (drawnBridge || !inkC) return false; let busy = false;
      if (inkP < inkT) { inkP = Math.min(inkT, inkP + dt / .95); brush(inkC, inkB, inkP); busy = true; }
      if (washP < washT) { busy = true; if (inkP > .16) { washP = Math.min(washT, washP + dt / 1.15); brush(washC, washB, washP); } }
      if (strIx > 2 && washP > .55 && lampP < 1) { lampP = Math.min(1, lampP + dt / .9); lampTo(1 - (1 - lampP) ** 3); busy = true; }
      if (strIx > 2 && washP > .45 && dest === 1 && !crossing) { crossing = true; walkTo(2); }
      if (strIx > 2 && washP >= 1 && lampP >= 1) { drawnBridge = true; final.style.opacity = 1; inkC.style.opacity = washC.style.opacity = 0; }
      return busy;
    }
    function pigment(list) { const n = el('canvas', 'in-pig'); n.width = n.height = 256; const g = n.getContext('2d'); list.forEach(([c, k, dx, dy, z, o]) => { const im = X.stamp(c, k); if (!im) return; const r = 85 * z; g.globalAlpha = o; g.drawImage(im, 128 + dx * 85 - r, 128 + dy * 85 - r, 2 * r, 2 * r); }); return n; }

    let cuC = null, panel, cmask, lamps, cuP = 0, cuT = 0, cuD = false, open = false;
    const shut = () => !open && !!STOPS[at - 2] && STOPS[at - 2].id === 'theatre';
    function drape(dt) { if (!cuC || cuP === cuT) return false; cuP += (cuT - cuP) * (1 - Math.exp(-dt * (cuD ? 16 : 3.1))); if (Math.abs(cuT - cuP) < .004) cuP = cuT; cloth(); return true; }
    function cloth() { const g = cuC.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(panel, -34 * cuP, 0, 378 * (1 - .85 * cuP), 500); g.globalCompositeOperation = 'destination-in'; g.drawImage(cmask, 0, 0, 378, 500); lamps.style.opacity = (1 - sm(.15, .85, cuP)).toFixed(2); }
    function unveil() { if (open) return; open = true; cuD = false; cuT = 1; played[at] = 1; if (still.matches) { cuP = 1; cloth(); } kick(); talk(); main.firstChild.textContent = '往前走'; [0, 2, 4, 5, 6, 5, 4, 2, 3, 5, 6, 7].forEach((j, k) => tone(j, .62 - k * .012, .5 + k * .19 + (k > 7 ? .12 : 0))); }
    let dots = 0, dl = null; function dot(p, dry) { if (dl && Math.hypot(p[0] - dl[0], p[1] - dl[1]) < 30) return; dl = p; dots++; const x = p[0] + Math.random() * 12 - 6, y = p[1] + Math.random() * 12 - 6; for (const [c, z] of [[dots % 5 ? 5 : 2, 22 + Math.random() * 12], [6, 11], [6, 8]]) st.dab(x, y, c, z, 7000); if (!dry) { played[at] = 1; if (dots % 2) note(CEG[Math.round(clamp(1.1 - p[1] / H * 1.2) * 7)], .34); } }

    async function build(i) {
      const alive = () => { if (dead) throw 0; };
      if (i === 0) {
        const far = await load('far', 1); alive(); box.far.n.append(paint(el('canvas', 'in-im'), far)); box.far.ready = true;
        const in1 = (n) => { if (!still.matches && n.animate && v.classList.contains('in-ready')) n.animate([{ opacity: 0 }, {}], 420); };
        Promise.all(SETS[0].slice(1).map((x) => load(...x))).then(async ([arch, near, branch, water]) => { if (dead) return; for (const [n, im] of [['arch', arch], ['near', near], ['branch', branch]]) { paint(box[n].n, im); box[n].ready = true; render(); in1(box[n].n); await wait(50); if (dead) return; } await wait(650); if (!dead) box.far.n.append(paint(el('canvas', 'in-im in-water'), water)); }).catch(() => {}); return;
      }
      if (i === 1) {
        const [bridge, ink, peg] = await Promise.all([...SETS[1].map((x) => load(...x)), makeStamps()]); alive(); pegI = peg;
        const b = box.bridge.n, done = strIx > 2;
        lamp = pigment([[2, 0, 0, .1, 1.35, .28], [5, 0, 0, .05, 1.15, .6], [5, 1, 0, .1, .85, .7]]); lamp.style.cssText = 'left:59.75%;top:-6%;width:39%;opacity:0'; b.append(lamp);
        if (!done) {
          const z = Math.round(Math.min(640, G.bridge[2] * Math.min(1.6, devicePixelRatio || 1))), hh = Math.round(z / 1.5), mk = (c = '') => { const q = el('canvas', c); q.width = z; q.height = hh; return q; };
          washB = mk(); washB.getContext('2d').drawImage(bridge, 0, 0, z, hh); await wait(24); alive();
          inkB = mk(); { const g = inkB.getContext('2d'); g.drawImage(washB, 0, 0); g.globalCompositeOperation = 'source-in'; g.globalAlpha = .6; g.fillStyle = '#F3E4C4'; g.fillRect(0, 0, z, hh); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; await wait(24); alive(); g.globalAlpha = .8; g.drawImage(ink, 0, 0, z, hh); g.drawImage(ink, 0, 0, z, hh); g.globalAlpha = .5; g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#A06A38'; g.fillRect(0, 0, z, hh); } await wait(24); alive();
          maskC = el('canvas'); maskC.width = 240; maskC.height = 400; { const g = maskC.getContext('2d'), n = [0, 0, 0, 0].map(() => [.5 + Math.random() * 5, Math.random() * 6.28]); g.scale(.5, .5); for (let x = 0; x < 480; x += 6) { if (x === 240) { await wait(24); alive(); } const y = 60 + n.reduce((a, q, j) => a + Math.sin(x / 480 * 6.28 * q[0] * (j + 1) + q[1]) * 22 / (j + 1), 0) + Math.random() * 9, gr = g.createLinearGradient(0, y - 18, 0, y + 46); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.35, 'rgba(0,0,0,.55)'); gr.addColorStop(.5, 'rgba(0,0,0,.42)'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(x, y - 18, 6, 800); } } await wait(24); alive();
          inkC = mk('in-im'); washC = mk('in-im'); brush(inkC, inkB, 0); await wait(24); alive(); brush(washC, washB, 0); b.append(inkC, washC); await wait(24); alive();
        }
        final = paint(el('canvas', 'in-im'), bridge); final.style.opacity = done ? 1 : .01; b.append(final);
        glass = el('canvas', 'in-im'); glass.width = 384; glass.height = 256; { const g = glass.getContext('2d'), x = 290.7, y = 50.9, w = 27.3, h = 22, gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(255,214,110,.5)'); gr.addColorStop(1, 'rgba(255,190,74,.72)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x + w * .02, y); g.lineTo(x + w * .98, y); g.lineTo(x + w * .83, y + h); g.lineTo(x + w * .18, y + h); g.fill(); } glass.style.opacity = 0; b.append(glass);
        if (done) { lampTo(1); drawnBridge = true; }
        sized = true; st.size(W, H); await wait(24); alive(); box.bridge.ready = bridgeOn = true; kick(); return;
      }
      if (i < DOOR) {
        const q = STOPS[i - 2], n = box[q.id].n, [b, f, p, m] = await Promise.all([load(q.id, 1), i === 2 && BMP && blob('far' + (small() ? '-s' : '')), ...(i === 3 ? [load('curtain'), load('curtain-m'), makeStamps()] : [makeStamps()])]); alive(); const low = (k) => { const c = el('canvas', 'in-im'); c.width = q.dim[0] / k; c.height = q.dim[1] / k; return c; };
        if (i === 4) { dusk = low(4); const g = dusk.getContext('2d'), w = dusk.width, h = dusk.height, o = el('canvas'); o.width = 34; o.height = 22; o.getContext('2d').drawImage(b, 2, 2, 30, 19); g.drawImage(o, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; const z = g.createLinearGradient(0, 0, 60, h); z.addColorStop(0, '#F6B84E'); z.addColorStop(.6, '#E7A24C'); z.addColorStop(1, '#8C86A0'); g.fillStyle = z; g.fillRect(0, 0, w, h); dusk.style.opacity = 0; await wait(24); alive(); }
        if (!isW[q.id]) paint(n, b); else n.append(paint(el('canvas', 'in-im'), b)); if (dusk && i === 4) n.append(dusk);
        if (i === 3) { panel = p; cmask = m; cuC = el('canvas', 'in-cv'); cuC.width = 378; cuC.height = 500; cuC.style.cssText = 'left:53.344%;top:9.744%;width:30.096%;height:60.901%'; lamps = low(3); const g = lamps.getContext('2d'); for (const [x, y, r] of [[798, 468, 46], [967, 490, 50], [1190, 455, 42], [1281, 640, 84]]) for (let k = 0; k < 3; k++) { const t = X.stamp(k ? 0 : 2, k), z = r / 3; g.globalAlpha = .62; if (t) g.drawImage(t, (x - 660) / 3 - z * .72, y / 3 - z, z * 1.44, 2 * z); } await wait(24); alive(); n.append(cuC, lamps); cloth(); }
        if (f) { await wait(24); const t = await createImageBitmap(f).catch(() => null); alive(); if (t) for (const k of ['mead', 'mead2']) { const c = box[k].n, g = c.getContext('2d'), h = c.height = t.width * .304; c.width = t.width; if (k === 'mead') { g.drawImage(t, 0, t.height * .325, t.width, t.height * .365, 0, 0, t.width, h); g.globalCompositeOperation = 'destination-in'; const z = g.createLinearGradient(0, 0, 0, h); [[0, 0], [.1, 1], [.86, 1], [1, 0]].forEach(([o, a]) => z.addColorStop(o, `rgba(0,0,0,${a})`)); g.fillStyle = z; g.fillRect(0, 0, t.width, h); } else g.drawImage(box.mead.n, 0, 0); prime(k); await wait(24); alive(); } }
        prime(q.id); await wait(170); kick(); return;
      }
      const [b] = await Promise.all([load('door', 1), makeStamps()]); alive(); box.door.n.append(paint(el('canvas', 'in-im'), b)); dawn = pigment([[5, 0, 0, -.1, 1, .8], [5, 2, .1, .3, .75, .7]]); dawn.style.cssText = 'left:20%;top:17.3%;width:72%;opacity:0'; box.door.n.append(dawn); prime('door'); await wait(170); kick();
    }

    async function start() {
      const i0 = from && from.i ? from.i : 0;
      A.light = true; main.disabled = quiet.disabled = true;
      if (i0) { picked = true; snd = !!from.snd && !A.muted; strIx = 3; on.fill(1); drawn = 1; mode = 0; at = dest = i0; open = i0 === 3; cuP = cuT = open ? 1 : 0; paintS(); } else v.classList.add('in-turn');
      setUI(); d.body.append(v); await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0))); if (dead) return;
      geo(); fit(); s = goal = target = S[i0]; if (!i0) skip.focus({ preventScroll: true });
      try { await Promise.race([upTo(i0), wait(12000).then(() => { throw 0; })]); } catch { if (!dead) line('網路有點慢，先看網站吧。'); return; }
      if (dead) return; st.redraw(); render(); v.classList.add('in-ready'); main.disabled = quiet.disabled = false; const f = d.activeElement; if (f === skip || f === d.body || f === main) main.focus({ preventScroll: true });
      wait(1100).then(() => { if (!dead && at === i0) A.prep(); });
      if (BMP && !i0) SETS[1].forEach(([n, z]) => blob(n + (z && small() ? '-s' : '')).catch(() => {})); ahead(i0, i0 ? 300 : 700);
    }
    let hinting = false; async function hint() {
      if (hinting) return; hinting = true;
      for (let n = 0; n < 5; n++) {
        await wait(n ? 3000 : 900); if (dead || at !== 1 || strIx) break;
        if (still.matches) { arc = 1; st.redraw(); break; }
        const t0 = performance.now(), hitN = [0, 0, 0];
        await new Promise((ok) => (function f() { if (dead || strIx || at !== 1) { arc = 0; return ok(); } const p = Math.min(1, (performance.now() - t0) / 1300); arc = p; for (let i = 0; i < 3; i++) if (!hitN[i] && p > .2 + i * .28) { hitN[i] = 1; st.hit(i, .72, .62); } st.redraw(); if (p < 1) requestAnimationFrame(f); else ok(); })());
        await wait(900); arc = 0; if (!dead) st.redraw();
      } hinting = false;
    }
    const played = []; async function hello() {
      const i = at, q = STOPS[i - 2], on = () => !dead && !leaving && at === i && dest === i && !played[i]; if (still.matches || played[i] || q.say0) return; q.say0 = 1;
      for (let n = 0; n < 3; n++) {
        await wait(n ? 3000 : 650); if (!on()) break;
        if (shut()) { cuT = .13; kick(); await wait(620); if (on() && !cuD) { cuT = 0; kick(); } }
        else if (q.id === 'bench') for (let k = 0; k < 4 && on(); k++) { dot([W * (.3 + k * .12), H * (.56 - Math.sin(k + 1) * .05)], true); await wait(210); }
        else for (let k = 0; k < q.H.length && on(); k++) { q.hl.forEach((x, j) => { if (x.k === k && x.i % 2 === 0) st.hit(j, .5, .42); }); await wait(330); }
      } q.say0 = 0;
    }

    function pluck(i, vl, silent) {
      st.hit(i, .5, vl); if (!silent) note(NOTE[i], vl); if (on[i]) return; on[i] = 1; strIx++; inkT = strIx === 1 ? .6 : 1; washT = strIx === 1 ? 0 : strIx === 2 ? .5 : 1;
      if (strIx === 3) { if (!silent) { note(72, .5, .12); note(79, .42, .26); } stage.classList.remove('in-play'); line('過了橋，就是花園。'); main.firstChild.textContent = '往前走'; }
      if (still.matches) { inkP = inkT; washP = washT; brush(inkC, inkB, inkP); brush(washC, washB, washP); if (strIx > 2) { lampP = 1; lampTo(1); } }
      kick();
    }
    let struck = false; function strum() { if (!inkC || struck) return; struck = true; const left = [0, 1, 2].filter((i) => !on[i]), L = left.length * .13; left.forEach((i, k) => { note(NOTE[i], .85, k * .13); if (!k) pluck(i, .85, true); else wait(still.matches ? 0 : k * 130).then(() => { if (!dead && !on[i]) pluck(i, .85, true); }); }); note(72, .5, L + .02); note(79, .42, L + .16); }
    const loc = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const nearest = (p, ids, line) => { let b = [1e9, -1]; for (const i of ids) { const q = line(i), dx = q[2] - q[0], dy = q[3] - q[1], t = clamp(((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy)), z = Math.hypot(p[0] - q[0] - dx * t, p[1] - q[1] - dy * t); if (z < b[0]) b = [z, i]; } return b; };
    const harpAt = (p) => cq.H.findIndex((h) => { const a = toArc(h.box[0], h.box[1]), b = toArc(h.box[2], h.box[3]); return p[0] > a[0] && p[0] < b[0] && p[1] > a[1] && p[1] < b[1]; });
    const tone = (j, vl, dl = 0) => { const m = at; note(cq.hl[j].note, vl, dl); if (dl && !still.matches) wait(dl * 1000).then(() => { if (!dead && mode === m) st.hit(j, .5, vl); }); else if (mode === m) st.hit(j, .5, vl); };
    const strings = () => at === 1 && strIx < 3 && !struck && bridgeOn && Math.abs(s - S[1]) < .12, here = () => !!STOPS[at - 2] && mode === at && Math.abs(s - S[at]) < .12, bench = () => cq.id === 'bench';
    let dn = null, hv = null; const fresh = X.gate(), glow = X.ringOn(stage);
    function sweep(o, p, vl, kind) { const ids = kind === 1 ? [0, 1, 2] : cq.idx, side = (q, z) => (q[2] - q[0]) * (z[1] - q[1]) - (q[3] - q[1]) * (z[0] - q[0]); for (const j of p[0] > o.p[0] ? ids : [...ids].reverse()) { const q = kind === 1 ? str(j) : hs(j), a = side(q, o.p), b = side(q, p); if ((a >= 0) === (b >= 0)) continue; const y = o.p[1] + (p[1] - o.p[1]) * (a / (a - b)); if (y < q[1] - 8 || y > q[3] + (kind === 1 ? 60 : 8) || j === o.i || !fresh(kind * 100 + j)) continue; o.i = j; o.hit = true; o.tap = false; if (kind === 1) pluck(j, vl); else { played[at] = 1; tone(j, vl); } } o.p = p; }
    const playing = () => (strings() ? 1 : here() ? (shut() ? 3 : 2) : 0), came = (e) => { const g = inp.prev(e.timeStamp); return g ? loc({ clientX: g[0], clientY: g[1] }) : loc(e); };
    function hover(e, from) {
      if (leaving || e.pointerType !== 'mouse') return; const kind = playing(), p = loc(e); if (!kind) { hv = null; glow.off(); stage.style.cursor = ''; return; } if (kind === 3) { hv = null; glow.off(); stage.style.cursor = 'grab'; return; }
      if (!hv || hv.kind !== kind) hv = { kind, p: from || p, t: e.timeStamp, i: -1 };
      const list = (e.getCoalescedEvents && e.getCoalescedEvents()) || []; for (const ev of list.length ? list : [e]) { const q = loc(ev), sp = Math.hypot(q[0] - hv.p[0], q[1] - hv.p[1]) / Math.max(1, ev.timeStamp - hv.t); if (kind === 2 && bench()) dot(q); sweep(hv, q, Math.min(.95, .5 + sp * .32), kind); hv.t = ev.timeStamp; }
      const line = kind === 1 ? str : hs, [z, j] = nearest(p, kind === 1 ? [0, 1, 2] : cq.idx, line); if (z > 9) hv.i = -1;
      if (z < (kind === 1 ? 34 : 12)) { const q = line(j), dx = q[2] - q[0], dy = q[3] - q[1], t = clamp(((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy)); glow.at(q[0] + dx * t, q[1] + dy * t); stage.style.cursor = 'pointer'; } else { glow.off(); stage.style.cursor = kind === 2 && harpAt(p) >= 0 ? 'pointer' : 'default'; }
    }
    stage.addEventListener('pointerenter', (e) => hover(e, came(e))); stage.addEventListener('pointerleave', (e) => { if (!dn) hover(e); hv = null; glow.off(); }); stage.addEventListener('dragstart', (e) => e.preventDefault()); stage.addEventListener('mousedown', (e) => { if (!e.button) e.preventDefault(); });
    stage.addEventListener('pointerdown', (e) => {
      if (e.button || leaving || dn) return; if (snd) A.wake(); const p = loc(e); dn = { id: e.pointerId, p, p0: p, t: e.timeStamp, i: -1, hit: false }; try { stage.setPointerCapture(e.pointerId); } catch {}
      if (strings()) { const [q, i] = nearest(p, [0, 1, 2], str); if (q < 60) { dn.i = i; dn.hit = true; if (fresh(100 + i)) pluck(i, .9); } }
      else if (here() && shut()) { dn.hit = dn.cur = cuD = true; stage.style.cursor = 'grabbing'; }
      else if (here()) { if (bench()) { dn.hit = true; dl = null; dot(p); } const k = harpAt(p); if (k >= 0) { played[at] = dn.hit = true; dn.k = k; dn.tap = true; dn.i = nearest(p, cq.idx.filter((x) => cq.hl[x].k === k), hs)[1]; fresh(200 + dn.i); tone(dn.i, .8); } }
    });
    stage.addEventListener('pointermove', (e) => {
      if (!dn) { hover(e, came(e)); return; } if (e.pointerId !== dn.id) return; const list = (e.getCoalescedEvents && e.getCoalescedEvents()) || [], kind = playing();
      for (const ev of list.length ? list : [e]) { const p = loc(ev), sp = Math.hypot(p[0] - dn.p[0], p[1] - dn.p[1]) / Math.max(1, ev.timeStamp - dn.t); if (dn.cur) { cuT = open ? 1 : clamp(Math.abs(p[0] - dn.p0[0]) / (W * .42)); kick(); } else if (kind) { if (kind === 2 && bench()) dot(p); sweep(dn, p, Math.min(.95, .5 + sp * .32), kind); } dn.p = p; dn.t = ev.timeStamp; }
    });
    stage.addEventListener('pointerup', (e) => {
      if (!dn || e.pointerId !== dn.id) return; hv = null; const q = dn, p = loc(e), dx = p[0] - q.p0[0], dy = p[1] - q.p0[1]; dn = null; if (snd) A.wake(); if (q.cur) { cuD = false; stage.style.cursor = ''; if (Math.hypot(dx, dy) < 12 || cuT > .14) unveil(); else { cuT = 0; kick(); } return; }
      if (q.tap && Math.hypot(dx, dy) < 12) { const g = cq.idx.filter((j) => cq.hl[j].k === q.k && j !== q.i); [g[g.length >> 1], g[g.length - 1]].forEach((j, k) => tone(j, .6, .11 * (k + 1))); return; }
      if (q.hit || leaving || (at === 1 && strIx < 3)) return;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 46) step((Math.abs(dx) > Math.abs(dy) ? dx < 0 : dy < 0) ? 1 : -1); else if (Math.hypot(dx, dy) < 12 && stage.classList.contains('in-tap')) step(1);
    });
    stage.addEventListener('pointercancel', () => { if (dn && dn.cur) { cuD = false; cuT = open ? 1 : 0; kick(); } dn = null; });
    function leaves() { for (let i = 0; i < (G.tall ? 2 : 3); i++) { const l = el('span', 'in-leafy'), c = el('img'); c.src = P + 'leaf' + (i % 3) + '.webp'; c.alt = ''; l.append(c); l.style.cssText = `left:${8 + i * 30 + Math.random() * 10}%;--d:${(i * .31 + Math.random() * .3).toFixed(2)}s;--t:${(3 + Math.random() * 1.4).toFixed(2)}s;--x:${(Math.random() * 90 - 60).toFixed(0)}px;--h:${H}px;--s:${(.62 + Math.random() * .5).toFixed(2)}`; l.addEventListener('animationend', (e) => { if (e.target === l) l.remove(); }); stage.append(l); } }

    let wc = null, wt = 0, handed = false;
    function enter() {
      if (leaving || at !== DOOR) return; leaving = true; tok++; main.disabled = bk.disabled = true; if (still.matches) { finish(); return; }
      const c = wc = el('canvas', 'in-wash'), z = 384; c.width = c.height = z; const g = c.getContext('2d'); g.translate(z / 2, z / 2);
      for (const [h, r, a, dx] of [['#F8DFA6', .5, .28, -6], ['#F8F4EA', .42, .36, 4], ['#F8F4EA', .36, .42, -4]]) { const q = g.createRadialGradient(dx, 0, 0, dx, 0, z * r * .96); q.addColorStop(0, h); q.addColorStop(a, h); q.addColorStop(1, h + '00'); g.fillStyle = q; g.fillRect(-z / 2, -z / 2, z, z); }
      const ox = G.door[0] + G.door[2] * .56, oy = G.door[1] + G.door[2] * .62, R = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) * 2 / .28;
      c.style.cssText = `left:${ox - z / 2}px;top:${oy - z / 2}px;opacity:0`; c.R = R / z; stage.append(c);
      note(72, .4); note(76, .34, .16); note(79, .3, .32); note(84, .26, .5);
      target = S[DOOR] + 1.05; kick();
    }
    function wash(dt) { if (!wc) return false; wt += dt; const p = clamp((wt - .12) / 1.15), e = p * p * (1.6 - .6 * p); wc.style.opacity = clamp(p * 5); wc.style.transform = `scale(${(wc.R * (.03 + .97 * e)).toFixed(4)})`; const f = 1 - clamp((wt - .1) / .5); cap.style.opacity = top.style.opacity = f.toFixed(2); if (p >= .74 && !handed) finish(); return p < 1; }
    async function finish() {
      handed = true; scrollTo(0, 0); v.style.pointerEvents = 'none'; v.classList.add('in-out'); const h = X.root;
      if (!still.matches && h.animate) { const cx = h.offsetWidth * .6, cy = h.offsetHeight * .45; for (const n of h.children) { if (!n.offsetWidth) continue; n.style.transformOrigin = `${cx - n.offsetLeft}px ${cy - n.offsetTop}px`; n.animate([{ scale: '.955' }, { scale: '1' }], { duration: 1150, easing: 'cubic-bezier(.1,.72,.2,1)' }).onfinish = () => { n.style.transformOrigin = ''; }; } }
      X.greet(snd); await wait(still.matches ? 200 : 520); close(false, true);
    }

    let rz = 0; const onSize = () => { clearTimeout(rz); rz = setTimeout(() => {
      if (dead || leaving) return; let j = 0; while (j < N - 2 && s > S[j + 1]) j++; const f = (s - S[j]) / (S[j + 1] - S[j]); geo(); fit(); s = goal = S[j] + f * (S[j + 1] - S[j]); target = S[dest]; vel = 0; for (const n in box) box[n].o = box[n].o || .001; render(); st.redraw(); kick(); }, 120); };
    addEventListener('resize', onSize);
    let wl = 0; v.addEventListener('wheel', (e) => { e.preventDefault(); if (Math.abs(e.deltaY) < 8 || leaving) return; const t = performance.now(), quietFor = t - wl; wl = t; if (quietFor > 260 && dest === at && picked && !(at === 1 && strIx < 3) && !(at === DOOR && e.deltaY > 0)) step(e.deltaY > 0 ? 1 : -1); }, { passive: false });
    v.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (leaving || e.ctrlKey || e.metaKey || e.altKey) return;
      if ('123'.includes(e.key)) { const k = +e.key - 1; if (strings()) pluck(k, .9); else if (here() && shut()) unveil(); else if (here() && cq.H[k]) { played[at] = 1; const g = cq.idx.filter((j) => cq.hl[j].k === k); [g[0], g[g.length >> 1], g[g.length - 1]].forEach((j, n) => tone(j, .7, .11 * n)); } return; }
      { const k = e.key.length === 1 ? 'asdfghjklqwertyuio'.indexOf(e.key.toLowerCase()) : -1; if (k >= 0 && !e.repeat) { if (strings()) { if (k < 3) pluck(k, .9); } else if (here() && shut()) unveil(); else if (here()) { played[at] = 1; if (bench()) dot([W * (.22 + .56 * k / 18) + Math.random() * 30, H * (.34 + Math.random() * .34)], true); if (k < cq.byn.length) tone(cq.byn[k], .8); } return; } }
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); if (!main.disabled && !e.repeat) step(/Right|Up/.test(e.key) ? 1 : -1); return; }
      if ((e.key === ' ' && !e.target.closest('button,a')) || /^(Page|Home|End)/.test(e.key)) { e.preventDefault(); return; }
      if (e.key === 'Tab') { const f = [...v.querySelectorAll('button:not(:disabled),a[href]')].filter((x) => !x.classList.contains('off')), i = f.indexOf(d.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); } }
    });
    let away = false; see.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; away = true; try { sessionStorage.setItem(BACK, JSON.stringify({ i: at, snd })); } catch {} });
    let viaPop = false; const pop = () => { viaPop = true; close(true); };
    try { if (!(history.state && history.state.hh === 'garden')) history.pushState({ hh: 'garden' }, ''); addEventListener('popstate', pop); } catch {}
    function close(skipped, done) {
      if (dead) return; dead = true; cur = null; store.set(KEY, done ? 'done' : 'skip'); go0.querySelector('span').textContent = '再走一次花園'; try { sessionStorage.removeItem(BACK); } catch {}
      timers.forEach(clearTimeout); cancelAnimationFrame(raf); removeEventListener('resize', onSize); removeEventListener('popstate', pop); unIn(); st.stop(); A.light = false; v.remove();
      setTimeout(() => v.querySelectorAll('canvas').forEach((c) => { c.width = c.height = 0; }), 400);
      if (!viaPop) { try { if (history.state && history.state.hh === 'garden') history.back(); } catch {} }
      if (skipped) { A.quiet(); stopDl.forEach((c) => c.abort()); } if (back && back.focus && back.isConnected) back.focus({ preventScroll: true });
    }
    cur = { close, get away() { return away; }, stay() { away = false; kick(); }, state: () => ({ at, dest, s, vel, strIx, lowQ, S, strings: strings(), id: STOPS[at - 2] && STOPS[at - 2].id, ready: here(), open, dots, str: [0, 1, 2].map(str), hs: cq.idx.map(hs) }) }; start();
  }
  addEventListener('pageshow', (e) => { if (e.persisted && cur) { if (cur.away) { try { sessionStorage.removeItem(BACK); } catch {} cur.stay(); } else cur.close(true); } });
  window.HHGarden = { open, state: () => cur && cur.state() };
  let ret = null; try { ret = JSON.parse(sessionStorage.getItem(BACK)); sessionStorage.removeItem(BACK); } catch {}
  if (ret && ret.i > 1 && ret.i < STOPS.length + 2 && history.state && history.state.hh === 'garden') open(ret);
  else if (/[?&]intro=1(&|$)/.test(location.search) && !location.hash) { const f = () => setTimeout(open, 60); if (d.readyState === 'complete') f(); else addEventListener('load', f, { once: true }); }
})();
