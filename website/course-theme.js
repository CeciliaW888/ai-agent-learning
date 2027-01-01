// Lets lesson headings open from the keyboard, and tells screen readers when one is open.
(() => {
  const sync = h => h.setAttribute('aria-expanded', h.parentElement.classList.contains('open'));
  const ready = h => { h.tabIndex = 0; h.setAttribute('role', 'button'); sync(h); new MutationObserver(() => sync(h)).observe(h.parentElement, { attributes: true, attributeFilter: ['class'] }); };
  const scan = () => document.querySelectorAll(':is(.day-card-header, .week-module-card-header):not([role])').forEach(ready);
  scan();
  new MutationObserver(scan).observe(document.querySelector('main'), { childList: true, subtree: true });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.day-card-header, .week-module-card-header')) { e.preventDefault(); e.target.click(); }
  });
})();
