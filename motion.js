'use strict';
(() => {
  // The intro never waits on assets or repeats when someone follows a project link back.
  if (root.classList.contains('welcome')) {
    const skip = new AbortController();
    const finish = () => {
      root.classList.remove('welcome');
      skip.abort();
    };
    for (const event of ['pointerdown','keydown','scroll']) {
      window.addEventListener(event, finish, {passive:true, signal:skip.signal});
    }
    one('.intro').addEventListener('animationend', event => {
      if (event.animationName === 'unveil') finish();
    });
    setTimeout(finish, 1250);
  }

  const desk = one('.discover');
  const note = one('.desk-note', desk);
  const hint = one('.desk-hint', desk);
  const live = one('.announcement', desk);
  let selected = null;
  function showNote(pin, restoreFocus = false) {
    if (selected) {
      selected.setAttribute('aria-expanded','false');
      if (restoreFocus) selected.focus({preventScroll:true});
    }
    selected = pin;
    hint.hidden = !!pin;
    note.hidden = !pin;
    const text = pin ? pin.dataset.note : '';
    one('p', note).textContent = live.textContent = text;
    if (pin) pin.setAttribute('aria-expanded','true');
  }
  for (const pin of all('.pin', desk)) {
    pin.addEventListener('click', () => showNote(pin === selected ? null : pin));
  }
  one('button', note).addEventListener('click', () => showNote(null, true));
  document.addEventListener('keydown', event => {
    if (selected && event.key === 'Escape' && desk.contains(document.activeElement)) showNote(null, true);
  });
  for (const event of ['pointerdown','focusin']) {
    document.addEventListener(event, e => {
      if (selected && !desk.contains(e.target)) showNote(null);
    });
  }
  desk.hidden = false;

  const magnetic = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  const controls = all('.hero .btn,.social a,.tools .glass:not(.burger)');
  let active;
  function reset() {
    if (!active) return;
    active.style.removeProperty('--pull-x');
    active.style.removeProperty('--pull-y');
    active = null;
  }
  for (const control of controls) {
    control.addEventListener('pointermove', event => {
      if (!magnetic.matches || event.pointerType !== 'mouse' || event.buttons) return;
      if (active !== control) reset();
      active = control;
      const box = control.getBoundingClientRect();
      const dx = (event.clientX - box.left) / box.width - .5;
      const dy = (event.clientY - box.top) / box.height - .5;
      control.style.setProperty('--pull-x', (dx * Math.min(12, box.width * .16)).toFixed(2) + 'px');
      control.style.setProperty('--pull-y', (dy * 7).toFixed(2) + 'px');
    });
    control.addEventListener('pointerleave', reset);
    control.addEventListener('pointercancel', reset);
  }
  for (const event of ['blur','scroll','keydown','resize']) window.addEventListener(event,reset,{passive:true});
  magnetic.addEventListener('change', reset);

  // Separate near and far wings allow the birds to flap, bank and glide independently.
  const flock = one('.flock');
  const bird = `<svg class="swallow" viewBox="0 0 52 50">
    <path class="far-wing" d="M30 24 Q41 26 34 32 Q28 41 17 45 Q27 37 30 24Z"/>
    <path d="M1 25 Q16 25 28 22 L37 21 Q44 17 47 21 L51 22 L47 23 Q43 29 30 27 L3 32 L19 26 Z"/>
    <path class="belly" d="M18 27 Q31 25 39 22 L43 25 Q39 30 18 27"/>
    <path class="wing" d="M27 24 C29 14 17 11 6 5 Q25 8 35 13 Q38 15 39 22 L34 25 Z"/>
  </svg>`;
  flock.innerHTML = bird.repeat(3);
  scene.classList.add('in-flight');
  if ('IntersectionObserver' in window) {
    const sky = one('.sky');
    const observer = new IntersectionObserver(([entry]) => {
      sky.classList.toggle('paused', !entry.isIntersecting);
    });
    observer.observe(hero);
  }
})();
