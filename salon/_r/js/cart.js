/* Hope Harp 共用購物車（任何頁面放進 scripts 就有：右側滑出的購物車抽屜＋「已加入購物車」提示＋「常一起買」）
 *   2026-11-30 v4：只換了樣式字串與畫出來的 HTML／文字（T，/en/ 顯示英文）；儲存、運費、結帳交接、即時同步的邏輯一行沒動。
 *
 * ── 對外介面 ─────────────────────────────────────────────
 *   HHCart.add(sku, qty = 1, opts)  加入；opts.color＝顏色名稱（例「天空藍」）、opts.img＝那個顏色的縮圖（選填）。
 *                                    同一個型號、不同顏色＝不同的兩行。
 *                                    回傳 Promise<boolean>。opts.quiet＝true 時不跳提示。
 *   HHCart.remove(sku, color?)      移除；不給 color ⇒ 這個 sku 的每一行都移除
 *   HHCart.set(sku, qty, color?)    設定數量（≤ 0 等於移除；上限 99，與後端相同）
 *   HHCart.items() / count()        目前的清單（複製一份）／總件數
 *   HHCart.open() / close()         開關抽屜
 *   HHCart.suggest(skus?, n = 3)    「常一起買」：依車裡（或給定）商品算出的建議 sku，已在車裡的不會出現
 *   HHCart.justPaid                 這次載入是從付款完成頁（?paid=1）回來的
 *   HHCart.checkoutForm()           產生（但不送出）結帳用的表單；測試用
 *   每次變動後發出 window 事件 'hh-cart'（site.js 用它更新頁首與底部列的數字）。
 *   HTML 也可以直接寫 <button data-hh-add="27" data-qty="1" data-color="天空藍">，不用自己寫 JS。
 *   任何 href 是 "/hopeharp-preview/salon/shop/#cart" 的連結（頁首與底部列的購物車）⇒ 直接打開抽屜，不換頁。
 *
 * ── 儲存格式：沿用正式站 /hopeharp-preview/salon/shop/（localStorage 'hh_cart_v1'） ──
 *   [{ sku, name, price, qty, book, home, digital, img?, color? }]
 *   · sku/name/price/qty/book/home/digital 是正式站（ops/build-static-pages.mjs）原本就寫的欄位，一個都不改名，
 *     所以搬上線時客人車裡的東西不會不見；兩版可以同時讀寫同一份。
 *   · img、color 是新增的選用欄位。舊版的程式不讀它們：同 sku 兩種顏色在舊版會顯示成兩行同名的項目，
 *     金額、移除、結帳都照常（已用舊版原始碼實測）。
 *   · book＝課本（算 7-11 運費門檻）、home＝走宅配（shipping.class === 'included'；車裡有它整張免運）、digital＝電子書。
 *
 * ── 商品資料從哪裡來（名稱、價格、照片、運費類別、常一起買）──
 *   cart.js 自己不打任何外部網址。資料來源依序：
 *   1. window.HH_SHOP（/shop/ 頁把它直接寫在 <head> 裡）
 *   2. 沒有的話載入同網站的 /hopeharp-preview/salon/_r/js/hh-catalog.js（由 src/pages/shop.mjs 在建置時產生，內容與 /hopeharp-preview/salon/shop/ 相同）
 *   HH_SHOP = { api, order, rules: { bookFee, bookFreeOver },
 *               catalog: { [sku]: { n 名稱, cn 型號短名, p 價格, lp 原價, i 縮圖, k kind, b 課本, h 宅配, sl 運送標籤, ok, st 庫存, x 常一起買[] } } }
 *   「常一起買」的規則在 shop.mjs 建置時從真實商品算好（x），這裡只合併、去掉已在車裡的、取前 3 個。
 *   價格只是顯示用：結帳只送 {sku, qty}，**後端一律以資料庫價格重算**（shop-api/src/server.mjs resolveLines）。
 *
 * ── 結帳交接（與正式站相同，改了就接不上後台）──
 *   <form method="post" action="{api}/checkout">，同一個分頁送出（application/x-www-form-urlencoded）：
 *   · items＝JSON.stringify([{ sku, qty }, ...])——同 sku 不同顏色的幾行會**合併成一筆**（數量相加），
 *     後端的庫存檢查才會看到總數；車裡沒有顏色時，送出的內容與正式站一字不差。
 *   · note（選填，只有車裡有顏色時才放）＝「顏色：Hope Harp 27 天空藍；Hope Harp 17S 薄荷綠 ×2」，最多 300 字。
 *     後端 /checkout 會把它預先填進結帳頁的「備註」（shop-api/src/server.mjs notePrefill）。
 *   為什麼是表單 POST：購物車在 taiwanharp.org 的 localStorage，結帳頁在另一個網域，讀不到，只能隨導航帶過去。
 *   付款完成頁的「回到官網」會帶 /hopeharp-preview/salon/shop/?paid=1 回來 ⇒ 清空購物車、把 ?paid=1 從網址拿掉（與正式站相同）。
 *   api 是空字串時（後台還沒接上）不放結帳鈕，改成「用 LINE 告訴老師這張清單」（與正式站相同）。
 */
