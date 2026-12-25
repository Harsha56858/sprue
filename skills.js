{
const D = window.SPRUE, $ = q => document.querySelector(q), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), gh = 'https://github.com/';
let tt; const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1900); };
async function copy(text) { try { await navigator.clipboard.writeText(text); } catch { const a = document.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); if (!ok) return toast('Copying is blocked here. Select the text instead.'); } toast('Command copied'); }
const looks = D.skills.filter(s => /^reelfx-/.test(s.id));
$('#rlist').innerHTML = D.repos.map(r => `<article class="repo" id="${r.id}" style="--rc:${r.c};--rt:${r.t}"><div class="tag"><h2>${esc(r.name)}</h2><p>By ${esc(r.by)}</p><p class="lic">Licence: ${esc(r.licence)}${r.warn ? `<b>${esc(r.warn)}</b>` : ''}</p></div>
<div class="does"><p>${esc(r.line)}</p><div class="row"><a class="btn k" href="${gh}${r.repo}${r.path ? '/' + r.path : ''}" target="_blank" rel="noopener">Open repo on GitHub</a><a class="btn w" href="${gh}${r.repo}/archive/HEAD.zip">Download zip</a></div>
${r.cmd ? `<p class="where">${esc(r.where)}</p>${r.cmd.map(c => `<div class="cmd"><code>${esc(c)}</code><button class="btn y" aria-label="Copy ${esc(c)}">Copy</button></div>`).join('')}` : ''}
${r.looks ? `<details><summary>See all ${looks.length} skills in this repo</summary><ul>${looks.map(s => `<li><a href="${gh}${r.repo}/tree/HEAD/skills/${s.id}" target="_blank" rel="noopener">${esc(s.name)}</a>${esc(s.line)}</li>`).join('')}</ul></details>` : ''}</div></article>`).join('');
$('#olist').innerHTML = D.skills.filter(s => s.zip).map(s => `<div><h3>${esc(s.name)}</h3><p>${esc(s.line)}</p><a class="btn w" href="${s.zip}" download aria-label="Download ${esc(s.name)}">Download</a></div>`).join('');
$('#alist').innerHTML = [['PhotoCraft', 'Photos and layers'], ['VectorCraft', 'Vector drawing'], ['FigCraft', 'Interface design'], ['FilmCraft', 'Video editing'], ['EffectCraft', 'Motion graphics'], ['LightCraft', 'Raw photo editing'], ['PdfCraft', 'PDF editing']].map(([n, d]) => `<li><a href="${gh}storytold/${n.toLowerCase()}" target="_blank" rel="noopener"><b>${n}</b><span>${d}</span><i>Open repo</i></a></li>`).join('');
$('#rlist').onclick = e => { const b = e.target.closest('.cmd button'); if (b) copy(b.previousElementSibling.textContent); };
}
