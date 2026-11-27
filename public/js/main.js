const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fine = matchMedia('(pointer:fine)').matches, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const root = document.documentElement;
// splash: once per browser session
if (root.classList.contains('splash')) { try { sessionStorage.setItem('uc_splash', '1'); } catch (e) {} setTimeout(() => root.classList.remove('splash'), 3100); }
// departments accordion
$$('.acc-list li').forEach(li => $('button', li).addEventListener('click', () => {
  $$('.acc-list li').forEach(x => x.classList.toggle('open', x === li));
  $$('.dimg .ph[data-i]').forEach(p => p.classList.toggle('on', p.dataset.i === li.dataset.i));
}));
// dropdown (touch / click)
const dd = $('.dd');
if (dd) { $('button', dd).addEventListener('click', e => { e.stopPropagation(); dd.classList.toggle('open'); }); document.addEventListener('click', () => dd.classList.remove('open')); }
if (location.search.includes('sent=1')) { const s = $('#sent'); if (s) s.style.display = 'block'; }
// nav sliding hover indicator
const pill = $('.pill');
if (pill && fine) {
  const hi = $('.hi', pill);
  const move = el => {
    const a = pill.getBoundingClientRect(), b = el.getBoundingClientRect();
    if (hi.style.opacity !== '1') { hi.style.transition = 'none'; }
    hi.style.left = b.left - a.left + 'px'; hi.style.width = b.width + 'px';
    void hi.offsetWidth; hi.style.transition = ''; hi.style.opacity = 1;
  };
  $$(':scope>a,:scope>.dd>button', pill).forEach(el => el.addEventListener('mouseenter', () => move(el)));
  pill.addEventListener('mouseleave', () => hi.style.opacity = 0);
}
// hero light: soft orb follows cursor, drifts when idle; text + ghost words parallax
$$('.hero').forEach(h => {
  const o = $('.orb', h); if (!o) return;
  let b = h.getBoundingClientRect(), tx = b.width / 2, ty = b.height * .32, x = tx, y = ty, hover = false;
  h.addEventListener('pointermove', e => {
    b = h.getBoundingClientRect(); hover = true; tx = e.clientX - b.left; ty = e.clientY - b.top;
    h.style.setProperty('--px', ((tx / b.width - .5) * 2).toFixed(3)); h.style.setProperty('--py', ((ty / b.height - .5) * 2).toFixed(3));
  });
  h.addEventListener('pointerleave', () => { hover = false; h.style.setProperty('--px', 0); h.style.setProperty('--py', 0); });
  (function f(t) {
    b = h.getBoundingClientRect();
    if (b.bottom > 0 && b.top < innerHeight) {
      if (!hover) { tx = b.width / 2 + (reduce ? 0 : Math.sin(t / 2600) * b.width * .12); ty = b.height * .34 + (reduce ? 0 : Math.cos(t / 3300) * b.height * .06); }
      x += (tx - x) * .06; y += (ty - y) * .06;
      o.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    }
    requestAnimationFrame(f);
  })(0);
});
// magnetic buttons + card spotlight
if (fine && !reduce) {
  $$('.cta-pill,.btn-o,.btn-t,.ulink,.vall').forEach(el => {
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); el.style.translate = `${(e.clientX - r.left - r.width / 2) * .2}px ${(e.clientY - r.top - r.height / 2) * .3}px`; });
    el.addEventListener('pointerleave', () => el.style.translate = '');
  });
}
$$('.svc-c').forEach(c => c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); }));

document.addEventListener('click', e => { const b = e.target.closest('[data-confirm]'); if (b && !confirm(b.dataset.confirm)) e.preventDefault(); });
if (location.search.includes('err=1')) { const s = document.getElementById('senterr'); if (s) s.style.display = 'block'; }
