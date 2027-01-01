// Lessons load after the page does, so everything here listens on the document.
// 1. Lesson headings. Lets them open from the keyboard, and tells screen readers when one is open.
(() => {
  const sync = h => h.setAttribute('aria-expanded', h.parentElement.classList.contains('open'));
  const ready = h => { h.tabIndex = 0; h.setAttribute('role', 'button'); sync(h); new MutationObserver(() => sync(h)).observe(h.parentElement, { attributes: true, attributeFilter: ['class'] }); };
  const scan = () => document.querySelectorAll(':is(.day-card-header, .week-module-card-header):not([role])').forEach(ready);
  scan();
  new MutationObserver(scan).observe(document.querySelector('main'), { childList: true, subtree: true });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.day-card-header, .week-module-card-header')) { e.preventDefault(); e.target.click(); }
  });

  // 2. Step-through diagrams: Next, Play all and Reset
  const at = new WeakMap(), timer = new WeakMap();
  const stepTo = (box, i) => {
    const steps = JSON.parse(box.dataset.steps), s = steps[i];
    box.querySelectorAll('.flow-actor.active').forEach(a => a.classList.remove('active'));
    box.querySelector('.flow-step-label, .flow-desc').textContent = s ? s.label : '';
    if (s) box.querySelector('#' + CSS.escape(s.highlight))?.classList.add('active');
    at.set(box, s ? i : -1);
    return i < steps.length - 1;
  };
  document.addEventListener('click', e => {
    const btn = e.target.closest('.flow-animation button'); if (!btn) return;
    const box = btn.closest('.flow-animation'), now = at.get(box) ?? -1, count = JSON.parse(box.dataset.steps).length;
    clearTimeout(timer.get(box));
    if (btn.matches('.flow-next-btn')) stepTo(box, (now + 1) % count);
    else if (btn.matches('.flow-reset-btn')) stepTo(box, -1);
    else if (btn.matches('.flow-play-btn')) { const go = i => { if (stepTo(box, i)) timer.set(box, setTimeout(go, 1600, i + 1)); }; go(0); }
  });

  // 3. Glossary terms: explain on hover, focus or tap. Skipped where a course has its own.
  if (!document.getElementById('term-tooltip')) {
    const tip = Object.assign(document.createElement('div'), { className: 'tooltip', id: 'term-tooltip', hidden: true });
    tip.setAttribute('role', 'tooltip'); document.body.append(tip);
    const term = e => e.target.closest?.('.term[data-definition]');
    const hide = () => { tip.hidden = true; };
    const show = t => {
      tip.textContent = t.dataset.definition; tip.hidden = false; t.setAttribute('aria-describedby', tip.id);
      const r = t.getBoundingClientRect(), above = r.top - tip.offsetHeight - 10;
      tip.style.left = Math.max(8, Math.min(r.left, innerWidth - tip.offsetWidth - 8)) + 'px';
      tip.style.top = (above < 64 ? r.bottom + 10 : above) + 'px';
    };
    for (const type of ['mouseover', 'focusin', 'click']) document.addEventListener(type, e => { const t = term(e); if (t) show(t); else hide(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
    addEventListener('scroll', hide, { passive: true });
  }

  // 4. A new tab starts at its top
  document.querySelector('.tab-nav').addEventListener('click', e => {
    const main = document.querySelector('main'), y = main.getBoundingClientRect().top + scrollY - 64;
    if (e.target.closest('.tab-btn') && scrollY > y) scrollTo({ top: y, behavior: 'instant' });
  });
})();
