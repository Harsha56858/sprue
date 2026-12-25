// Puts everything in one place: reads templates, skills, data and videos, writes site.data.js, hero.js and downloads/.
import { readFileSync as rd, writeFileSync as wr, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { crc32, deflateRawSync } from 'node:zlib';
import { build } from 'esbuild';
import { format } from 'prettier';
import { toReact, words } from './src/react.mjs';
const json = f => JSON.parse(rd(`data/${f}.json`, 'utf8')), nice = s => (s = s.replace(/[-_]+/g, ' ').trim(), s[0].toUpperCase() + s.slice(1));
const VID = /\.(mp4|webm|mov|m4v)$/i, vids = d => existsSync(`videos/${d}`) ? Object.fromEntries(readdirSync(`videos/${d}`).filter(f => VID.test(f)).map(f => [f.replace(VID, ''), `videos/${d}/${f}`])) : {};
const note = (d, id) => existsSync(`videos/${d}/${id}.txt`) ? rd(`videos/${d}/${id}.txt`, 'utf8').trim() : '';
function zip(files) { const parts = [], dir = []; let at = 0;
  for (const [name, buf] of files) { const n = Buffer.from(name), z = deflateRawSync(buf), h = Buffer.alloc(30), c = Buffer.alloc(46), crc = crc32(buf);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x800, 6); h.writeUInt16LE(8, 8); h.writeUInt16LE(33, 12); h.writeUInt32LE(crc, 14); h.writeUInt32LE(z.length, 18); h.writeUInt32LE(buf.length, 22); h.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); h.copy(c, 6, 4, 30); c.writeUInt32LE(at, 42); parts.push(h, n, z); dir.push(c, n); at += 30 + n.length + z.length; }
  const d = Buffer.concat(dir), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(d.length, 12); e.writeUInt32LE(at, 16); return Buffer.concat([...parts, d, e]); }
mkdirSync('downloads', { recursive: true });
const merge = (list, d, extra) => { const v = vids(d), known = new Set(list.map(x => x.id)); for (const x of list) if (v[x.id]) x.video = v[x.id]; const add = Object.keys(v).filter(k => !known.has(k)).map(k => ({ id: k, name: nice(k), video: v[k], ...extra, prompt: note(d, k) })); const all = [...add, ...list]; for (const x of all) if (existsSync(`videos/${d}/${x.id}.jpg`)) x.poster = `videos/${d}/${x.id}.jpg`; return all; };
const ui = json('templates').map(t => ({ ...t, code: rd(`templates/${t.id}.html`, 'utf8') }));
// Each template also ships as separate files: index.html, style.css, script.js, a real React component and its prompt.
const pascal = s => s.replace(/(^|[^a-z]+)([a-z])/gi, (_, a, b) => b.toUpperCase()), P = { printWidth: 110, singleQuote: true }, B = Buffer.from;
const EXACT = 'Rebuild the interface below in my project so that it looks and behaves exactly the same. The source code at the end is the truth: keep its colours, sizes, wording, drawings, timing and numbers. Change only what my project needs, such as the framework, file names or real data, and ask me before you change the design.';
const exact = t => `${EXACT}\n\n# ${t.name}\n\n${t.prompt.split('\n\nExact styling.')[0]}\n\n# Source code\n\n${t.code.trim()}`;
const HOW = n => `To see and edit the code
  1. Unzip this folder.
  2. Open the whole folder in VS Code (File > Open Folder), or right-click a file and choose Open with > Notepad.
  Double-clicking index.html runs the design in your browser. It does not show the code.

What is inside
  index.html   the page structure
  style.css    the styling
  script.js    the behaviour
  react/${n}.jsx   the same design as a React component
  PROMPT.txt   the prompt to rebuild it with an AI
  The other .html file holds everything in one file.
`.replace(/\n/g, '\r\n');
for (const t of ui) {
  t.src = t.code; const one = re => { const m = t.src.match(re); if (m?.length !== 1) throw Error(`${t.id}: a template needs exactly one <style> and one <script>`); return m[0]; };
  const st = one(/<style>[\s\S]*?<\/style>/g), sc = one(/<script>[\s\S]*?<\/script>/g);
  t.css = await format(st.slice(7, -8), { ...P, parser: 'css' }); t.js = await format(sc.slice(8, -9), { ...P, parser: 'babel' });
  t.html = t.src.replace(st, () => '<link rel="stylesheet" href="style.css">').replace(sc, () => '<script src="script.js"></script>');
  t.code = t.src.replace(st, () => `<style>\n${t.css}</style>`).replace(sc, () => `<script>\n${t.js}</script>`);
  const name = pascal(t.name); t.react = await format(toReact(t, name), { ...P, parser: 'babel' });
  const say = words(t.src);
  t.prompt = `${t.prompt}\n\nExact behaviour\n${t.motion.map(m => '- ' + m).join('\n')}${say.length ? `\n\nExact words on the page\n${say.map(w => '- ' + w).join('\n')}` : ''}\n\nExact styling. Use this CSS as it is, with matching ids and classes.\n\n${t.css.trim()}`;
  delete t.motion;
  t.zip = `downloads/${t.id}.zip`; const d = t.id;
  wr(t.zip, zip([[`${d}/index.html`, B(t.html)], [`${d}/style.css`, B(t.css)], [`${d}/script.js`, B(t.js)], [`${d}/${d}.html`, B(t.code)], [`${d}/react/${name}.jsx`, B(t.react)], [`${d}/PROMPT.txt`, B(exact(t) + '\n')], [`${d}/HOW-TO-OPEN.txt`, B(HOW(name))]]));
  delete t.src;
}
const skills = merge(json('skills'), 'skills', { word: 'NEW', c: ['#2749e6', '#0a1650'], group: 'More examples', line: '' });
for (const s of skills) if (s.files) { const name = `downloads/${s.id}-skill.zip`; wr(name, zip(s.files.map(f => [`${s.id}/${f}`, rd(`skills/${s.id}/${f}`)]))); s.zip = name; }
wr('downloads/all-video-skills.zip', zip(skills.filter(s => s.files).flatMap(s => s.files.map(f => [`${s.id}/${f}`, rd(`skills/${s.id}/${f}`)]))));
for (const s of skills) if (s.group === 'Example videos') s.zip2 = 'downloads/reel-motion-graphics-skill.zip';
const anim = merge(json('animations'), 'animations', { c: ['#2749e6', '#ffd21f'], ratio: '' });
wr('downloads/all-templates.zip', zip(ui.map(t => [`sprue-templates/${t.id}.html`, Buffer.from(t.code)])));
wr('site.data.js', 'window.SPRUE=' + JSON.stringify({ EXACT, ui, skills, anim, tools: json('tools'), repos: json('repos') }).replace(/</g, '\\u003c') + ';\n');
await build({ entryPoints: ['src/hero.js'], bundle: true, minify: true, format: 'iife', outfile: 'hero.js', legalComments: 'eof', logLevel: 'error' });
const n = [...skills, ...anim].filter(x => x.video).length; console.log(`${ui.length} templates, ${skills.length} skills, ${anim.length} animations, ${n} videos found`);
