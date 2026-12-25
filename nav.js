// Phone menu, shared by every page. Without JavaScript the links stay visible.
{
const nav = document.querySelector('.nav'), links = nav.querySelector('div'), b = document.createElement('button');
links.id = 'menu'; b.className = 'burger'; b.type = 'button'; b.setAttribute('aria-controls', 'menu');
b.innerHTML = '<span>Menu</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8H21"/><path d="M3 16H21"/></svg>';
const set = on => { nav.classList.toggle('open', on); b.setAttribute('aria-expanded', on); b.firstChild.textContent = on ? 'Close' : 'Menu'; };
nav.insertBefore(b, links); nav.classList.add('js'); set(false);
b.onclick = () => set(!nav.classList.contains('open')); links.onclick = e => { if (e.target.closest('a')) set(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); b.focus(); } });
addEventListener('pointerdown', e => { if (!nav.contains(e.target)) set(false); });
}
