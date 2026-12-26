// Motion shared by every page. Everything stays visible without this file, and it does nothing when the visitor asks for less motion.
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const $ = q => document.querySelector(q), all = q => [...document.querySelectorAll(q)];
  // Parts below the screen wait with a class, which comes off when they are reached. They are never hidden.
  const wait = (list, cls, threshold) => {
    const o = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { e.target.classList.remove(cls); o.unobserve(e.target); } }, { threshold });
    for (const x of list) if (x.getBoundingClientRect().top > innerHeight) { x.classList.add(cls); o.observe(x); }
  };

  // The picture snaps off, drops into the notice, and a fresh one is pressed in its place.
  let turn = 1;
  function snap(shot, p) {
    const r = shot.getBoundingClientRect(); turn = -turn;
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
    shot.animate([{ transform: 'scale(.9)', opacity: .25 }, { transform: 'scale(.9)', opacity: .25, offset: .35 }, { transform: 'scale(1.02)', opacity: 1, offset: .75 }, { transform: 'none', opacity: 1 }], { duration: 720, easing: 'ease-out' });
  }

  // Main page: the blue frame fills in, and copying or downloading snaps the template off.
  const grid = $('#grid');
  if (grid) {
    wait(grid.children, 'dry', .15);
    grid.addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return; const card = b.closest('.card'), shot = card.querySelector('.shot');
      if (b.dataset.a === 'fav') { b.firstElementChild.animate([{ transform: 'scale(.5)' }, { transform: 'scale(1.35)', offset: .45 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); return; }
      if (!['code', 'prompt', 'get'].includes(b.dataset.a)) return;
      snap(shot, shot.querySelector('img').cloneNode()); card.classList.add('snap'); setTimeout(() => card.classList.remove('snap'), 420);
    });
  }

  // Main page and free tools page: every job icon does its own small move, once. On the main page the number counts up too.
  const jobs = $('.jobs'), tn = $('#tn'), full = tn && +tn.textContent;
  if (jobs) new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect(); jobs.classList.add('in'); setTimeout(() => jobs.classList.remove('in'), 1700); if (!tn) return; const t0 = performance.now();
    (function f(t) { const k = Math.min(1, Math.max(0, (t - t0) / 900)); tn.textContent = Math.round(full * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); })(t0);
  }, { threshold: .35 }).observe(jobs);
  wait(all('.tlist h2'), 'still', 1);

  // Claude video page: copying a prompt snaps off that video's picture, and the chapter buttons fill as the video plays.
  const wall = $('#wall'), bav = $('#bav');
  if (wall) wall.addEventListener('click', e => {
    if (!e.target.closest('.cp')) return; const shot = e.target.closest('article').querySelector('.play'), v = shot.querySelector('video'); let p;
    if (v.poster && !v.currentTime) { p = new Image(); p.src = v.poster; } else { p = document.createElement('canvas'); p.width = v.videoWidth || 9; p.height = v.videoHeight || 16; const x = p.getContext('2d'); x.fillStyle = '#11142a'; x.fillRect(0, 0, p.width, p.height); if (v.readyState > 1) x.drawImage(v, 0, 0); }
    snap(shot, p);
  });
  if (bav) {
    const ch = all('#chap button'), from = ch.map(b => +b.dataset.t), to = [...from.slice(1), 16.45]; let run = false;
    const fill = () => ch.forEach((b, i) => b.style.setProperty('--p', Math.max(0, Math.min(1, (bav.currentTime - from[i]) / (to[i] - from[i]))).toFixed(3)));
    const loop = () => { fill(); if (run) requestAnimationFrame(loop); };
    bav.addEventListener('play', () => { if (!run) { run = true; loop(); } }); bav.addEventListener('pause', () => run = false); bav.addEventListener('seeked', fill); if (!bav.paused) { run = true; loop(); }
  }

  // Claude skills page: the two halves of a repo card click together, and the rows below slot in.
  wait(all('.repo'), 'apart', .2); wait(all('.parts>div,.apps li'), 'loose', .3);

  // Any copied command gets a yellow sweep.
  document.addEventListener('click', e => { const b = e.target.closest('.cmd button'); if (!b) return; const c = b.parentElement; c.classList.remove('swept'); void c.offsetWidth; c.classList.add('swept'); clearTimeout(c.t); c.t = setTimeout(() => c.classList.remove('swept'), 1000); });
}
