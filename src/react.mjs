// Turns a template into one real React component: JSX markup, scoped CSS, and its behaviour in an effect that cleans up.
import { parse } from 'parse5';
import postcss from 'postcss';
const VOID = /^(input|br|img|hr|meta|link|source)$/, NAMES = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', maxlength: 'maxLength', minlength: 'minLength', autocomplete: 'autoComplete', autofocus: 'autoFocus', spellcheck: 'spellCheck', readonly: 'readOnly', inputmode: 'inputMode', novalidate: 'noValidate', enterkeyhint: 'enterKeyHint', autocapitalize: 'autoCapitalize', playsinline: 'playsInline', 'xlink:href': 'xlinkHref' };
const camel = s => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase()), q = JSON.stringify;
const style = v => '{{' + v.split(';').filter(x => x.trim()).map(x => { const i = x.indexOf(':'), k = x.slice(0, i).trim(); return `${k.startsWith('--') ? q(k) : camel(k)}: ${q(x.slice(i + 1).trim())}`; }).join(', ') + '}}';
function attr({ name, value, prefix }, tag) {
  if (prefix) name = `${prefix}:${name}`;
  if (name === 'style') return `style=${style(value)}`;
  if (tag === 'input' && name === 'value') return `defaultValue=${q(value)}`;
  if (tag === 'input' && name === 'checked') return 'defaultChecked';
  if (tag === 'textarea' && name === 'value') name = 'defaultValue';
  const n = NAMES[name] ?? (/^(aria|data)-/.test(name) ? name : camel(name));
  if (value === '' && /^(required|disabled|hidden|open|autoFocus|noValidate|readOnly|multiple|muted|loop|playsInline)$/.test(n)) return n;
  return /["\\\n{]/.test(value) ? `${n}={${q(value)}}` : `${n}="${value.replace(/&/g, '&amp;')}"`;
}
function jsx(n) {
  if (n.nodeName === '#comment' || n.tagName === 'script' || n.tagName === 'style') return '';
  if (n.nodeName === '#text') { const t = n.value; if (!t.trim()) return !t || t.includes('\n') ? '' : "{' '}"; const s = t.replace(/\s+/g, ' '); return s === s.trim() && !/[{}<>&]/.test(s) ? s : `{${q(s)}}`; }
  const a = n.attrs.map(x => ' ' + attr(x, n.tagName)).join('');
  return VOID.test(n.tagName) || !n.childNodes.length ? `<${n.tagName}${a} />` : `<${n.tagName}${a}>${n.childNodes.map(jsx).join('')}</${n.tagName}>`;
}
function scope(css, c) {
  const root = postcss.parse(css);
  root.walkRules(r => {
    if (r.parent.type === 'atrule' && /keyframes$/.test(r.parent.name)) return;
    const page = r.selectors.every(s => /^(html|body|:root)$/.test(s));
    r.selectors = [...new Set(r.selectors.flatMap(s => s === '*' ? [c, `${c} *`] : /^(html|body|:root)(?![\w-])/.test(s) ? [s.replace(/^(html\s+body|html|body|:root)/, c)] : [`${c} ${s}`]))];
    if (page) r.walkDecls('height', d => { if (d.value === '100%') d.value = '100vh'; });
  });
  return root.toString();
}
// Every word a visitor can read in the page's own markup, for the prompt.
export function words(src) {
  const out = [], see = n => { if (/^(script|style|title|head)$/.test(n.tagName)) return; for (const a of n.attrs ?? []) if (a.name === 'placeholder' || (a.name === 'value' && n.tagName === 'input' && !n.attrs.some(b => b.name === 'type'))) out.push(a.value); if (n.nodeName === '#text' && n.value.trim()) out.push(n.value.replace(/\s+/g, ' ').trim()); n.childNodes?.forEach(see); };
  see(parse(src)); return [...new Set(out)];
}
export function toReact(t, name) {
  const doc = parse(t.src), html = doc.childNodes.find(n => n.tagName === 'html'), body = html.childNodes.find(n => n.tagName === 'body'), c = `sprue-${t.id}`;
  const own = body.attrs.filter(a => a.name !== 'class').map(a => ' ' + attr(a, 'div')).join(''), cls = [c, body.attrs.find(a => a.name === 'class')?.value].filter(Boolean).join(' ');
  const full = /html,\s*body\s*\{[^}]*height:\s*100%/.test(t.css);
  const css = scope(t.css, '.' + c) + (full ? `\n.${c}{position:relative;transform:translateZ(0)}` : '');
  const js = t.js.replace(/\bdocument\.body\b/g, 'host').replace(/\bdocument\.getElementById\((['"])/g, 'host.querySelector($1#').replace(/\bdocument\.getElementById\(/g, "host.querySelector('#' + ").replace(/\bdocument\.(querySelector(All)?)\b/g, 'host.$1');
  const has = w => new RegExp(`(?<![.\\w])${w}\\b`).test(js), tools = [];
  if (has('requestAnimationFrame')) tools.push(`let frame = 0;\nconst frames = new Set();\nconst requestAnimationFrame = fn => { const id = window.requestAnimationFrame(t => { frames.delete(id); fn(t); }); frames.add(id); return id; };\ncleanups.push(() => frames.forEach(id => cancelAnimationFrame(id)));`.replace('let frame = 0;\n', ''));
  if (has('setTimeout')) tools.push(`const setTimeout = (fn, ms) => { const id = window.setTimeout(fn, ms); cleanups.push(() => clearTimeout(id)); return id; };`);
  if (has('setInterval')) tools.push(`const setInterval = (fn, ms) => { const id = window.setInterval(fn, ms); cleanups.push(() => clearInterval(id)); return id; };`);
  if (has('addEventListener')) tools.push(`const addEventListener = (type, fn, options) => { window.addEventListener(type, fn, options); cleanups.push(() => window.removeEventListener(type, fn, options)); };`);
  if (has('AudioContext')) tools.push(`class AudioContext extends window.AudioContext { constructor() { super(); cleanups.push(() => this.close()); } }`);
  return `'use client';
// ${t.name}: a full-page React component. No packages needed besides React.
// Use it like this: <${name} />
import { useEffect, useRef } from 'react';

const css = \`
${css.replace(/[\\`]|\$\{/g, m => '\\' + m)}
\`;

export default function ${name}() {
  const ref = useRef(null);

  useEffect(() => {
    const host = ref.current;
    const markup = host.innerHTML;
    // Everything started below is stopped again when the component unmounts.
    const cleanups = [() => { host.innerHTML = markup; host.removeAttribute('style'); }];
    ${tools.join('\n')}

    ${js}

    return () => cleanups.reverse().forEach(fn => fn());
  }, []);

  return (<>
    <style dangerouslySetInnerHTML={{ __html: css }} />
    <div ref={ref} className="${cls}"${own}>${body.childNodes.map(jsx).join('')}</div>
  </>);
}
`;
}
