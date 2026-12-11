// /hopeharp-preview/salon/en/ only: English feedback for "Add to cart" (cart.js does the adding via data-hh-add), and an English label
// on the shared video overlay's close button (js/v4.js writes it in Chinese).
(() => {
  const d = document;
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-en-add]'); if (!b) return;
    const lab = b.querySelector('span'); if (!lab) return;
    if (!b._t0) b._t0 = lab.textContent;
    b.classList.add('added'); lab.textContent = 'Added';
    clearTimeout(b._tm); b._tm = setTimeout(() => { b.classList.remove('added'); lab.textContent = b._t0; }, 1800);
  });
  if ('MutationObserver' in window) new MutationObserver(() => { const x = d.querySelector('.yt-pop [data-yt-x]'); if (x && x.textContent !== 'Close') x.textContent = 'Close'; }).observe(d.body, { childList: true });
})();
