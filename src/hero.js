import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const cv = document.getElementById('kit'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let r; try { r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: location.hash === '#still' }); } catch { r = null; }
if (r) {
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = .95;
  const s = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60), g = new T.Group(); s.add(g);
  const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .42;
  const key = new T.DirectionalLight('#fff', 2.5); key.position.set(-5, 7, 9); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5;
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7 }); s.add(key);
  const plastic = c => new T.MeshPhysicalMaterial({ color: c, roughness: .34, clearcoat: .7, clearcoatRoughness: .25 });
  const base = plastic('#2348ff'), hot = ['#ffd21f', '#ff4f38', '#ffffff', '#ff8fbd'];
  const S = f => { const p = new T.Shape(); f(p); return p; };
  const poly = pts => S(p => { pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); });
  const round = (w, h, q) => S(p => { const x = -w / 2, y = -h / 2; p.moveTo(x + q, y); p.lineTo(x + w - q, y); p.absarc(x + w - q, y + q, q, -Math.PI / 2, 0); p.lineTo(x + w, y + h - q); p.absarc(x + w - q, y + h - q, q, 0, Math.PI / 2); p.lineTo(x + q, y + h); p.absarc(x + q, y + h - q, q, Math.PI / 2, Math.PI); p.lineTo(x, y + q); p.absarc(x + q, y + q, q, Math.PI, Math.PI * 1.5); });
  const ring = (R, q) => S(p => { p.absarc(0, 0, R, 0, Math.PI * 2); const h = new T.Path(); h.absarc(0, 0, q, 0, Math.PI * 2, true); p.holes.push(h); });
  const ex = (sh, d = .34) => { const e = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: .055, bevelThickness: .07, bevelSegments: 5, curveSegments: 36 }); e.translate(0, 0, -d / 2); return e; };
  const at = (o, x, y, z = 0) => (o.translate(x, y, z), o);
  const chev = d => poly([[-.32 * d, 0], [.2 * d, .55], [.42 * d, .36], [.07 * d, 0], [.42 * d, -.36], [.2 * d, -.55]].map(p => p));
  const star = poly([...Array(10)].map((_, i) => { const a = i * Math.PI / 5 + Math.PI / 2, q = i % 2 ? .3 : .64; return [Math.cos(a) * q, Math.sin(a) * q]; }));
  const heart = S(p => { p.moveTo(0, -.56); p.bezierCurveTo(-.95, .08, -.6, .72, -.05, .32); p.lineTo(.05, .32); p.bezierCurveTo(.6, .72, .95, .08, 0, -.56); });
  const gear = S(p => { for (let i = 0; i < 32; i++) { const a = (i + .5) * Math.PI / 16, q = (i >> 1) % 2 ? .47 : .64; p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } p.closePath(); const h = new T.Path(); h.absarc(0, 0, .2, 0, Math.PI * 2, true); p.holes.push(h); });
  const kits = [
    [ex(poly([[-.38, .6], [-.38, -.42], [-.13, -.2], [.05, -.6], [.25, -.51], [.08, -.12], [.42, -.1]]))],
    [ex(round(1.5, .72, .35), .16), at(new T.SphereGeometry(.27, 40, 28), .36, 0, .16)],
    [ex(poly([[-.4, .56], [-.4, -.56], [.56, 0]]))],
    [at(ex(chev(1)), -.42, 0), at(ex(chev(-1)), .42, 0)],
    [ex(gear)], [ex(heart)],
    [ex(round(1.62, .62, .14), .2), at(ex(round(.9, .11, .05), .1), -.18, 0, .16), at(ex(ring(.13, .06), .1), .56, 0, .16)],
    [ex(star)],
    [ex(round(1.45, 1.05, .12), .14), at(ex(round(1.2, .1, .04), .08), 0, .36, .13), at(ex(round(.52, .52, .06), .08), -.34, -.12, .13), at(ex(round(.5, .1, .04), .08), .34, .06, .13), at(ex(round(.5, .1, .04), .08), .34, -.22, .13)],
    [ex(ring(.6, .4), .26)],
    [ex(round(1.5, .13, .06), .16), at(new T.CylinderGeometry(.26, .26, .34, 40).rotateX(Math.PI / 2), .22, 0, 0)],
    [ex(round(.42, .95, .05), .16), at(ex(round(.42, .65, .05), .16), -.52, -.15), at(ex(round(.42, .42, .05), .16), .52, -.265)]];
  const CX = 2.25, CY = 1.75, W = CX * 3, H = CY * 4, R = .11;
  const rod = (x1, y1, x2, y2, q = R) => { const L = Math.hypot(x2 - x1, y2 - y1), m = new T.Mesh(new T.CapsuleGeometry(q, L, 8, 20), base); m.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); m.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2; m.castShadow = m.receiveShadow = true; g.add(m); };
  for (let i = 0; i <= 3; i++) rod(-W / 2 + i * CX, -H / 2, -W / 2 + i * CX, H / 2, i % 3 ? .075 : .14);
  for (const y of [-H / 2, 0, H / 2]) rod(-W / 2, y, W / 2, y, y ? .14 : .075);
  const parts = kits.map((geos, i) => {
    const x = -W / 2 + CX * (i % 3 + .5), y = H / 2 - CY * ((i / 3 | 0) + .5), o = new T.Group(), mat = plastic('#2348ff');
    for (const e of geos) { const m = new T.Mesh(e, mat); m.castShadow = m.receiveShadow = true; m.userData.i = i; o.add(m); }
    o.position.set(x, y, 0); g.add(o); rod(x - CX / 2, y, x - .36, y, .045); rod(x + .36, y, x + CX / 2, y, .045);
    return { o, mat, x, y, v: new T.Vector3(), w: new T.Vector3(), free: 0, col: new T.Color('#2348ff') };
  });
  const blue = new T.Color('#2348ff'); let hi = 0;
  const snap = i => { const p = parts[i]; if (p.free) return; p.free = 1e-3; p.v.set((Math.random() - .5) * 1.6, 2.4 + Math.random(), 4.2); p.w.set(Math.random() * 5 - 2, Math.random() * 6 - 3, Math.random() * 3 - 1.5); p.col.set(hot[hi++ % 4]); p.mat.color.copy(p.col); };
  const ray = new T.Raycaster(), pt = new T.Vector2(); let mx = 0, my = 0, ax = 0, ay = 0, over = -1, seen = true, last = 0, idle = 1.6;
  const hit = e => { const b = cv.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); ray.setFromCamera(pt, cam); return ray.intersectObjects(parts.filter(p => !p.free).map(p => p.o), true)[0]?.object.userData.i ?? -1; };
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  cv.addEventListener('pointermove', e => { over = hit(e); cv.style.cursor = over < 0 ? '' : 'pointer'; }); cv.addEventListener('pointerleave', () => over = -1);
  cv.addEventListener('click', e => { const i = hit(e); if (i >= 0) { snap(i); idle = 5; } });
  const size = () => { const w = cv.clientWidth, h = cv.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio, 1.75)); r.setSize(w, h, false); cam.aspect = w / h; cam.position.z = Math.max(16.2, 14.6 / cam.aspect); cam.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(cv); size(); new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(cv);
  const frame = t => {
    requestAnimationFrame(frame); if (!seen) { last = t; return; } const dt = Math.min(.033, (t - last) / 1000); last = t;
    ax += (mx - ax) * .05; ay += (my - ay) * .05; const q = still ? 0 : t / 1000;
    g.rotation.set(-.2 + ay * .3 + Math.sin(q * .5) * .03, -.42 + ax * .55 + Math.sin(q * .38) * .06, .07);
    if (!still && location.hash !== '#still' && (idle -= dt) < 0) { idle = 2.6; snap(Math.random() * 12 | 0); }
    parts.forEach((p, i) => {
      if (p.free) { p.free += dt; p.v.y -= 7.5 * dt; p.o.position.addScaledVector(p.v, dt); p.o.rotation.x += p.w.x * dt; p.o.rotation.y += p.w.y * dt; p.o.rotation.z += p.w.z * dt;
        if (p.free > 3) { p.free = 0; p.o.position.set(p.x, p.y, 0); p.o.rotation.set(0, 0, 0); p.o.scale.setScalar(.01); p.mat.color.copy(blue); } }
      else { const z = over === i ? .35 : 0; p.o.position.z += (z - p.o.position.z) * .15; const k = p.o.scale.x; p.o.scale.setScalar(k + (1 - k) * .1); } });
    r.render(s, cam); if (!cv.dataset.on) { cv.dataset.on = 1; document.documentElement.classList.add('kit-on'); } };
  requestAnimationFrame(frame);
}
