// Motion for the main page. Everything stays visible without this file, and it does nothing when the visitor asks for less motion.
{
const calm = matchMedia('(prefers-reduced-motion:reduce)'), $ = q => document.querySelector(q), grid = $('#grid');
if (!calm.matches) {
  // The blue frame pieces fill in as each card comes into view. The card itself is never hidden.
  const pour = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.remove('dry'); pour.unobserve(e.target); } }, { threshold: .15 });
  for (const c of grid.children) if (c.getBoundingClientRect().top > innerHeight) { c.classList.add('dry'); pour.observe(c); }

  // Copy or download: the picture snaps off the frame and drops into the notice, then a fresh one is pressed in its place.
  let turn = 1;
  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return; const card = b.closest('.card'), shot = card.querySelector('.shot');
    if (b.dataset.a === 'fav') { b.firstElementChild.animate([{ transform: 'scale(.5)' }, { transform: 'scale(1.35)', offset: .45 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); return; }
    if (!['code', 'prompt', 'get'].includes(b.dataset.a)) return;
    const r = shot.getBoundingClientRect(), p = shot.querySelector('img').cloneNode(); turn = -turn;
    if (r.bottom > 40 && r.top < innerHeight) {
      const a = turn * (3 + Math.random() * 4), dx = innerWidth / 2 - r.left - r.width / 2, dy = innerHeight - 48 - r.top - r.height / 2;
      p.className = 'piece'; p.removeAttribute('loading'); p.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; document.body.append(p);
      p.animate([
        { transform: 'none', easing: 'cubic-bezier(.3,1.8,.5,1)' },
        { transform: `translateY(-10px) rotate(${a}deg) scale(1.03)`, offset: .26, easing: 'cubic-bezier(.6,0,.85,.5)' },
        { transform: `translate(${dx}px,${dy}px) rotate(${a * 4}deg) scale(.1)`, opacity: 1, offset: .92 },
        { transform: `translate(${dx}px,${dy}px) rotate(${a * 4}deg) scale(.04)`, opacity: 0 }
      ], { duration: 760 }).finished.catch(() => {}).then(() => p.remove());
    }
    card.classList.add('snap'); setTimeout(() => card.classList.remove('snap'), 420);
    shot.animate([{ transform: 'scale(.9)', opacity: .25 }, { transform: 'scale(.9)', opacity: .25, offset: .35 }, { transform: 'scale(1.02)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], { duration: 720, easing: 'ease-out' });
  });

  // The tools: the number counts up and every icon does its own small move, once.
  const jobs = $('#jobs'), tn = $('#tn'), full = +tn.textContent;
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect(); jobs.classList.add('in'); const t0 = performance.now();
    (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / 900)); tn.textContent = Math.round(full * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); })(t0);
  }, { threshold: .35 }).observe(jobs);
}
}