(() => {
  const KEY = (window.HH_STORAGE_PREFIX || '') + 'hh_cart_v1'; // 預覽版加前綴，不跟同網域其他預覽的購物車混在一起；正式站沒有前綴
  const LINE = 'https://line.me/ti/p/~pianoaaa';
  const d = document;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── 儲存 ──
  const read = () => { try { const c = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(c) ? c.filter((x) => x && x.sku) : []; } catch { return []; } };
  const write = (c) => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {} dispatchEvent(new Event('hh-cart')); paint(); };
  const ntd = (n) => 'NT$' + Number(n || 0).toLocaleString('en-US');
  const clampQty = (q) => Math.max(0, Math.min(99, Math.floor(Number(q) || 0)));
  // 顏色名稱：去掉控制字元與分號（分號是 note 裡的分隔），最多 40 字
  const cleanColor = (c) => [...String(c ?? '')].map((ch) => (ch.charCodeAt(0) < 32 || ch === ';' || ch === '；' ? ' ' : ch)).join('').trim().slice(0, 40);
  const lineKey = (x) => x.sku + '|' + (x.color || '');
  const sameLine = (x, sku, color) => x.sku === sku && (x.color || '') === (color || '');

  // ── 付款完成回來（與正式站相同）──
  let justPaid = false;
  if (/[?&]paid=1(&|$)/.test(location.search)) {
    justPaid = true;
    try { localStorage.setItem(KEY, '[]'); } catch {}
    try { history.replaceState(null, '', location.pathname + location.hash); } catch {}
  }

  // ── 商品資料 ──
  let shop = window.HH_SHOP || null;
  let loading = null;
  const loadShop = () => {
    if (shop) return Promise.resolve(shop);
    if (loading) return loading;
    loading = new Promise((res) => {
      const s = d.createElement('script');
      s.src = '/hopeharp-preview/salon/_r/js/hh-catalog.js';
      s.onload = () => { shop = window.HH_SHOP || null; res(shop); paint(); };
      s.onerror = () => res(null);
      d.head.appendChild(s);
    });
    return loading;
  };
  const cat = (sku) => (shop && shop.catalog && shop.catalog[sku]) || null;

  // ── 即時資料（2026-09-25）：老師在後台改的價格、原價、名稱、上下架、庫存、照片，不必等我們重建網站 ──
  // 建置時的目錄仍是底稿（沒網路、後台掛掉時照樣能看、能加入購物車）；這裡只「蓋過」底稿，失敗就安靜地維持底稿。
  // 🔒 後台回來的東西一律當外部資料：數字要是有限正數、文字截長度且只經 textContent／esc 放進畫面、
  //    圖片只收 https 而且網域在白名單（官網自己的 /img 與後台 /uploads），回應怪怪的（商品太少、格式不對）整份不用。
  //    結帳本來就由後端用資料庫價格重算，這一層只影響「畫面上看到的數字」。
  let live = null;
  const okNum = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 && n < 10000000 ? n : null; };
  const okText = (v, max) => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null);
  const imgHosts = () => {
    const h = new Set([location.host, 'taiwanharp.org', 'www.taiwanharp.org']);
    try { h.add(new URL(shop.api).host); } catch {}
    return h;
  };
  // 後台上傳的照片回來是 /uploads/xxx（相對於後台那一台，不是官網）
  const okImg = (u) => { try { const x = new URL(String(u), String(u).startsWith('/uploads/') ? shop.api : location.href); return x.protocol === 'https:' && imgHosts().has(x.host) ? x.href : null; } catch { return null; } };
  const loadLive = () => {
    if (live) return live;
    live = loadShop().then(async (s) => {
      const api = s && s.api ? String(s.api).replace(/\/$/, '') : '';
      if (!api || !s.catalog || typeof fetch !== 'function') return null;
      const ctl = typeof AbortController === 'function' ? new AbortController() : null;
      const t = setTimeout(() => ctl && ctl.abort(), 6000);
      let j = null;
      try { const r = await fetch(api + '/api/products', { credentials: 'omit', cache: 'no-store', ...(ctl ? { signal: ctl.signal } : {}) }); if (r.ok) j = await r.json(); } catch {}
      clearTimeout(t);
      // 保險絲：少於底稿一半 ⇒ 可能是後台壞掉或被清空，不要因此把整個商店變成「已下架」
      if (!j || !Array.isArray(j.products) || j.products.length < Object.keys(s.catalog).length / 2) return null;
      const got = new Map();
      for (const p of j.products) if (p && typeof p.sku === 'string') got.set(p.sku, p);
      for (const [sku, c] of Object.entries(s.catalog)) {
        const p = got.get(sku);
        if (!p) { c.ok = false; c.gone = 1; continue; } // 後台下架
        const price = okNum(p.price); if (price) c.p = price;
        const lp = okNum(p.listPrice); if (lp && price && lp > price) c.lp = lp; else delete c.lp;
        const n = okText(p.name, 160); if (n) c.n = n;
        if (p.stock == null) delete c.st; else if (Number.isInteger(p.stock) && p.stock >= 0) c.st = p.stock;
        if (p.shipping && p.shipping.ok === false) c.ok = false;
        const img = Array.isArray(p.images) && p.images.length ? okImg(p.images[0]) : null;
        if (img && !/\/img\/harps\//.test(c.i || '')) c.i = img; // 豎琴縮圖是分顏色裁過的，保留底稿
        c.live = { summary: okText(p.summary, 600), images: (Array.isArray(p.images) ? p.images.map(okImg).filter(Boolean) : []).slice(0, 30), img };
      }
      if (j.rules && typeof j.rules === 'object') {
        const R = s.rules || (s.rules = {});
        const f = okNum(j.rules.bookFee); if (f || j.rules.bookFee === 0) R.bookFee = f || 0;
        if (j.rules.bookFreeOver === null) R.bookFreeOver = null; else { const o = okNum(j.rules.bookFreeOver); if (o) R.bookFreeOver = o; }
      }
      refresh(); paint();
      dispatchEvent(new CustomEvent('hh-live', { detail: { skus: [...got.keys()] } }));
      return s;
    });
    return live;
  };
  const itemFrom = (sku, c) => ({ sku, name: c.n, price: c.p, qty: 0, book: !!c.b, home: !!c.h, digital: c.k === 'digital', ...(c.i ? { img: c.i } : {}) });
  const maxOf = (sku) => { const p = cat(sku); return p && p.st != null ? Math.min(99, p.st) : 99; };

  // 車裡的名稱、價格跟著目前的商品資料走（後端本來就用資料庫價格；這裡只是讓畫面不要顯示過期的數字）
  const refresh = () => {
    if (!shop) return;
    const c = read(); let changed = false;
    c.forEach((it) => {
      const p = cat(it.sku); if (!p) return;
      const fresh = itemFrom(it.sku, p);
      // 有顏色的那一行保留那個顏色的照片
      for (const k of ['name', 'price', 'book', 'home', 'digital', ...(it.color ? [] : ['img'])]) {
        if (fresh[k] !== undefined && it[k] !== fresh[k]) { it[k] = fresh[k]; changed = true; }
      }
    });
    if (changed) { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {} }
  };

  // ── 對外動作 ──
  async function add(sku, qty = 1, opts = {}) {
    sku = String(sku || ''); qty = clampQty(qty) || 1;
    if (!sku) return false;
    const color = cleanColor(opts && opts.color);
    await loadShop();
    const p = cat(sku);
    const c = read();
    const found = c.find((x) => sameLine(x, sku, color));
    if (!found && !p) { console.warn('[HHCart] 找不到商品：' + sku); return false; }
    if (p && p.ok === false) { if (window.HHStat) HHStat('line'); location.href = LINE; return false; }
    const max = maxOf(sku);
    if (found) found.qty = Math.min(max, clampQty(found.qty) + qty);
    else c.push({ ...itemFrom(sku, p), qty: Math.min(max, qty), ...(color ? { color } : {}), ...(color && opts.img ? { img: String(opts.img) } : {}) });
    write(c);
    if (window.HHStat) HHStat('cart'); // 詢問統計（site.js）
    if (!(opts && opts.quiet)) toast((found ? found.name : p.n) + (color ? '・' + color : ''), sku);
    return true;
  }
  function set(sku, qty, color) {
    const c = read();
    const it = color === undefined ? c.find((x) => x.sku === sku) : c.find((x) => sameLine(x, sku, color));
    if (!it) return;
    const q = Math.min(maxOf(sku), clampQty(qty));
    write(q ? c.map((x) => (x === it ? { ...x, qty: q } : x)) : c.filter((x) => x !== it));
  }
  const remove = (sku, color) => write(read().filter((x) => !(color === undefined ? x.sku === sku : sameLine(x, sku, color))));
  const items = () => read().map((x) => ({ ...x }));
  const count = () => read().reduce((a, x) => a + (clampQty(x.qty)), 0);

  // 常一起買：依序合併每一項商品的建議（x），去掉已在車裡的、不能直接買的
  function suggest(skus, n = 3) {
    const inCart = new Set(read().map((x) => x.sku));
    const from = skus || [...inCart];
    const out = [];
    for (const s of from) for (const x of ((cat(s) || {}).x || [])) {
      const p = cat(x);
      if (p && p.ok !== false && p.st !== 0 && !inCart.has(x) && !from.includes(x) && !out.includes(x)) out.push(x);
    }
    return out.slice(0, n);
  }

  // 運費試算：與正式站相同的規則（課本未滿門檻、而且車裡沒有走宅配的東西 ⇒ 加一次 7-11 運費）。實際金額以結帳頁為準。
  function totals(c = read()) {
    const R = (shop && shop.rules) || {};
    let sub = 0, bookSum = 0, anyHome = false;
    c.forEach((it) => { const t = it.price * it.qty; sub += t; if (it.book) bookSum += t; if (it.home) anyHome = true; });
    const needFee = R.bookFee > 0 && bookSum > 0 && !anyHome && (R.bookFreeOver == null || bookSum < R.bookFreeOver);
    const allDigital = c.length > 0 && c.every((it) => it.digital);
    return { sub, bookSum, anyHome, needFee, fee: needFee ? R.bookFee : 0, allDigital, R };
  }

  // ── 結帳交接 ──
  function colorNote(c = read()) {
    const parts = c.filter((x) => x.color).map((x) => `${(cat(x.sku) || {}).cn || x.name} ${x.color}${x.qty > 1 ? ' ×' + x.qty : ''}`);
    if (!parts.length) return '';
    const s = '顏色：' + parts.join('；');
    return s.length > 300 ? s.slice(0, 299) + '…' : s;
  }
  function checkoutForm() {
    const api = shop && shop.api ? String(shop.api).replace(/\/$/, '') : '';
    if (!api) return null;
    const c = read();
    const merged = [];
    c.forEach((x) => { const m = merged.find((y) => y.sku === x.sku); if (m) m.qty = Math.min(99, m.qty + x.qty); else merged.push({ sku: x.sku, qty: x.qty }); });
    const fm = d.createElement('form');
    fm.method = 'post'; fm.action = api + '/checkout';
    fm.hidden = true;
    const field = (name, value) => { const i = d.createElement('input'); i.type = 'hidden'; i.name = name; i.value = value; fm.appendChild(i); };
    field('items', JSON.stringify(merged));
    const note = colorNote(c);
    if (note) field('note', note);
    return fm;
  }

  // ── 畫面文字（v4 重寫；/en/ 用英文——商品名稱是資料，維持中文）──
  const EN_UI = d.documentElement.lang === 'en';
  const T = EN_UI ? {
    title: 'Your cart', n: (n) => `${n} item${n > 1 ? 's' : ''}`, close: 'Close', closeAria: 'Close the cart',
    emptyH: 'Nothing in your cart yet', emptyP: 'Harps, books, e-books, strings and accessories can all be ordered in the shop. The shop and checkout are in Chinese — message us on LINE if you need help.',
    toShop: 'Go to the shop', toHarps: 'See the harps', order: 'Order lookup / download e-books again',
    progHome: 'Your cart has a home-delivery item, so <b>the whole order ships together, free</b>.',
    progNeed: (left, over, fee) => `Add <b>${left}</b> more in books for free shipping<small class="hhc-prog-s">Books ship free over ${over}; below that, the 7-11 pick-up fee is ${fee}</small>`,
    progFree: (over) => `Books are over ${over}: <b>free shipping</b>.`,
    ebook: 'E-book · download right after payment', home: 'Home delivery · free', gone: 'This item is no longer on sale. Please remove it before checkout.',
    qty: 'quantity', dec: 'One fewer', inc: 'One more', rm: 'Remove', colour: 'Colour: ',
    crossH: 'Often bought together', addX: '＋ Add', addAria: 'Add ',
    sub: 'Subtotal', ship: 'Shipping', total: 'Total', noShip: 'No shipping needed', free: 'Free',
    lineList: 'Send this list to the teacher on LINE', soon: 'Card payment is coming soon. For now, please order by LINE or phone.',
    checkout: 'Go to checkout', going: 'Opening checkout…',
    fine: 'Checkout is in Chinese. Next you fill in the delivery details, then pay on the PAYUNi page — we never see your card number. The checkout page shows the final amount.', lineOrder: 'Prefer not to pay by card? Order on LINE',
    toastH: 'Added to your cart', toastBtn: 'View cart',
  } : {
    title: '購物車', n: (n) => `共 ${n} 件`, close: '關閉', closeAria: '關閉購物車',
    emptyH: '購物車裡還沒有東西', emptyP: '小豎琴、課本、教案電子書、琴弦和配件，都可以在商店直接訂。',
    toShop: '去商店看看', toHarps: '看豎琴型號', order: '查詢訂單／重新下載電子書',
    progHome: '車裡有宅配的商品，<b>整張訂單一起寄、免運</b>。',
    progNeed: (left, over, fee) => `課本再買 <b>${left}</b> 就免運<small class="hhc-prog-s">課本滿 ${over} 免運；未滿收 7-11 運費 ${fee}</small>`,
    progFree: (over) => `課本已滿 ${over}，<b>免運</b>。`,
    ebook: '電子書・付款後立即下載', home: '宅配到府・免運', gone: '這項商品目前沒有販售，請移除後再結帳。',
    qty: '數量', dec: '減少一件', inc: '增加一件', rm: '移除', colour: '顏色：',
    crossH: '常一起買', addX: '＋ 加入', addAria: '加入 ',
    sub: '小計', ship: '運費', total: '合計', noShip: '不需配送', free: '免運',
    lineList: '用 LINE 告訴老師這張清單', soon: '線上刷卡即將開放，目前請用 LINE 或電話訂購。',
    checkout: '前往結帳', going: '前往結帳頁…',
    fine: '下一步填收件資料，再到統一金流（PAYUNi）付款，我們不經手卡號；金額以結帳頁為準。', lineOrder: '不習慣刷卡？用 LINE 訂購',
    toastH: '已加入購物車', toastBtn: '看購物車',
  };

  // ── 樣式（hhc- 開頭；只用 v4.css 的變數）。v4：暖白底、墨黑粗線、方角；數量鈕 52px、合計最大、一顆 60px 的結帳鈕；320px 也排得下 ──
  const STYLE = `
.hhc-back{position:fixed;inset:0;z-index:80;background:rgba(36,33,29,.55);opacity:0;transition:opacity .2s ease}
.hhc-back.on{opacity:1}
.hhc-panel{position:fixed;z-index:81;top:0;right:0;bottom:0;width:min(100%,500px);display:flex;flex-direction:column;background:var(--bg);color:var(--ink);border-left:1px solid var(--ink);transform:translateX(104%);transition:transform .24s ease;outline:none}
.hhc-panel.on{transform:none}
.hhc-panel[hidden],.hhc-back[hidden],.hhc-ft[hidden]{display:none}
.hhc-hd{display:flex;align-items:center;gap:12px;padding:10px 12px 10px 20px;border-bottom:1px solid var(--ink);box-shadow:0 4px 0 -3px var(--bronze)}
.hhc-hd h2{margin:0;font-size:1.625rem;line-height:1.3}
.hhc-hd .hhc-n{font:500 var(--fs-sm)/1.3 var(--sans);color:var(--t2)}
.hhc-x{margin-left:auto;min-height:52px;min-width:52px;padding:0 16px;border:1px solid var(--ink);border-radius:var(--r);background:none;color:var(--ink);font:700 var(--fs-sm)/1 var(--sans);letter-spacing:.06em}
.hhc-x:hover{background:var(--ink);color:#fff}
.hhc-body{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px 20px 24px}
.hhc-prog{margin:0 0 4px;padding:12px 14px;background:var(--soft);border-left:3px solid var(--red);font-size:var(--fs-sm);line-height:1.65}
.hhc-prog b{font-size:var(--fs-md)}
.hhc-prog-s{display:block;font-size:var(--fs-xs);color:var(--t2)}
.hhc-bar{height:6px;margin-top:8px;background:var(--soft-2);overflow:hidden}
.hhc-bar i{display:block;height:100%;background:var(--red)}
.hhc-list{list-style:none;margin:0;padding:0}
.hhc-it{display:grid;grid-template-columns:72px 1fr;gap:12px 14px;padding:18px 0;border-bottom:1px solid var(--hair)}
.hhc-th{width:72px;height:96px;background:var(--soft);overflow:hidden}
.hhc-th img{width:100%;height:100%;object-fit:contain}
.hhc-nm{margin:0;font:700 var(--fs-md)/1.5 var(--serif);letter-spacing:.03em;overflow-wrap:anywhere}
.hhc-nm a{text-decoration:none}
.hhc-nm a:hover{text-decoration:underline;text-decoration-color:var(--red);text-underline-offset:.25em}
.hhc-sh{margin:4px 0 0;font-size:var(--fs-sm);color:var(--t2);line-height:1.55}
.hhc-sh b{font-size:var(--fs-md);color:var(--ink)}
.hhc-warn{color:var(--red);font-weight:700}
.hhc-col{display:inline-flex;align-items:center;margin-top:6px;padding:2px 10px;border-radius:var(--r-s);background:var(--soft-2);font-size:var(--fs-xs);font-weight:700}
.hhc-row{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px}
.hhc-step{display:inline-flex;align-items:stretch;border:1px solid var(--ink);border-radius:var(--r);background:var(--white);overflow:hidden}
.hhc-step button{width:52px;height:52px;border:0;background:none;font:700 1.7rem/1 var(--sans);display:grid;place-items:center;color:var(--ink)}
.hhc-step button:hover:not(:disabled){background:var(--soft)}
.hhc-step button:disabled{color:var(--hair-2);cursor:default}
.hhc-step output{min-width:2.5em;display:grid;place-items:center;font:700 var(--fs-lg)/1 var(--sans);font-variant-numeric:tabular-nums;border-inline:1px solid var(--hair-2)}
.hhc-rm{border:0;background:none;padding:0 8px;min-height:52px;min-width:48px;font-size:var(--fs-sm);color:var(--t2);text-decoration:underline;text-underline-offset:.3em}
.hhc-rm:hover{color:var(--red)}
.hhc-lt{margin-left:auto;font:600 1.625rem/1.2 var(--num);font-variant-numeric:lining-nums;white-space:nowrap}
.hhc-x-sec{margin-top:28px}
.hhc-x-sec h3{font-size:var(--fs-lg);margin:0;padding-bottom:8px;border-bottom:1px solid var(--ink)}
.hhc-xl{list-style:none;margin:0;padding:0}
.hhc-xi{display:grid;grid-template-columns:54px 1fr auto;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--hair)}
.hhc-xi .hhc-th{width:54px;height:72px}
.hhc-xi .hhc-nm{font:500 var(--fs-sm)/1.5 var(--sans);letter-spacing:.02em}
.hhc-xi .hhc-sh{color:var(--ink);font-weight:700;font-size:var(--fs-md)}
.hhc-xadd{min-height:48px;min-width:48px;padding:0 14px;border-radius:var(--r);border:1px solid var(--ink);background:none;color:var(--ink);font-weight:700;font-size:var(--fs-sm);white-space:nowrap}
.hhc-xadd:hover:not(:disabled){background:var(--ink);color:#fff}
.hhc-order{display:inline-flex;align-items:center;min-height:48px;font-weight:700;font-size:var(--fs-sm);text-decoration:underline;text-decoration-thickness:2px;text-decoration-color:var(--red);text-underline-offset:.35em}
.hhc-orderp{margin:16px 0 0}
.hhc-empty{padding:12px 0;color:var(--t2)}
.hhc-empty-art{display:block;width:148px;height:auto;margin:0 0 10px -6px;pointer-events:none}
.hhc-empty h3{font-size:var(--fs-xl);color:var(--ink);margin-bottom:.4em}
.hhc-empty p{font-size:var(--fs-md)}
.hhc-empty-b{display:grid;gap:12px;margin:20px 0 12px}
.hhc-ft{padding:12px 20px calc(14px + env(safe-area-inset-bottom));border-top:1px solid var(--ink);box-shadow:inset 0 4px 0 -3px var(--bronze);background:var(--bg)}
.hhc-sub{display:flex;justify-content:space-between;gap:12px;margin:0;font-size:var(--fs-md);line-height:1.7;color:var(--t2);font-variant-numeric:lining-nums tabular-nums}
.hhc-sub b{color:var(--ink);font-weight:700}
.hhc-total{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin:6px 0 12px;padding-top:8px;border-top:1px solid var(--hair-2);font:700 var(--fs-lg)/1.3 var(--serif)}
.hhc-total b{font:600 2.25rem/1.1 var(--num);font-variant-numeric:lining-nums}
.hhc-go{min-height:60px;width:100%;font-size:var(--fs-lg)}
.hhc-go:disabled{background:var(--hair-2);border-color:var(--hair-2);color:var(--ink);cursor:default}
.hhc-fine{margin:10px 0 0;font-size:var(--fs-xs);line-height:1.65;color:var(--t2)}
.hhc-fine a{font-weight:700;text-decoration-color:var(--red);text-decoration-thickness:2px;text-underline-offset:.3em}
.hhc-toast{position:fixed;z-index:79;left:50%;bottom:calc(var(--dock) + env(safe-area-inset-bottom) + 12px);transform:translate(-50%,12px);opacity:0;visibility:hidden;pointer-events:none;width:min(calc(100% - 24px),480px);display:flex;align-items:center;gap:10px;padding:10px 10px 10px 14px;border-radius:var(--r);background:var(--white);color:var(--ink);border:1px solid var(--ink);box-shadow:0 0 0 3px var(--white),0 0 0 4px var(--bronze);transition:transform .2s ease,opacity .2s ease,visibility 0s linear .2s}
.hhc-toast.on{transform:translate(-50%,0);opacity:1;visibility:visible;pointer-events:auto;transition-delay:0s}
.hhc-toast .hhc-ok{flex:none;display:grid;place-items:center;width:28px;height:28px;color:var(--line)}
.hhc-toast p{margin:0;flex:1;min-width:0;line-height:1.45}
.hhc-toast p b{display:block;font-size:var(--fs-md)}
.hhc-toast p span{display:block;color:var(--t2);font-size:var(--fs-xs);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hhc-toast .btn{flex:none;min-height:48px;padding:0 14px;font-size:var(--fs-sm);white-space:nowrap}
body.hhc-lock{overflow:hidden}
@media (max-width:359px){.hhc-hd{padding-left:16px}.hhc-body,.hhc-ft{padding-inline:16px}.hhc-it{grid-template-columns:60px 1fr;gap:12px}.hhc-th{width:60px;height:80px}.hhc-step output{min-width:2.2em}.hhc-total b{font-size:1.875rem}}
@media (max-height:680px){.hhc-panel{overflow-y:auto;overscroll-behavior:contain}.hhc-body{flex:none;overflow:visible}.hhc-ft{margin-top:auto}}
@media (min-width:1100px){.hhc-toast{left:auto;right:24px;bottom:24px;transform:translate(0,12px)}.hhc-toast.on{transform:none}}
`;

  const IC = {
    close: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>',
    line: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.2.9c0 .3-.2 1 .9.5s6-3.5 8.2-6.1C21.4 14 22 12.6 22 11c0-4.4-4.5-8-10-8z"/></svg>',
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

  // ── 抽屜 ──
  let back, panel, bodyEl, footEl, countEl, toastEl, toastTimer, lastFocus;
  function mount() {
    if (panel) return;
    const st = d.createElement('style'); st.id = 'hhc-style'; st.textContent = STYLE; d.head.appendChild(st);
    back = d.createElement('div'); back.className = 'hhc-back'; back.hidden = true;
    panel = d.createElement('aside');
    panel.className = 'hhc-panel'; panel.hidden = true; panel.tabIndex = -1;
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-labelledby', 'hhc-title');
    panel.innerHTML = `<div class="hhc-hd"><h2 id="hhc-title">${T.title}</h2><span class="hhc-n" data-hhc-n></span>
      <button class="hhc-x" type="button" data-hhc-close aria-label="${T.closeAria}">${T.close}</button></div>
      <div class="hhc-body" data-hhc-body></div><div class="hhc-ft" data-hhc-ft></div>`;
    bodyEl = panel.querySelector('[data-hhc-body]'); footEl = panel.querySelector('[data-hhc-ft]'); countEl = panel.querySelector('[data-hhc-n]');
    toastEl = d.createElement('div'); toastEl.className = 'hhc-toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
    d.body.append(back, panel, toastEl);
    back.addEventListener('click', close);
    panel.addEventListener('click', onPanelClick);
    panel.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); }
      if (e.key === 'Tab') { // 焦點留在抽屜裡
        const f = [...panel.querySelectorAll('a[href],button:not(:disabled),input,[tabindex="0"]')].filter((x) => x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && d.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && d.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  const orderUrl = () => (shop && shop.order) || '';
  const orderLink = () => (orderUrl() ? `<a class="hhc-order" href="${esc(orderUrl())}" rel="nofollow">${T.order}</a>` : '');
  // 常一起買（只列真實商品與真實價格；已在車裡的不列）
  function crossHtml() {
    const xs = suggest();
    if (!xs.length) return '';
    return `<section class="hhc-x-sec" aria-labelledby="hhc-x-h"><h3 id="hhc-x-h">${T.crossH}</h3><ul class="hhc-xl">${xs.map((x) => {
      const p = cat(x);
      return `<li class="hhc-xi"><div class="hhc-th">${p.i ? `<img src="${esc(p.i)}" width="54" height="72" alt="" loading="lazy">` : ''}</div>
        <div><p class="hhc-nm"><a href="/hopeharp-preview/salon/shop/#p-${esc(x)}" data-hhc-go>${esc(p.n)}</a></p><p class="hhc-sh">${ntd(p.p)}</p></div>
        <button type="button" class="hhc-xadd" data-hhc-xadd="${esc(x)}" aria-label="${T.addAria}${esc(p.n)}">${T.addX}</button></li>`;
    }).join('')}</ul></section>`;
  }

  function paint() {
    if (!panel) return;
    const c = read(), n = c.reduce((a, x) => a + x.qty, 0);
    countEl.textContent = n ? T.n(n) : '';
    if (!c.length) {
      bodyEl.innerHTML = `<div class="hhc-empty"><img class="hhc-empty-art" src="/hopeharp-preview/salon/_r/static/art/scene-lost.webp" width="440" height="457" alt="" aria-hidden="true" loading="lazy"><h3>${T.emptyH}</h3>
        <p>${T.emptyP}</p>
        <div class="hhc-empty-b"><a class="btn" href="/hopeharp-preview/salon/shop/" data-hhc-shop>${T.toShop}</a><a class="btn btn-o" href="/hopeharp-preview/salon/harps/">${T.toHarps}</a></div>
        ${orderLink()}</div>`;
      footEl.hidden = true;
      return;
    }
    footEl.hidden = false;
    const t = totals(c);
    const gone = shop ? c.filter((it) => !cat(it.sku)) : [];
    let prog = '';
    if (t.bookSum > 0 && t.R.bookFee > 0 && t.R.bookFreeOver != null && !t.allDigital) {
      if (t.anyHome) prog = `<p class="hhc-prog">${T.progHome}</p>`;
      else if (t.needFee) {
        const pct = Math.min(100, Math.round((t.bookSum / t.R.bookFreeOver) * 100));
        prog = `<div class="hhc-prog">${T.progNeed(ntd(t.R.bookFreeOver - t.bookSum), ntd(t.R.bookFreeOver), ntd(t.R.bookFee))}
          <div class="hhc-bar" aria-hidden="true"><i style="width:${pct}%"></i></div></div>`;
      } else prog = `<p class="hhc-prog">${T.progFree(ntd(t.R.bookFreeOver))}</p>`;
    }
    bodyEl.innerHTML = prog + '<ul class="hhc-list">' + c.map((it) => {
      const p = cat(it.sku);
      const img = (it.color && it.img) || (p && p.i) || it.img;
      const max = p && p.st != null ? Math.min(99, p.st) : 99;
      const ship = it.digital ? T.ebook : (p && p.sl) || (it.home ? T.home : '');
      return `<li class="hhc-it" data-key="${esc(lineKey(it))}">
        <div class="hhc-th">${img ? `<img src="${esc(img)}" width="72" height="96" alt="" loading="lazy">` : ''}</div>
        <div><p class="hhc-nm"><a href="/hopeharp-preview/salon/shop/#p-${esc(it.sku)}" data-hhc-go>${esc(it.name)}</a></p>
          ${it.color ? `<span class="hhc-col">${T.colour}${esc(it.color)}</span>` : ''}
          <p class="hhc-sh"><b>${ntd(it.price)}</b>${ship ? '・' + esc(ship) : ''}</p>
          ${shop && !p ? `<p class="hhc-sh hhc-warn">${T.gone}</p>` : ''}</div>
        <div class="hhc-row">
          <div class="hhc-step" role="group" aria-label="${esc(it.name + (it.color ? ' ' + it.color : ''))} ${T.qty}">
            <button type="button" data-hhc-dec aria-label="${T.dec}"${it.qty <= 1 ? ' disabled' : ''}>−</button>
            <output aria-live="polite">${it.qty}</output>
            <button type="button" data-hhc-inc aria-label="${T.inc}"${it.qty >= max ? ' disabled' : ''}>＋</button>
          </div>
          <button type="button" class="hhc-rm" data-hhc-rm>${T.rm}</button>
          <span class="hhc-lt">${ntd(it.price * it.qty)}</span>
        </div></li>`;
    }).join('') + '</ul>' + crossHtml() + (orderUrl() ? `<p class="hhc-orderp">${orderLink()}</p>` : '');
    const shipText = t.allDigital ? T.noShip : t.needFee ? ntd(t.fee) : T.free;
    const api = shop && shop.api;
    footEl.innerHTML = `<p class="hhc-sub"><span>${T.sub}</span><b>${ntd(t.sub)}</b></p><p class="hhc-sub"><span>${T.ship}</span><b>${shipText}</b></p>
      <p class="hhc-total"><span>${T.total}</span><b>${ntd(t.sub + t.fee)}</b></p>
      ${shop && !api
        ? `<a class="btn btn-line hhc-go" href="${LINE}" rel="noopener">${IC.line}<span>${T.lineList}</span></a>
           <p class="hhc-fine">${T.soon}</p>`
        : `<button type="button" class="btn hhc-go" data-hhc-checkout${gone.length || !shop ? ' disabled' : ''}>${T.checkout}</button>
           <p class="hhc-fine">${T.fine} <a href="${LINE}" rel="noopener">${T.lineOrder}</a></p>`}`;
  }

  function onPanelClick(e) {
    const t = e.target;
    if (t.closest('[data-hhc-close]')) return close();
    if (t.closest('[data-hhc-go]') && location.pathname === '/hopeharp-preview/salon/shop/') return close(false);
    if (t.closest('[data-hhc-shop]') && location.pathname === '/hopeharp-preview/salon/shop/') { e.preventDefault(); return close(); }
    if (t.closest('[data-hhc-checkout]')) return checkout(t.closest('[data-hhc-checkout]'));
    const xb = t.closest('[data-hhc-xadd]');
    if (xb) { add(xb.dataset.hhcXadd, 1, { quiet: true }).then(() => { const h = panel.querySelector('.hhc-list'); if (h) h.lastElementChild && h.lastElementChild.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); panel.focus({ preventScroll: true }); }); return; }
    const li = t.closest('.hhc-it'); if (!li) return;
    const key = li.dataset.key, it = read().find((x) => lineKey(x) === key); if (!it) return;
    const sku = it.sku, color = it.color || '';
    if (t.closest('[data-hhc-inc]')) set(sku, it.qty + 1, color);
    else if (t.closest('[data-hhc-dec]')) set(sku, it.qty - 1, color);
    else if (t.closest('[data-hhc-rm]')) remove(sku, color);
    else return;
    const again = [...panel.querySelectorAll('.hhc-it')].find((el) => el.dataset.key === key);
    const btn2 = again && again.querySelector(t.closest('[data-hhc-inc]') ? '[data-hhc-inc]' : '[data-hhc-dec]');
    if (btn2 && !btn2.disabled) btn2.focus(); else panel.focus();
  }

  function checkout(btn) {
    if (!read().length) return;
    const fm = checkoutForm();
    if (!fm) { if (window.HHStat) HHStat('line'); location.href = LINE; return; }
    if (window.HHStat) HHStat('checkout');
    btn.disabled = true; btn.textContent = T.going;
    d.body.appendChild(fm);
    fm.submit();
    // 使用者按「上一頁」回來時（bfcache）按鈕要能再按
    addEventListener('pageshow', () => { btn.disabled = false; btn.textContent = T.checkout; fm.remove(); }, { once: true });
  }

  function open() {
    mount(); refresh(); paint();
    loadShop().then(() => { refresh(); paint(); });
    loadLive();
    if (!panel.hidden) return;
    lastFocus = d.activeElement;
    back.hidden = false; panel.hidden = false;
    d.body.classList.add('hhc-lock');
    requestAnimationFrame(() => requestAnimationFrame(() => { back.classList.add('on'); panel.classList.add('on'); }));
    hideToast();
    setTimeout(() => panel.focus({ preventScroll: true }), reduce ? 0 : 60);
  }
  function close(restore = true) {
    if (!panel || panel.hidden) return;
    back.classList.remove('on'); panel.classList.remove('on');
    d.body.classList.remove('hhc-lock');
    if (location.hash === '#cart') try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    const done = () => { back.hidden = true; panel.hidden = true; };
    reduce ? done() : setTimeout(done, 380);
    if (restore && lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function toast(name, sku) {
    mount();
    toastEl.innerHTML = `<span class="hhc-ok">${IC.check}</span><p><b>${T.toastH}</b><span>${esc(name)}</span></p>
      <button type="button" class="btn" data-hhc-open>${T.toastBtn}</button>`;
    toastEl.querySelector('[data-hhc-open]').onclick = open;
    toastEl.dataset.sku = sku;
    requestAnimationFrame(() => toastEl.classList.add('on'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 4500);
  }
  function hideToast() { if (toastEl) toastEl.classList.remove('on'); clearTimeout(toastTimer); }
  const toastHold = () => clearTimeout(toastTimer);

  // ── 全頁接線 ──
  const isCartLink = (a) => {
    if (!a || !a.getAttribute) return false;
    const h = a.getAttribute('href') || '';
    return h === '#cart' || /^(https?:\/\/[^/]*taiwanharp\.org)?\/shop\/#cart$/.test(h);
  };
  d.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a');
    if (isCartLink(a) && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); open(); return; }
    const b = e.target.closest && e.target.closest('[data-hh-add]');
    if (b) { e.preventDefault(); add(b.getAttribute('data-hh-add'), b.getAttribute('data-qty') || 1, { color: b.getAttribute('data-color') || '' }); }
  });
  const onHash = () => { if (location.hash === '#cart') open(); };
  addEventListener('hashchange', onHash);
  addEventListener('storage', (e) => { if (e.key === KEY) paint(); });

  window.HHCart = { add, remove, set, items, count, open, close, suggest, checkoutForm, totals: () => totals(), justPaid, ready: loadShop, live: loadLive, catalog: (sku) => cat(sku) };

  const init = () => {
    mount();
    toastEl.addEventListener('pointerenter', toastHold);
    toastEl.addEventListener('pointerleave', () => { toastTimer = setTimeout(hideToast, 2000); });
    refresh();
    // 商店頁、或車裡已經有東西 ⇒ 抓一次即時資料（其他頁不必每次都打後台）
    if (d.querySelector('#hh-shop-data') || read().length) loadLive();
    if (justPaid) dispatchEvent(new Event('hh-cart'));
    onHash();
  };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
