{
const D = window.SPRUE, $ = q => document.querySelector(q), dlg = $('#vd'), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const V = [...D.skills, ...D.anim].filter(x => x.video && x.page !== 'animation'); let tt, cur;
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1900); };
async function copy(text, what = 'Prompt') { const h = dlg.open ? dlg : document.body; h.append($('#toast')); try { await navigator.clipboard.writeText(text); } catch { const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; h.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) return toast('Copying is blocked here. Select the text instead.'); } toast(what + ' copied'); }
$('#wall').innerHTML = V.map((v, i) => `<article data-i="${i}"><button class="play" aria-label="Watch ${esc(v.name)}"><video src="${esc(encodeURI(v.video))}" ${v.poster ? `poster="${esc(encodeURI(v.poster))}"` : ''} muted loop playsinline preload="${v.poster ? 'none' : 'metadata'}" tabindex="-1"></video><svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30" fill="#ffd21f"/><path d="M23 17v26l22-13z" fill="#11142a"/></svg></button><div><h3>${esc(v.name)}</h3>${v.prompt ? '<button class="btn k cp">Copy prompt</button>' : ''}</div></article>`).join('');
for (const a of $('#wall').children) { const v = a.querySelector('video'), wide = (w, h) => a.classList.toggle('wide', w > h);
  if (v.poster) { const p = new Image(); p.onload = () => wide(p.naturalWidth, p.naturalHeight); p.src = v.poster; } else v.onloadedmetadata = () => wide(v.videoWidth, v.videoHeight);
  const b = a.querySelector('.play'); b.onpointerenter = e => { if (e.pointerType === 'mouse' && !still) v.play().catch(() => {}); }; b.onpointerleave = () => v.pause(); b.onclick = () => { v.pause(); open(V[a.dataset.i]); }; const c = a.querySelector('.cp'); if (c) c.onclick = () => copy(V[a.dataset.i].prompt); }
function open(v) { cur = v; $('#vn').textContent = v.name; $('#vp').textContent = v.prompt || ''; $('#vc').hidden = !v.prompt; const p = $('#vv'); p.poster = v.poster || ''; p.src = encodeURI(v.video); dlg.showModal(); p.play().catch(() => {}); }
$('#vc').onclick = () => copy(cur.prompt); $('#vx').onclick = () => dlg.close(); dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
dlg.onclose = () => { const p = $('#vv'); p.pause(); p.removeAttribute('src'); p.load(); document.body.append($('#toast')); };
$('#one').innerHTML = D.skills.filter(s => s.zip).map(s => `<li><span><b>${esc(s.name)}</b>${esc(s.line)}</span><a class="btn w" href="${s.zip}" download aria-label="Download ${esc(s.name)}">Download</a></li>`).join('');

/* before and after */
const bav = $('#bav'), chaps = [...$('#chap').children], from = b => +b.dataset.t;
const BA = `Use the reel-motion-graphics skill. Edit my clip [my-clip.mp4] into a vertical 1080 by 1920 paper notebook style reel. Keep my footage, my words and my voice.

1. Cut me out of the background and put a thin white sticker outline around me. Place me in front of a light grey paper wall with strips of yellow tape.
2. Behind me, handwrite [Edited by Claude.] at the top left, with the last word in blue, a yellow underline and a small blue crown.
3. Pin a spiral notepad at the top right with the title [What Claude did] and four lines: [Cut-out, Notes, Captions, Sound]. Tick each line in green when I reach that point.
4. Add a black and white polaroid of me at the lower left with the note [same clip], a blue [NEW LOOK] tag, a small red sound wave, and a black [STAY TUNED] tag near the end.
5. Put captions at the bottom in a tall, bold, narrow white font. Show a few words at a time, exactly when I say them, and put the key words on a yellow block.
6. Clean up my voice, keep any music well below it, and add soft paper and pen sounds when things appear.
7. Bring items in one at a time on my words. Never cover my face.

Then make a before and after version: show the untouched clip in black and white on a rounded card marked NO EDIT, tear it away like paper, and show the finished edit on a card marked FINAL. End by pulling the layers apart in 3D and naming each one.

Check still frames for spelling, timing and covered faces before you finish.`;
chaps.forEach(b => b.onclick = () => { bav.currentTime = from(b); bav.play().catch(() => {}); });
bav.ontimeupdate = () => { const t = bav.currentTime, now = t < 16.45 ? chaps.filter(b => t >= from(b) - .15).pop() : null; for (const b of chaps) b.setAttribute('aria-pressed', b === now); };
$('#bap').onclick = () => copy(BA);
let paused = false; bav.onpause = () => { if (seen) paused = true; }; let seen = false;
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) bav.pause(); else if (!still && !paused) bav.play().catch(() => {}); }, { threshold: .25 }).observe(bav);

/* same style, your clip */
const ref = $('#ref'), refname = $('#refname'), mine = $('#mine'), file = v => v.video.split('/').pop();
ref.innerHTML = '<option value="">My own video</option>' + V.map((v, i) => `<option value="${i}">${esc(v.name)}</option>`).join('');
function message() {
  const v = V[ref.value], a = v ? file(v) : refname.value.trim() || 'finished-video.mp4', b = mine.value.trim() || 'my-clip.mp4';
  refname.hidden = !!v; $('#refdl').hidden = !v; if (v) $('#refdl').href = encodeURI(v.video);
  $('#refpic').innerHTML = v?.poster ? `<img src="${esc(encodeURI(v.poster))}" alt="">` : '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="20" y="4" width="60" height="92" rx="10" fill="#2749e6"/><path d="M30 60h40v9H30zM38 74h24v7H38z" fill="#ffd21f"/><circle cx="50" cy="32" r="13" fill="#fff"/><path d="M28 56q22-20 44 0z" fill="#fff"/></svg>';
  $('#msg').textContent = `Use reelfx. Edit "${b}" in the same style as "${a}". I want the same template, layout, captions, effects and pace.

1. Study "${a}" first. Extract frames with ffmpeg at every cut and at least twice a second, and look at them. Write down the frame shape, layout, fonts, colours, caption style and timing, zooms, transitions, effects, music and sounds.
2. Choose the reelfx look that is closest. Then change its settings or code until it matches your notes.
3. Use only my footage, words and voice from "${b}". Do not reuse people, logos, footage or music from "${a}".
4. Make a 5 second test first. Put its frames next to frames from "${a}", list what is different and fix it.
5. Then make the full video in the same frame shape and tell me what could not be matched.${v?.prompt ? `\n\nNotes on the style of "${a}":\n${v.prompt}` : ''}`;
}
ref.onchange = refname.oninput = mine.oninput = message; message(); $('#msgc').onclick = () => copy($('#msg').textContent, 'Message');
for (const b of document.querySelectorAll('.cmd button')) { const c = b.previousElementSibling.textContent; b.setAttribute('aria-label', 'Copy ' + c); b.onclick = () => copy(c, 'Command'); }
}
