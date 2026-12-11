// v4 共用互動：YouTube 點了才載入、底部行動列、橫向列的左右鈕。頁面專屬互動放 src/js/<page>.js。
(() => {
  const d = document;
  // YouTube：<button data-yt="ID" data-title="…">。class="yt" 的原地換成播放器；有 data-yt-pop 的開一個浮層
  // 12/06：playsinline=1 ⇒ iPhone Safari 在頁面裡原地播放（沒有這個參數，iPhone 一按就跳全螢幕）；referrerPolicy 明寫（YouTube 嵌入沒有來源網址會拒播）
  //        data-yt-tall（直式 Shorts）⇒ 播放器 9:16
  const frame = (id, title, tall) => { const f = d.createElement('iframe'); f.className = 'yt-frame' + (tall ? ' yt-frame-tall' : ''); f.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1`; f.title = title || 'YouTube'; f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allowFullscreen = true; f.setAttribute('playsinline', ''); return f; };
  let pop = null;
  const closePop = () => { if (pop) { pop.remove(); pop = null; d.body.style.overflow = ''; } };
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-yt]');
    if (b) {
      const id = b.dataset.yt, title = b.dataset.title;
      if (b.hasAttribute('data-yt-pop') || !b.classList.contains('yt')) {
        closePop();
        pop = d.createElement('div'); pop.className = 'yt-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', title || '');
        pop.innerHTML = '<div class="yt-pop-in"><button type="button" class="btn btn-s yt-pop-x" data-yt-x>關閉</button></div>';
        pop.firstChild.appendChild(frame(id, title, b.hasAttribute('data-yt-tall'))); if (b.hasAttribute('data-yt-tall')) pop.classList.add('yt-pop-tall'); d.body.appendChild(pop); d.body.style.overflow = 'hidden'; pop.querySelector('[data-yt-x]').focus();
      } else { const f = frame(id, title, b.hasAttribute('data-yt-tall')); b.replaceWith(f); f.focus(); }
      return;
    }
    if (e.target.closest('[data-yt-x]') || e.target === pop) closePop();
  });
  d.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePop(); });
  // 底部行動列：<div class="bar" data-bar hidden>；頁面最上面那一段（[data-bar-after] 或第一個 header.top）捲走才出現，看到頁尾就收起
  const bar = d.querySelector('[data-bar]');
  if (bar && 'IntersectionObserver' in window) {
    const top = d.querySelector('[data-bar-after]') || d.querySelector('main > .top, main > section'), ft = d.querySelector('.ft');
    let past = false, end = false; const paint = () => { bar.hidden = !(past && !end); };
    if (top) new IntersectionObserver(([x]) => { past = !x.isIntersecting && x.boundingClientRect.top < 0; paint(); }).observe(top);
    if (ft) new IntersectionObserver(([x]) => { end = x.isIntersecting; paint(); }).observe(ft);
  }
  // 加入購物車：<button data-add="SKU">（cart.js 提供 HHCart；沒載到就帶去商店）
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    const sku = b.getAttribute('data-add'), cart = window.HHCart;
    if (!cart || typeof cart.add !== 'function') { location.href = '/hopeharp-preview/salon/shop/#p-' + encodeURIComponent(sku); return; }
    const lab = b.querySelector('span'); if (!b._t0 && lab) b._t0 = lab.textContent;
    Promise.resolve(cart.add(sku, 1, b.dataset.color ? { color: b.dataset.color, img: b.dataset.img || '' } : undefined)).then((ok) => { if (ok === false) return; b.classList.add('added'); if (lab) lab.textContent = '已加入購物車'; clearTimeout(b._tm); b._tm = setTimeout(() => { b.classList.remove('added'); if (lab) lab.textContent = b._t0; }, 1800); }).catch(() => {});
  });
})();
