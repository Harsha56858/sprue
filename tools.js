{
const T = window.SPRUE.tools, $ = q => document.querySelector(q), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), calm = matchMedia('(prefers-reduced-motion:reduce)');
let job = 'all';
const total = T.reduce((n, g) => n + g[1].length, 0), all = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="6" width="16" height="16" rx="4" fill="#2749e6"/><rect x="26" y="6" width="16" height="16" rx="8" fill="#ffd21f"/><rect x="6" y="26" width="16" height="16" rx="8" fill="#e2333f"/><rect x="26" y="26" width="16" height="16" rx="4" fill="#0b7d5d"/></svg>';
$('#pick').innerHTML = `<button data-j="all" style="--jc:#fff;--jt:#11142a">${all}<b>Show everything</b><span>${total}</span></button>` + T.map(([g, l], i) => `<button data-j="${JOBS[i].id}" style="--jc:${JOBS[i].c};--jt:${JOBS[i].t}">${JOBS[i].svg}<b>${esc(g)}</b><span>${l.length}</span></button>`).join('');
$('#list').innerHTML = T.map(([g, l], i) => `<section data-j="${JOBS[i].id}" style="--jc:${JOBS[i].c};--jt:${JOBS[i].t}"><h2><span>${JOBS[i].svg}</span>${esc(g)}</h2><ul>${l.map(([n, u, d, f, w = '']) => `<li data-w="${esc(w)}"><a href="${esc(u)}" target="_blank" rel="noopener"><b data-m>${esc(n)}</b><span data-m>${esc(d)}</span><small></small><em>${esc(f)}</em><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></a></li>`).join('')}</ul></section>`).join('');
const picks = [...$('#pick').children], groups = [...$('#list').children].map(el => ({ el, id: el.dataset.j, items: [...el.querySelectorAll('li')].map(li => ({ li, m: [...li.querySelectorAll('[data-m]')].map(e => [e, e.textContent]), fee: li.querySelector('em').textContent, words: li.dataset.w, why: li.querySelector('small') })) }));
const lit = (s, parts) => { if (!parts.length) return esc(s); const re = new RegExp(`(${parts.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi'); return s.split(re).map((x, i) => i % 2 ? `<mark>${esc(x)}</mark>` : esc(x)).join(''); };
const order = (box, list) => { if (list.some((x, i) => box.children[i] !== x)) box.append(...list); };
function draw() {
  const raw = $('#q').value.trim(), q = raw.toLowerCase(), oss = $('#oss').checked, was = new Map(), per = { all: 0 }; let n = 0;
  const parts = q.split(/\s+/).filter(Boolean), movers = [...picks, ...groups.flatMap(g => g.items.map(x => x.li))];
  if (!calm.matches) for (const x of movers) if (x.offsetParent) was.set(x, x.getBoundingClientRect());
  for (const g of groups) {
    const name = g.el.querySelector('h2').textContent.toLowerCase(); let k = 0; per[g.id] = 0;
    for (const x of g.items) {
      const own = x.m.map(m => m[1]).join(' ').toLowerCase(), hay = `${own} ${x.words} ${x.fee.toLowerCase()} ${name}`;
      const ok = parts.every(p => hay.includes(p)) && (!oss || x.fee.startsWith('Open source'));
      if (ok) { per[g.id]++; per.all++; }
      const show = ok && (job === 'all' || job === g.id); x.li.hidden = !show; if (!show) continue; k++;
      x.score = !q ? 0 : x.m[0][1].toLowerCase().startsWith(q) ? 0 : x.m[0][1].toLowerCase().includes(q) ? 1 : 2;
      for (const [e, s] of x.m) e.innerHTML = lit(s, parts);
      const extra = parts.length && !parts.every(p => own.includes(p)) && parts.some(p => x.words.includes(p)); x.why.innerHTML = extra ? 'Good for ' + lit(x.words.split(' ').filter(w => parts.some(p => w.includes(p))).join(' '), parts) : '';
    }
    g.el.hidden = !k; n += k; g.best = Math.min(...g.items.filter(x => !x.li.hidden).map(x => x.score), 9); g.n = k;
    order(g.el.querySelector('ul'), [...g.items].sort((a, b) => q ? (a.li.hidden - b.li.hidden) || (a.score ?? 9) - (b.score ?? 9) : 0).map(x => x.li));
  }
  order($('#list'), (q ? [...groups].sort((a, b) => a.best - b.best || b.n - a.n) : groups).map(g => g.el));
  for (const b of picks) { const c = per[b.dataset.j]; b.lastElementChild.textContent = c; b.setAttribute('aria-pressed', b.dataset.j === job); b.classList.toggle('nil', !c); }
  order($('#pick'), q ? [picks[0], ...picks.slice(1).sort((a, b) => per[b.dataset.j] - per[a.dataset.j])] : picks0);
  const place = job === 'all' ? '' : ' in ' + esc($(`#pick [data-j=${job}] b`).textContent), text = `<b>${n}</b> ${oss ? 'open source ' : ''}${n === 1 ? 'tool' : 'tools'}${q ? ` for <q>${esc(raw)}</q>` : ''}${place}`;
  if ($('#found').innerHTML !== text) { $('#found').innerHTML = text; if (!calm.matches) $('#found b').animate([{ transform: 'translateY(-45%) scale(1.25)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,1.6,.4,1)' }); }
  $('#none').hidden = !!n; if (!n) $('#none p').innerHTML = `Nothing here${q ? ` for <q>${esc(raw)}</q>` : ''}${place}${oss ? ' that is open source' : ''}.`;
  if (calm.matches) return;
  for (const x of movers) {
    x.slide?.cancel(); if (!x.offsetParent) continue; const a = was.get(x), b = x.getBoundingClientRect(); if (b.top > innerHeight * 1.3 || b.bottom < -200) continue;
    const dx = a ? a.left - b.left : 0, dy = a ? a.top - b.top : 0; if (a && Math.abs(dx) + Math.abs(dy) < 1) continue;
    x.slide = x.animate(a && Math.abs(dy) < innerHeight ? [{ transform: `translate(${dx}px,${dy}px)` }, {}] : [{ transform: 'scale(.9)', opacity: 0 }, {}], { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1)' });
  }
}
const picks0 = [...picks];
const toTop = () => { const y = $('.tmain').getBoundingClientRect().top; if (y < 0) scrollTo({ top: scrollY + y - 60, behavior: 'instant' }); };
function choose(j, go) { job = picks.some(b => b.dataset.j === j) ? j : 'all'; history.replaceState(null, '', job === 'all' ? location.pathname : '#' + job); draw(); if (go) $('.tmain').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); }
$('#pick').onclick = e => { const b = e.target.closest('button'); if (b) choose(b.dataset.j === job ? 'all' : b.dataset.j, true); };
$('#q').oninput = () => { toTop(); draw(); }; $('#oss').onchange = () => { toTop(); draw(); };
$('#q').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); };
$('#wipe').onclick = () => { $('#q').value = ''; $('#oss').checked = false; choose('all'); $('#q').focus(); };
addEventListener('hashchange', () => { if (location.hash !== '#list') choose(location.hash.slice(1), true); });
if (location.hash.length > 1 && location.hash !== '#list') choose(location.hash.slice(1), true); else draw();
}
