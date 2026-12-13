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

if (location.search.includes('err=1')) { const s = document.getElementById('senterr'); if (s) s.style.display = 'block'; }

// gallery lightbox: click a photo to see it large, then move through the set with
// the arrows, the keyboard or a swipe. Repeated photos (carousel loop) count once.
const galleries = $$('[data-gallery]');
if (galleries.length) {
  const icon = d => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${d}"/></svg>`;
  const lb = document.createElement('div');
  lb.className = 'lb'; lb.hidden = true;
  lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
  lb.innerHTML = `<figure><img alt=""></figure><button type="button" class="lb-p" aria-label="Previous photo">${icon('M15 5l-7 7 7 7')}</button><button type="button" class="lb-n" aria-label="Next photo">${icon('M9 5l7 7-7 7')}</button><button type="button" class="lb-x" aria-label="Close">${icon('M6 6l12 12M18 6 6 18')}</button><div class="lb-c" aria-live="polite"></div>`;
  document.body.append(lb);
  const pic = $('img', lb), count = $('.lb-c', lb), btns = $$('button', lb);
  pic.draggable = false;
  let list = [], at = 0, back = null, sx = null, swiped = false;
  const show = k => {
    at = (k + list.length) % list.length;
    pic.src = list[at].src; pic.alt = list[at].alt;
    count.textContent = `${at + 1} / ${list.length}`;
    if (list.length > 1) [at + 1, at - 1].forEach(j => { new Image().src = list[(j + list.length) % list.length].src; });
  };
  const open = (g, img, byKey) => {
    const seen = new Set();
    list = $$('img', g).filter(x => !seen.has(x.src) && seen.add(x.src)).map(x => ({ src: x.src, alt: x.alt }));
    back = byKey ? document.activeElement : null;
    lb.classList.toggle('single', list.length < 2);
    show(Math.max(0, list.findIndex(x => x.src === img.src)));
    lb.hidden = false; root.classList.add('lb-open');
    requestAnimationFrame(() => lb.classList.add('on'));
    $('.lb-x', lb).focus();
  };
  const close = () => {
    lb.classList.remove('on'); lb.hidden = true; root.classList.remove('lb-open'); pic.removeAttribute('src');
    if (back) back.focus({ preventScroll: true }); else if (document.activeElement) document.activeElement.blur();
  };
  galleries.forEach(g => {
    $$('img', g).forEach(img => {
      const tile = img.parentElement;
      if (tile.getAttribute('aria-hidden') === 'true') return; // loop copies: clickable, but not in the tab order
      tile.tabIndex = 0; tile.setAttribute('role', 'button'); tile.setAttribute('aria-label', 'View photo');
    });
    g.addEventListener('click', e => { const img = e.target.closest('img'); if (img) open(g, img); });
    g.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button]')) { e.preventDefault(); open(g, $('img', e.target), true); }
    });
  });
  lb.addEventListener('click', e => {
    if (swiped) { swiped = false; return; }
    const b = e.target.closest('button');
    if (b) return b.classList.contains('lb-x') ? close() : show(at + (b.classList.contains('lb-n') ? 1 : -1));
    if (e.target !== pic) close(); // click on the dark backdrop
  });
  lb.addEventListener('pointerdown', e => { sx = e.clientX; });
  lb.addEventListener('pointerup', e => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50 && list.length > 1) { swiped = true; show(at + (dx < 0 ? 1 : -1)); setTimeout(() => { swiped = false; }, 300); }
  });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight' && list.length > 1) show(at + 1);
    else if (e.key === 'ArrowLeft' && list.length > 1) show(at - 1);
    else if (e.key === 'Tab') { // keep keyboard focus inside the viewer
      const vis = btns.filter(b => b.getClientRects().length), i = vis.indexOf(document.activeElement);
      e.preventDefault(); vis[(i + (e.shiftKey ? -1 : 1) + vis.length) % vis.length].focus();
    }
  });
}

// admin: the whole page is one form with one Update button
const af = $('#adm-form');
if (af) {
  const MAX_FILES = 40, MAX_MB = 15, btn = $('.abar button', af);
  let dirty = false;
  af.addEventListener('input', () => { dirty = true; });
  af.addEventListener('change', e => {
    dirty = true;
    const inp = e.target; if (inp.type !== 'file') return;
    if (inp.multiple) { // several photos: small previews under the picker
      const pv = $('.apreview', inp.closest('.aadd'));
      for (const el of pv.children) URL.revokeObjectURL(el.src);
      pv.replaceChildren(...[...inp.files].map(f => {
        const el = f.type.startsWith('video/') ? document.createElement('video') : new Image();
        el.controls = true;
        el.src = URL.createObjectURL(f);
        return el;
      }));
      return;
    }
    const slot = inp.closest('.aslot'), ph = slot && $('.ph', slot); if (!ph) return;
    let im = $('img', ph);
    if (!('orig' in ph.dataset)) ph.dataset.orig = im ? im.getAttribute('src') : '';
    const f = inp.files[0];
    if (f) { if (!im) { im = new Image(); im.alt = ''; ph.append(im); } im.src = URL.createObjectURL(f); }
    else if (ph.dataset.orig) im.src = ph.dataset.orig; else if (im) im.remove();
    slot.classList.toggle('is-new', !!f);
  });
  af.addEventListener('submit', e => {
    const files = $$('input[type=file]', af).flatMap(i => [...i.files]), big = files.filter(f => f.size > MAX_MB * 1048576);
    const stop = msg => { e.preventDefault(); alert(msg); };
    if (files.length > MAX_FILES) return stop(`You picked ${files.length} files. Please upload at most ${MAX_FILES} at a time: press Update, then add the rest.`);
    if (big.length) return stop(`${big.map(f => f.name).join(', ')} ${big.length > 1 ? 'are' : 'is'} larger than ${MAX_MB} MB. Please choose a smaller file.`);
    const del = $$('input[name=delproject]:checked', af).map(i => `"${i.dataset.title}"`);
    if (del.length && !confirm(`Delete ${del.join(', ')}? The project and its photos will be removed. This can't be undone.`)) return e.preventDefault();
    dirty = false; btn.disabled = true; btn.textContent = 'Saving…';
  });
  addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });
  addEventListener('pageshow', () => { btn.disabled = false; btn.textContent = 'Update'; });
}
