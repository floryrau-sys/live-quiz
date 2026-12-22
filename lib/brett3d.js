// 3D-Brett für die Spielform „Schulweg“ (three.js). Die Spielregeln stecken weiter in index.html (bwMove …),
// hier wird nur gezeichnet: api.update({figs, ev}) bekommt Stand + Ereignisse und spielt sie als Animation ab.
import { THREE, figur, Kit } from './brett3d-figuren.js';

/* ---------- Spielfeld: gleiche 49 Felder wie BWT in index.html, als sauberes Raster ---------- */
const SX = 1.6, SZ = 1.55;
const CELL = (() => { const a = [[-6.75, 7]];
  for (let i = 0; i < 10; i++) a.push([-5 + i, 7]);      // 1–10 unten
  for (let i = 1; i < 7; i++) a.push([4, 7 - i]);        // 11–16 rechts
  for (let i = 0; i < 9; i++) a.push([4 - i, 0]);        // 17–25 oben
  for (let i = 1; i < 7; i++) a.push([-4, i]);           // 26–31 links
  for (let i = 0; i < 5; i++) a.push([-2.5, 5.5 - i]);   // 32–36 innen links
  for (let i = 1; i < 6; i++) a.push([-2.5 + i, 1.5]);   // 37–41 innen oben
  for (let i = 1; i < 5; i++) a.push([2.5, 1.5 + i]);    // 42–45 innen rechts
  for (let i = 1; i < 5; i++) a.push([2.5 - i, 5.5]);    // 46–49 innen unten
  return a })();
const W = (cx, cz) => [cx * SX, (cz - 3.5) * SZ];
const TOP = .34, HOME = W(-6.75, 6.1), SCH = W(0, 3.05), YARD = W(0, 4.5);

const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647 })();
const lerp = (a, b, t) => a + (b - a) * t, cl = t => Math.max(0, Math.min(1, t)), ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;

function rbox(w, d, h, r, bev = .05) { // Kachel mit runden Ecken, Oberkante bei y=h
  const s = new THREE.Shape(), x = w / 2 - bev, y = d / 2 - bev; r = Math.min(r, x, y);
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * bev, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 6 }); g.rotateX(-Math.PI / 2); g.translate(0, bev, 0); return g }
function rloop(w, d, r) { const c = new THREE.CurvePath(), x = w / 2, z = d / 2, L = (a, b) => c.add(new THREE.LineCurve3(new THREE.Vector3(a[0], 0, a[1]), new THREE.Vector3(b[0], 0, b[1]))), Q = (a, m, b) => c.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(a[0], 0, a[1]), new THREE.Vector3(m[0], 0, m[1]), new THREE.Vector3(b[0], 0, b[1])));
  L([-x + r, -z], [x - r, -z]); Q([x - r, -z], [x, -z], [x, -z + r]); L([x, -z + r], [x, z - r]); Q([x, z - r], [x, z], [x - r, z]); L([x - r, z], [-x + r, z]); Q([-x + r, z], [-x, z], [-x, z - r]); L([-x, z - r], [-x, -z + r]); Q([-x, -z + r], [-x, -z], [-x + r, -z]); return c }
function tex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
const FONT = () => (getComputedStyle(document.documentElement).getPropertyValue('--h') || 'sans-serif').trim();

function scooterPath(x, s) { // Roller von der Seite, 100×100
  x.save(); x.scale(s, s); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#14122e'; x.lineWidth = 9;
  x.beginPath(); x.moveTo(20, 78); x.lineTo(66, 78); x.lineTo(80, 26); x.moveTo(66, 22); x.lineTo(90, 30); x.stroke();
  x.fillStyle = '#14122e';[[18, 82], [72, 82]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 12, 0, 7); x.fill() }); x.fillStyle = '#ff4fd8';[[18, 82], [72, 82]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill() }); x.restore() }
function tileTex(k) { const F = FONT(); return tex(256, 256, (x) => { x.clearRect(0, 0, 256, 256); x.textAlign = 'center'; x.textBaseline = 'middle';
  if (k === '') { x.font = `900 italic 190px ${F}`; x.fillStyle = '#2a1f5c'; x.fillText('?', 122, 140) }
  if (k === 'r') { x.save(); x.translate(20, 14); scooterPath(x, 1.45); x.restore(); x.font = `900 italic 88px ${F}`; x.fillStyle = '#14122e'; x.fillText('+2', 190, 196) }
  if (k === 'h') { x.beginPath(); x.arc(128, 128, 88, 0, 7); x.fillStyle = '#0b7a3e'; x.fill(); x.beginPath(); x.arc(128, 128, 72, 0, 7); x.fillStyle = '#ffe11f'; x.fill(); x.fillStyle = '#0b7a3e'; x.fillRect(90, 84, 20, 88); x.fillRect(146, 84, 20, 88); x.fillRect(100, 118, 56, 20) }
  if (k === 's') { x.beginPath(); x.moveTo(128, 34); x.quadraticCurveTo(170, 62, 212, 60); x.quadraticCurveTo(214, 170, 128, 224); x.quadraticCurveTo(42, 170, 44, 60); x.quadraticCurveTo(86, 62, 128, 34); x.fillStyle = '#fff'; x.fill(); x.save(); x.clip(); x.fillStyle = '#0f8a4a'; x.fillRect(0, 0, 128, 256); x.fillStyle = '#35d07f'; x.fillRect(128, 0, 128, 256); x.restore(); x.lineWidth = 14; x.strokeStyle = '#fff'; x.stroke() } }) }
const TCOL = { '': ['#f4f1ff', '#ff9d4a'], r: ['#ffd02e', '#ff8a1f'], h: ['#2fd4f2', '#1f7fd6'], s: ['#3fd28a', '#16904f'] };

function facade(base, dark, cols, rows, o = {}) { // Hauswand mit leuchtenden Fenstern
  return tex(cols * 64, rows * 84, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
    if (o.brick) { x.fillStyle = dark; x.globalAlpha = .35; for (let r = 0; r < h / 7; r++) for (let c = -1; c < w / 16; c++) if (rnd() < .5) x.fillRect(c * 16 + (r % 2) * 8, r * 7, 15, 6); x.globalAlpha = 1 }
    for (let r = 0; r < rows; r++) { for (let c = 0; c < cols; c++) { const a = c * 64 + 17, b = r * 84 + 20, on = rnd() < .72; x.fillStyle = o.trim || '#fff3df'; x.beginPath(); x.roundRect(a - 5, b - 6, 40, 60, [o.arch ? 18 : 3, o.arch ? 18 : 3, 2, 2]); x.fill();
      const g = x.createLinearGradient(0, b, 0, b + 50); g.addColorStop(0, on ? '#fff3a8' : '#4a5a9a'); g.addColorStop(1, on ? '#ffb040' : '#26305f'); x.fillStyle = g; x.beginPath(); x.roundRect(a, b, 30, 49, [o.arch ? 14 : 1, o.arch ? 14 : 1, 0, 0]); x.fill(); x.fillStyle = o.trim || '#fff3df'; x.fillRect(a + 13, b, 4, 49); x.fillRect(a, b + 17, 30, 3) }
      x.fillStyle = o.trim || '#fff3df'; x.fillRect(0, r * 84 + 80, w, 4) } }) }

export function create(box, { T, onEvent } = {}) {
  const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NoToneMapping;
  R.domElement.className = 'b3c'; box.prepend(R.domElement);
  const lab = document.createElement('div'); lab.className = 'b3l'; box.append(lab);
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1.6, .5, 200), M = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: .5, ...o });
  const add = (g, m, x = 0, y = 0, z = 0, o = {}) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.castShadow = o.cast ?? true; e.receiveShadow = o.recv ?? true; (o.p || S).add(e); return e };
  const glow = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });

  /* Himmel, Sonne, Stadt */
  S.background = tex(16, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h);[[0, '#1a0f4a'], [.35, '#5a1f8a'], [.62, '#d83a8e'], [.8, '#ff8a4a'], [1, '#ffc46a']].forEach(([a, c]) => g.addColorStop(a, c)); x.fillStyle = g; x.fillRect(0, 0, w, h) });
  S.fog = new THREE.Fog('#4a1f7a', 34, 70);
  S.add(new THREE.HemisphereLight('#ffe3ff', '#5a35a8', 1.5));
  const sun = new THREE.DirectionalLight('#fff0dc', 1.95); sun.position.set(7, 15, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -15, right: 13, top: 11, bottom: -11, near: 2, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.radius = 4; S.add(sun);
  const rim = new THREE.DirectionalLight('#ff5ad0', .7); rim.position.set(-8, 5, -10); S.add(rim);

  // Boden: Parkwiese am Abend
  const gt = tex(1024, 1024, (x, w) => { const g = x.createRadialGradient(512, 512, 60, 512, 512, 512);[[0, '#7a3cd8'], [.3, '#5a2ab0'], [.55, '#7a2a9a'], [.8, '#c23a8a'], [1, '#ff7a5a']].forEach(([a, c]) => g.addColorStop(a, c)); x.fillStyle = g; x.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { x.fillStyle = ['#2f8f5a', '#256f5a', '#3a9a5e'][i % 3]; x.globalAlpha = .22; x.beginPath(); x.ellipse(rnd() * w, rnd() * w, 14 + rnd() * 46, 8 + rnd() * 26, rnd() * 3, 0, 7); x.fill() } x.globalAlpha = 1 });
  add(new THREE.PlaneGeometry(74, 74).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: gt, roughness: .95 }), 0, -.62, 0, { cast: false });
  const [bx0] = W(-7.9, 0), [bx1] = W(4.75, 0), bw = 9.3 * SX, bd = 8.3 * SZ;
  // Brett-Platte mit Neonrand
  const plate = add(rbox(bw, bd, .6, .9, .08), M('#1c1450', { roughness: .35 }), 0, -.6, 0);
  const homeW = 3.1 * SX, homeD = 3.6 * SZ, hx = W(-6.35, 0)[0], hz = W(0, 5.85)[1];
  add(rbox(homeW, homeD, .6, .7, .08), M('#2a1a66', { roughness: .4 }), hx, -.6, hz);
  const tube = (w, d, r, c, y, x = 0, z = 0, th = .055) => { const m = glow(c); add(new THREE.TubeGeometry(rloop(w, d, r), 140, th, 6, true), m, x, y, z, { cast: false, recv: false }); return m };
  tube(bw + .04, bd + .04, .9, '#3fe8ff', -.04); tube(homeW + .04, homeD + .04, .7, '#ff8a1f', -.04, hx, hz);
  // Rasen zwischen den Ringen und Schulhof
  const lawn = M('#2f8f4e', { roughness: .95 });
  add(rbox(6.95 * SX, 5.95 * SZ, .12, .5, .04), lawn, 0, 0, 0, { cast: false });
  add(rbox(6.1 * SX, 5.1 * SZ, .15, .5, .04), M('#1c1450', { roughness: .35 }), 0, 0, 0, { cast: false });
  tube(6.1 * SX, 5.1 * SZ, .5, '#ff4fd8', .15, 0, 0, .04); tube(6.95 * SX, 5.95 * SZ, .5, '#3fe8ff', .12, 0, 0, .035);
  add(rbox(3.98 * SX, 2.98 * SZ, .2, .3, .04), M('#d9b98c', { roughness: .9 }), 0, 0, W(0, 3.5)[1], { cast: false });

  /* Felder */
  const type = i => (T[i - 1] && T[i - 1][2]) || '', tg = rbox(SX * .92, SZ * .9, TOP, .26, .06), ig = new THREE.PlaneGeometry(1.12, 1.12).rotateX(-Math.PI / 2), TM = {}, tiles = [];
  Object.entries(TCOL).forEach(([k, [a, b]]) => TM[k] = [M(a, { roughness: .32 }), M(b, { roughness: .4 }), new THREE.MeshBasicMaterial({ map: tileTex(k), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })]);
  for (let i = 1; i <= 49; i++) { const g = new THREE.Group(), [x, z] = W(...CELL[i]), k = type(i); g.position.set(x, .02, z);
    const t = new THREE.Mesh(tg, [TM[k][0], TM[k][1]]); t.castShadow = t.receiveShadow = true; g.add(t); const ic = new THREE.Mesh(ig, TM[k][2]); ic.position.y = TOP + .004; g.add(ic); S.add(g); tiles[i] = { g, v: 0, y: 0 } }
  // Laufrichtung: rosa Pfeile an jeder 3. Kante und in den Ecken
  const cg = (() => { const s = new THREE.Shape();[[-.17, -.24], [.02, -.24], [.2, 0], [.02, .24], [-.17, .24], [.01, 0]].forEach(([a, b], i) => i ? s.lineTo(a, b) : s.moveTo(a, b)); const g = new THREE.ExtrudeGeometry(s, { depth: .06, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g })();
  const chev = []; for (let i = 0; i < 49; i++) { const a = W(...CELL[i]), b = W(...CELL[i + 1] || [0, 0]), p = W(...CELL[Math.max(0, i - 1)]); const an = Math.atan2(b[1] - a[1], b[0] - a[0]), tn = i > 1 && Math.abs(Math.sin(an - Math.atan2(a[1] - p[1], a[0] - p[0]))) > .5; if (!(tn || i % 3 === 0)) continue;
    const c = add(cg, glow('#ff4fd8'), (a[0] + b[0]) / 2, TOP + .05, (a[1] + b[1]) / 2, { cast: false, recv: false }); if (!i) c.position.x = W(-5.55, 0)[0]; c.rotation.y = -an; chev.push([c, i]) }

  /* Goetheschule: roter Backsteinbau mit Türmchen + gelber Anbau */
  const sch = new THREE.Group(); sch.position.set(SCH[0], .2, SCH[1]); sch.scale.setScalar(1.12); S.add(sch); const P = { p: sch };
  const roof = M('#33456f', { roughness: .6 }), cream = M('#fff0d8'), wall = (t, side) => { const e = new THREE.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: .22, roughness: .8 }), s = M(side); return [e, e, s, s, e, e] };
  const red = facade('#c8452f', '#8f2a20', 5, 3, { brick: 1, arch: 1 }), red2 = facade('#c8452f', '#8f2a20', 2, 3, { brick: 1, arch: 1 }), yel = facade('#f0bc4e', '#c98a2a', 3, 3, {});
  const hip = (w, d, h, ov = .1) => { const g = new THREE.CylinderGeometry(.62, 1, h, 4, 1).rotateY(Math.PI / 4); g.scale((w + ov * 2) / Math.SQRT2, 1, (d + ov * 2) / Math.SQRT2); return g };
  add(new THREE.BoxGeometry(2.7, 1.45, 1), wall(red, '#a83a28'), -1.05, .72, 0, P); add(hip(2.7, 1, .5), roof, -1.05, 1.7, 0, P); add(new THREE.BoxGeometry(2.86, .07, 1.14), cream, -1.05, 1.44, 0, P);
  add(new THREE.BoxGeometry(1.05, 1.68, 1.18), wall(red2, '#a83a28'), -1.05, .84, .06, P); add(new THREE.BoxGeometry(1.2, .07, 1.32), cream, -1.05, 1.68, .06, P);
  { const g = new THREE.CylinderGeometry(.62, .62, 1.18, 3, 1).rotateX(Math.PI / 2).rotateZ(0); const s = new THREE.Shape(); s.moveTo(-.56, 0); s.lineTo(.56, 0); s.lineTo(0, .46); add(new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: false }), [M('#c8452f'), roof], -1.05, 1.71, -.54, P); g.dispose() }
  add(new THREE.CylinderGeometry(.2, .23, .5, 8), cream, -1.05, 2.25, -.05, P); add(new THREE.SphereGeometry(.25, 14, 8, 0, 7, 0, 1.6), M('#f4f6ff', { roughness: .25 }), -1.05, 2.48, -.05, P); add(new THREE.ConeGeometry(.03, .3, 6), glow('#ffd34d'), -1.05, 2.86, -.05, P);
  add(new THREE.BoxGeometry(1.75, 1.6, 1.1), wall(yel, '#d9a03e'), 1.3, .8, -.02, P); add(hip(1.75, 1.1, .75, .08), roof, 1.3, 1.97, -.02, P); add(new THREE.BoxGeometry(1.9, .07, 1.24), cream, 1.3, 1.6, -.02, P);
  [.85, 1.75].forEach(x => { const s = new THREE.Shape(); s.moveTo(-.26, 0); s.lineTo(.26, 0); s.lineTo(.26, .28); s.lineTo(0, .58); s.lineTo(-.26, .28); add(new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false }), M('#f0bc4e'), x, 1.63, .28, P); add(new THREE.PlaneGeometry(.2, .24), glow('#ffd97a'), x, 1.83, .585, { ...P, cast: false }) });
  [-1.95, .55].forEach(x => add(new THREE.BoxGeometry(.18, .5, .18), M('#9a3a28'), x, 2, -.2, P));
  const door = add(new THREE.BoxGeometry(.42, .62, .08), M('#5a2c18'), -1.05, .31, .67, P); add(new THREE.BoxGeometry(.62, .08, .3), cream, -1.05, .04, .8, P);
  const doorGlow = add(new THREE.PlaneGeometry(.3, .5), glow('#ffe08a'), -1.05, .29, .715, { ...P, cast: false });
  // Schild „Goethe-Schule Schleiz“ + Zielbogen
  const sign = tex(1024, 200, (x, w, h) => { x.fillStyle = '#140f3a'; x.strokeStyle = '#ffd34d'; x.lineWidth = 14; x.beginPath(); x.roundRect(10, 10, w - 20, h - 20, 40); x.fill(); x.stroke(); x.font = `900 italic 92px ${FONT()}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('GOETHE-SCHULE SCHLEIZ', w / 2, h / 2 + 6, w - 90) });
  const sg = add(new THREE.PlaneGeometry(3.5, .68), new THREE.MeshBasicMaterial({ map: sign, transparent: true }), 0, .5, W(0, 4.86)[1], { cast: false, recv: false }); sg.rotation.x = -.5;
  const zt = tex(512, 160, (x, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 5; j++) { x.fillStyle = (i + j) % 2 ? '#14122e' : '#fff'; x.fillRect(i * 32, j * 32, 32, 32) } x.fillStyle = '#ffd34d'; x.beginPath(); x.roundRect(110, 18, 292, 124, 26); x.fill(); x.fillStyle = '#1b0f02'; x.font = `900 italic 100px ${FONT()}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ZIEL', w / 2, h / 2 + 6) });
  const arch = new THREE.Group(); arch.position.set(-1.18, .2, YARD[1] - .75); S.add(arch);[-.62, .62].forEach(x => add(new THREE.CylinderGeometry(.045, .045, 1.05, 8), M('#ff4fd8', { emissive: '#ff4fd8', emissiveIntensity: .5 }), x, .52, 0, { p: arch })); add(new THREE.BoxGeometry(1.34, .4, .07), [M('#14122e'), M('#14122e'), M('#14122e'), M('#14122e'), new THREE.MeshBasicMaterial({ map: zt }), M('#14122e')], 0, 1.12, 0, { p: arch });

  /* Zuhause */
  { const h = new THREE.Group(); h.position.set(hx - .1, 0, W(0, 4.75)[1]); S.add(h); const Q = { p: h };
    add(rbox(homeW * .9, homeD * .86, .06, .5, .02), M('#2f8f4e', { roughness: .95 }), .1, 0, W(0, 5.85)[1] - h.position.z, { ...Q, cast: false });
    add(new THREE.BoxGeometry(2, 1.05, 1.15), M('#ffe2ad', { roughness: .8 }), 0, .55, 0, Q); const s = new THREE.Shape(); s.moveTo(-1.25, 0); s.lineTo(1.25, 0); s.lineTo(0, 1); add(new THREE.ExtrudeGeometry(s, { depth: 1.45, bevelEnabled: false }), [M('#ffe2ad'), M('#d8402f', { roughness: .7 })], 0, 1.05, -.72, Q);
    add(new THREE.BoxGeometry(.26, .6, .26), M('#9a3a28'), .6, 1.75, -.2, Q); add(new THREE.BoxGeometry(.42, .72, .06), M('#7a3a1c'), 0, .4, .6, Q); add(new THREE.SphereGeometry(.035, 8, 6), glow('#ffd34d'), .13, .4, .65, Q);
    [-.65, .65].forEach(x => { add(new THREE.BoxGeometry(.44, .44, .05), cream, x, .62, .58, Q); add(new THREE.BoxGeometry(.34, .34, .06), glow('#ffd97a'), x, .62, .59, Q); add(new THREE.BoxGeometry(.03, .34, .07), cream, x, .62, .6, Q) }); add(new THREE.CylinderGeometry(.19, .19, .05, 20).rotateX(Math.PI / 2), glow('#ffd97a'), 0, 1.45, .76, Q);
    const t = tex(512, 128, (x, w) => { x.fillStyle = '#140f3a'; x.strokeStyle = '#ff8a1f'; x.lineWidth = 10; x.beginPath(); x.roundRect(6, 6, w - 12, 116, 30); x.fill(); x.stroke(); x.font = `900 italic 66px ${FONT()}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffb14a'; x.fillText('START ZUHAUSE', w / 2, 68, w - 50) });
    const e = add(new THREE.PlaneGeometry(2.7, .68), new THREE.MeshBasicMaterial({ map: t, transparent: true }), .1, .2, W(0, 7.53)[1] - h.position.z, { ...Q, cast: false, recv: false }); e.rotation.x = -.75 }

  const road = new THREE.CatmullRomCurve3([[-7.9, -8.3], [8.9, -8.3], [9.4, 0], [9.4, 7.6], [9.4, 14], [-20, 14], [-20, 2], [-11, 1.2], [-8.7, -2]].map(([x, z]) => new THREE.Vector3(x, -.6, z)), true, 'catmullrom', .25);
  const RP = road.getSpacedPoints(120), nearRoad = (x, z, d = 1.5) => RP.some(p => Math.hypot(p.x - x, p.z - z) < d);
  const HOUSE = [[-11.6, -5.2, '#ffe2ad', '#d8402f'], [-14.6, -3.4, '#a8d8ff', '#5a3ec9'], [-12.6, -8.6, '#ffb8d2', '#8a2a6a'], [-6.2, -10.8, '#fff0d8', '#16908a'], [-1.4, -11, '#ffd0a0', '#c9491f'], [3.6, -10.9, '#c9f0d0', '#3b5ae7'], [8.2, -10.8, '#ffe2ad', '#8a2a6a'], [12, -7.2, '#ffb8d2', '#3a2a8a'], [12.2, -3, '#a8d8ff', '#d8402f'], [12.1, 1.6, '#fff0d8', '#16908a'], [12.3, 5.8, '#ffd0a0', '#5a3ec9']];
  const rg = (() => { const s = new THREE.Shape(); s.moveTo(-1.15, 0); s.lineTo(1.15, 0); s.lineTo(0, .95); const g = new THREE.ExtrudeGeometry(s, { depth: 1.7, bevelEnabled: false }); g.translate(0, 0, -.85); return g })();

  /* Bäume, Laternen, Haltestellen, Skyline */
  const tk = new Kit(), leaf = ['#2fa35a', '#46bf5f', '#ffb23e', '#1f8a55'];
  const baum = (x, z, s, y = .1) => { const c = leaf[Math.floor(rnd() * 4)]; tk.add('k', '#6b3f22', [x, y + .3 * s, z], [.09 * s, .6 * s, .09 * s]); tk.add('s2', c, [x, y + .85 * s, z], [.42 * s, .44 * s, .42 * s]).add('s2', c, [x + .22 * s, y + .66 * s, z + .1 * s], .28 * s).add('s2', c, [x - .22 * s, y + .7 * s, z + .05 * s], .3 * s) };
  const busch = (x, z, s, y = .1) => tk.add('s2', leaf[Math.floor(rnd() * 4)], [x, y + .12 * s, z], [.26 * s, .22 * s, .26 * s]);
  [-3.27, 3.27].forEach(cx => { for (let c = .8; c < 6.4; c += .62) { const [x, z] = W(cx, c); rnd() < .45 ? baum(x, z, .7 + rnd() * .25) : busch(x, z, 1 + rnd() * .5) } });
  for (let c = -3; c < 3.1; c += .55) { let [x, z] = W(c, .74); busch(x, z, .8 + rnd() * .4);[x, z] = W(c, 6.26); busch(x, z, .7 + rnd() * .4) }
  [[-1.75, 4.2], [1.75, 4.2], [1.75, 4.8], [-1.75, 4.8]].forEach(([a, b]) => { const [x, z] = W(a, b); baum(x, z, .6, .2) });
  for (let i = 0; i < 190; i++) { const a = rnd() * 7, r = 11 + rnd() * 13, x = Math.cos(a) * r * 1.15, z = Math.sin(a) * r * .8; if (Math.abs(x) < bw / 2 + .8 && Math.abs(z) < bd / 2 + .8 || (Math.abs(x - hx) < homeW / 2 + .7 && Math.abs(z - hz) < homeD / 2 + .7) || z > 9 || nearRoad(x, z) || HOUSE.some(([a, b]) => Math.abs(a - x) < 1.9 && Math.abs(b - z) < 1.7)) continue; baum(x, z, .8 + rnd() * .8, -.6) }
  HOUSE.forEach(([x, z, c, d], i) => { const y = -.6, k = tk; k.add('b', c, [x, y + .65, z], [1.9, 1.3, 1.4]).add(rg, d, [x, y + 1.3, z], 1).add('b', '#6b3f22', [x - .4, y + .36, z + .71], [.34, .7, .05]).add('b', '#8a3a4a', [x + .55, y + 2, z - .1], [.22, .6, .22]) });
  { const g = new Kit(); HOUSE.forEach(([x, z]) => [[.25, .72], [.68, .72], [-.4, 1.05]].forEach(([a, b]) => g.add('b', '#ffd97a', [x + a, -.6 + b, z + .71], [.27, b > 1 ? .2 : .34, .05]))); [-6.6, -2.6, 1.4, 5.4].forEach(x => { tk.add('z', '#2a1f5c', [x, .1, -7.35], [.04, 1.4, .04]); g.add('s2', '#ffe9a8', [x, .85, -7.35], .13) }); [-4.4, -.4, 3.6].forEach(z => { tk.add('z', '#2a1f5c', [8.45, .1, z], [.04, 1.4, .04]); g.add('s2', '#ffe9a8', [8.45, .85, z], .13) }); add(g.geo(), new THREE.MeshBasicMaterial({ vertexColors: true }), 0, 0, 0, { cast: false, recv: false }) }
  for (let i = 1; i <= 49; i++) if (type(i) === 'h') { // Haltestellenschild neben dem Feld
    const [x, z] = W(...CELL[i]), px = x + (i < 32 && i !== 7 && i !== 20 ? 0 : SX * .4), pz = z - SZ * .4; tk.add('z', '#e8ecff', [px, .85, pz], [.028, 1.1, .028]).add('z', '#0b7a3e', [px, 1.45, pz], [.19, .04, .19], [Math.PI / 2, 0, 0]).add('z', '#ffe11f', [px, 1.45, pz + .012], [.15, .04, .15], [Math.PI / 2, 0, 0]);[-.05, .05].forEach(q => tk.add('b', '#0b7a3e', [px + q, 1.45, pz + .035], [.03, .15, .02])); tk.add('b', '#0b7a3e', [px, 1.45, pz + .035], [.09, .03, .02]) }
  const deco = add(tk.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8 }));
  { const wt = tex(128, 256, (x, w, h) => { x.fillStyle = '#241552'; x.fillRect(0, 0, w, h); for (let r = 0; r < 20; r++) for (let c = 0; c < 9; c++) if (rnd() < .45) { x.fillStyle = ['#ffd97a', '#ff8ad8', '#7ae8ff'][Math.floor(rnd() * 3)]; x.fillRect(6 + c * 13, 6 + r * 12.5, 7, 7) } }), m = new THREE.MeshBasicMaterial({ map: wt, fog: true });
    for (let i = 0; i < 26; i++) { const h = 3 + rnd() * 8, w = 1.6 + rnd() * 1.6; add(new THREE.BoxGeometry(w, h, w), m, -27 + i * 2.2 + rnd(), h / 2 - 1.2, -19 - rnd() * 7, { cast: false, recv: false }) } }
  /* Schulbus fährt außen herum */
  const bus = new THREE.Group(); { const k = new Kit(); k.add('b', '#ffc21f', [0, .42, 0], [1.5, .5, .62]).add('b', '#ffc21f', [-.08, .76, 0], [1.3, .3, .58]).add('b', '#14122e', [0, .3, 0], [1.52, .06, .64]);[-.55, -.18, .19].forEach(x => k.add('b', '#9fe8ff', [x, .76, 0], [.29, .2, .6])); k.add('b', '#9fe8ff', [.56, .76, 0], [.05, .2, .5]).add('b', '#fff7c0', [.76, .36, .2], [.03, .1, .12]).add('b', '#fff7c0', [.76, .36, -.2], [.03, .1, .12]).add('b', '#ff3b4e', [-.76, .36, .2], [.03, .1, .1]).add('b', '#ff3b4e', [-.76, .36, -.2], [.03, .1, .1]);
    [-.45, .45].forEach(x => [-.3, .3].forEach(z => k.add('z', '#14122e', [x, .17, z], [.17, .1, .17], [Math.PI / 2, 0, 0]).add('z', '#c9d6e6', [x, .17, z * 1.04], [.08, .1, .08], [Math.PI / 2, 0, 0]))); add(k.geo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4 }), 0, 0, 0, { p: bus }); S.add(bus) }
  { const n = 220, pts = road.getSpacedPoints(n), v = [], ix = []; pts.forEach((p, i) => { const q = pts[(i + 1) % n] || pts[1], d = new THREE.Vector3().subVectors(q, p); if (!d.lengthSq()) d.subVectors(pts[1], pts[0]); d.normalize();[-.62, .62].forEach(o => v.push(p.x - d.z * o, -.595, p.z + d.x * o)); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); add(g, M('#3d3770', { roughness: .9, side: THREE.DoubleSide }), 0, 0, 0, { cast: false });
    const dk = new Kit(); for (let i = 0; i < 74; i++) { const u = i / 74, p = road.getPointAt(u), d = road.getTangentAt(u); dk.add('b', '#ffe9a8', [p.x, -.59, p.z], [.5, .012, .06], [0, Math.atan2(-d.z, d.x), 0]) } add(dk.geo(), new THREE.MeshBasicMaterial({ vertexColors: true }), 0, 0, 0, { cast: false, recv: false }) }

  /* Teilchen (Konfetti, Sterne, Staub) */
  const PN = 700, pg = new THREE.InstancedMesh(new THREE.PlaneGeometry(.13, .13), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), PN), ps = []; pg.frustumCulled = false; pg.count = 0; S.add(pg); pg.setColorAt(0, new THREE.Color('#fff'));
  const boom = (x, y, z, n, cols, v = 4, o = {}) => { for (let i = 0; i < n && ps.length < PN; i++) { const a = Math.random() * 7, u = Math.random(); ps.push({ x, y, z, vx: Math.cos(a) * v * u, vz: Math.sin(a) * v * u, vy: (o.up ?? 1) * v * (.5 + Math.random() * .8), t: 0, l: (o.l || 1.2) * (.6 + Math.random() * .7), g: o.g ?? 9, s: (o.s || 1) * (.6 + Math.random()), r: Math.random() * 7, c: new THREE.Color(cols[i % cols.length]) }) } };
  const RAIN = ['#ff4fd8', '#ffd34d', '#3fe0ff', '#3fd28a', '#ff8a1f', '#ffffff'];
  const starTex = tex(256, 256, x => { x.translate(128, 128); const st = (r1, r2, c) => { x.beginPath(); for (let i = 0; i < 24; i++) { const r = i % 2 ? r2 : r1, a = i / 24 * Math.PI * 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r) } x.closePath(); x.fillStyle = c; x.fill() }; st(124, 74, '#ff3b4e'); st(98, 58, '#ffb020'); st(66, 40, '#fff7c0') });
  const stars = []; const star = (x, y, z, s = 2.6) => { const e = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthTest: false, toneMapped: false })); e.position.set(x, y, z); S.add(e); stars.push({ e, t: 0, s }) };

  /* Würfel über der Figur, Roller unter der Figur */
  const pip = n => tex(128, 128, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#e8265f'; const q = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]], 5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] }[n]; q.forEach(([a, b]) => { x.beginPath(); x.arc(30 + a * 34, 30 + b * 34, 14, 0, 7); x.fill() }) });
  const dm = [1, 6, 2, 5, 3, 4].map(n => new THREE.MeshStandardMaterial({ map: pip(n), roughness: .3, emissive: '#fff', emissiveMap: null, emissiveIntensity: .08 })), dg = new THREE.BoxGeometry(.42, .42, .42);
  const DR = { 1: [0, -Math.PI / 2], 6: [0, Math.PI / 2], 2: [Math.PI / 2, 0], 5: [-Math.PI / 2, 0], 3: [0, 0], 4: [0, Math.PI] };
  const sg2 = (() => { const k = new Kit(); k.add('b', '#ff4fd8', [.02, .1, 0], [.95, .05, .26]).add('z', '#e8ecff', [.5, .48, 0], [.03, .8, .03], [0, 0, -.18]).add('z', '#14122e', [.57, .87, 0], [.03, .42, .03], [Math.PI / 2, 0, 0]);[-.44, .5].forEach(x => k.add('z', '#14122e', [x, .09, 0], [.1, .06, .1], [Math.PI / 2, 0, 0])); return k.geo() })(), dkm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4 });

  /* ---------- Figuren ---------- */
  const F = new Map(); let END = 50, dead = false, now = 0, done = 0;
  const slots = n => { if (n <= 1) return [[0, 0, 1]]; const s = n <= 2 ? .82 : n <= 4 ? .68 : n <= 6 ? .56 : .46, r = n <= 2 ? .34 : n <= 4 ? .4 : .47; return [...Array(n).keys()].map(i => { const a = (n === 2 ? 0 : -Math.PI / 2) + i / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r * .9, s] }) };
  const base = f => f >= END ? [YARD[0], .2, YARD[1]] : f < 1 ? [HOME[0], .06, HOME[1]] : [W(...CELL[f])[0], TOP + .02, W(...CELL[f])[1]];
  function rest() { // Ruheplätze nach aktuellem (angezeigtem) Feld
    const g = {}; F.forEach(f => (g[f.at] = g[f.at] || []).push(f));
    Object.entries(g).forEach(([k, arr]) => { k = +k; const n = arr.length;
      if (k < 1) { const cols = Math.max(3, Math.ceil(Math.sqrt(n * 1.7))), rows = Math.ceil(n / cols), w = homeW * .84, sc = Math.min(.95, w / cols / .98), d = Math.min(1.05, 2.1 / rows); arr.forEach((f, i) => f.r = [hx + ((i % cols + .5) / cols - .5) * w + (Math.floor(i / cols) % 2 ? .12 : -.12), .06, W(0, 6.05)[1] + Math.floor(i / cols) * d - .1, sc]) }
      else if (k >= END) { arr.sort((a, b) => a.fi - b.fi); arr.forEach((f, i) => { const c = 9, row = Math.floor(i / c), inr = Math.min(c, n - row * c); f.r = [(i % c - (inr - 1) / 2) * .56, .2, YARD[1] - .35 + row * .42, i < 3 ? .74 : .56] }) }
      else { const s = slots(n), b = base(k); arr.forEach((f, i) => f.r = [b[0] + s[i][0], b[1], b[2] + s[i][1], s[i][2]]) } }) }
  function mk(d) { const o = figur(d.av, d.col); S.add(o); const el = document.createElement('div'); el.className = 'b3n'; lab.append(el);
    return { o, el, id: d.id, at: d.f | 0, q: [], cur: null, x: null, y: 0, z: 0, s: 1, sq: 0, rot: 0, ph: Math.random() * 6, lt: 0, key: d.av + d.col } }
  function drop(f) { S.remove(f.o); f.el.remove(); f.die && S.remove(f.die); f.sc && S.remove(f.sc); F.delete(f.id) }

  /* ---------- Kamera ---------- */
  const V = new THREE.Vector3(), base0 = { p: new THREE.Vector3(), t: new THREE.Vector3() }, look = new THREE.Vector3(), CS = { t: 0, ev: null, last: -20, intro: 0 };
  let w = 0, h = 0, pr = 1, panel = 0, topPad = 0;
  function fit() { w = box.clientWidth || 1; h = box.clientHeight || 1; pr = Math.min(devicePixelRatio || 1, 2) * (slow ? .7 : 1); if (w * h * pr * pr > 3.2e6) pr = Math.sqrt(3.2e6 / w / h); R.setPixelRatio(pr); R.setSize(w, h, false); cam.aspect = w / h; cam.clearViewOffset(); cam.updateProjectionMatrix();
    // Abstand so wählen, dass das ganze Brett in den Bereich links vom Seitenfeld passt
    const el = .98, pts = [[bx0 + .2, 0, bd / 2 + .3], [bx0 + .4, 2.3, hz - homeD / 2], [bw / 2 + .2, 0, bd / 2 + .3], [bw / 2, .6, -bd / 2], [-bw / 2, .6, -bd / 2]], x0 = .015, x1 = 1 - panel - .012, y0 = .05 + topPad, y1 = .985;
    let cx = -1.6, cz = 0, D = 30; for (let k = 0; k < 60; k++) { cam.position.set(cx, Math.sin(el) * D, cz + Math.cos(el) * D); cam.lookAt(cx, 0, cz); cam.updateMatrixWorld(); let a = 9, b = -9, c = 9, d = -9; pts.forEach(p => { V.set(...p).project(cam); const u = V.x / 2 + .5, v = .5 - V.y / 2; a = Math.min(a, u); b = Math.max(b, u); c = Math.min(c, v); d = Math.max(d, v) });
      const f = Math.max((b - a) / (x1 - x0), (d - c) / (y1 - y0)); D *= 1 + (f - 1) * .6; const vw = 2 * Math.tan(cam.fov * Math.PI / 360) * D; cx += ((a + b) / 2 - (x0 + x1) / 2) * vw * cam.aspect * .6; cz += ((c + d) / 2 - (y0 + y1) / 2) * vw / Math.sin(el) * .6 }
    base0.p.set(cx, Math.sin(el) * D, cz + Math.cos(el) * D); base0.t.set(cx, 0, cz) }
  let slow = false; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function shot(f, sec = 2.6, force) { if (calm || (!force && now - CS.last < 11) || now < 4.5) return; CS.last = now; CS.ev = { f, t: 0, d: sec } }

  /* ---------- Animationsschritte ---------- */
  const say = (f, t, sec = 2) => { f.msg = t; f.lt = now + sec };
  function start(f, a) { a.t = 0; a.from = [f.x, f.y, f.z]; f.lt = Math.max(f.lt, now + 2.2);
    if (a.k === 'dice') { f.die = f.die || new THREE.Mesh(dg, dm); f.die.visible = true; f.die.castShadow = true; S.add(f.die); say(f, '', 2.4) }
    if (a.k === 'glide') { f.sc = f.sc || new THREE.Mesh(sg2, dkm); f.sc.castShadow = true; S.add(f.sc); say(f, '🛴 +2', 1.8); onEvent && onEvent('rol') }
    if (a.k === 'fly') { const p = a.from; star(p[0], p[1] + .9, p[2]); boom(p[0], p[1] + .6, p[2], 40, ['#ff3b4e', '#ffb020', '#fff7c0'], 5); say(f, '💥 Rausgekegelt!', 2.4); onEvent && onEvent('kick'); shot(f, 2.8) }
    if (a.k === 'miss') say(f, '✗', 1.2) }
  const DUR = { dice: .85, hop: .3, glide: .75, fly: 1.35, miss: .6, enter: 1.1 };
  function step(f, dt) { const spd = f.q.length > 7 ? 2.2 : f.q.length > 4 ? 1.5 : 1;
    if (!f.cur) { const n = f.q[0]; if (n) { if (n.wait && !n.wait.done && now - n.born < 9) { /* erst landet der andere */ } else { f.q.shift(); f.cur = n; start(f, n) } } }
    let sy = 1, rz = 0, ry = 0, dy = 0; const a = f.cur;
    if (!a) { const r = f.r, k = 1 - Math.exp(-dt * 9); if (f.x == null) [f.x, f.y, f.z, f.s] = r; f.x = lerp(f.x, r[0], k); f.y = lerp(f.y, r[1], k); f.z = lerp(f.z, r[2], k); f.s = lerp(f.s, r[3], k); f.rot = lerp(f.rot, 0, k);
      const b = Math.sin(now * 2.6 + f.ph); sy = 1 + b * .018; if (f.at >= END) dy = Math.abs(Math.sin(now * 4 + f.ph)) * .13; ry = Math.sin(now * .7 + f.ph) * .16 }
    else { a.t += dt * spd / (a.d || DUR[a.k]); const t = cl(a.t), to = a.to != null ? base(a.to) : a.from, full = lerp(f.s, .92, 1 - Math.exp(-dt * 10));
      if (a.k !== 'dice' && a.k !== 'miss') f.s = full;
      if (a.k === 'hop' || a.k === 'enter') { const e = t; f.x = lerp(a.from[0], to[0], e); f.z = lerp(a.from[2], to[2], e); f.y = lerp(a.from[1], to[1], e) + Math.sin(e * Math.PI) * (a.k === 'enter' ? 1.5 : .55); sy = 1 + Math.sin(e * Math.PI) * .12 - (e > .85 ? (e - .85) * 1.6 : 0); const an = Math.atan2(to[0] - a.from[0], to[2] - a.from[2]); f.rot = lerp(f.rot, Math.max(-1.35, Math.min(1.35, an)) * .8, .25); if (a.k === 'enter') ry = e * Math.PI * 4 }
      if (a.k === 'glide') { const e = ease(t); f.x = lerp(a.from[0], to[0], e); f.z = lerp(a.from[2], to[2], e); if (a.via) { const m = base(a.via), u = e * 2; f.x = u < 1 ? lerp(a.from[0], m[0], u) : lerp(m[0], to[0], u - 1); f.z = u < 1 ? lerp(a.from[2], m[2], u) : lerp(m[2], to[2], u - 1); a.dir = u < 1 ? [m[0] - a.from[0], m[2] - a.from[2]] : [to[0] - m[0], to[2] - m[2]] } f.y = TOP + .14; rz = -.12; const d = a.dir || [to[0] - a.from[0], to[2] - a.from[2]], an = Math.atan2(-d[1], d[0]); f.sc.position.set(f.x, TOP + .02, f.z); f.sc.rotation.y = an; f.rot = Math.max(-1.2, Math.min(1.2, Math.atan2(d[0], d[1]))) * .7; if (Math.random() < .5) boom(f.x, TOP + .1, f.z, 1, ['#cfeeff', '#ff9ae6'], 1, { l: .5, g: 1 }) }
      if (a.k === 'fly') { const e = t; f.x = lerp(a.from[0], to[0], e); f.z = lerp(a.from[2], to[2], e); f.y = lerp(a.from[1], to[1], e) + Math.sin(e * Math.PI) * 4.2; ry = e * 14; rz = Math.sin(e * Math.PI) * 2.2; if (Math.random() < .6) boom(f.x, f.y + .4, f.z, 1, ['#fff7c0', '#ffb020'], .8, { l: .6, g: 1 }) }
      if (a.k === 'miss') { rz = Math.sin(t * 22) * .22 * (1 - t) }
      if (a.k === 'dice') { sy = 1 + Math.sin(t * 9) * .05; const D = f.die, e = cl(t / .72), n = DR[a.n] || DR[3]; D.position.set(f.x, f.y + 2.2 * Math.max(.75, f.s) + Math.sin(e * Math.PI) * .8, f.z + .1); D.scale.setScalar(cl(t * 6)); D.rotation.set(n[0] + (1 - e) * 13, n[1] + (1 - e) * 17, (1 - e) * 5) }
      if (a.t >= 1) { f.cur = null; a.done = true;
        if (a.k === 'dice') setTimeout(() => { if (f.die && !(f.cur && f.cur.k === 'dice')) f.die.visible = false }, 700);
        if (a.to != null) { f.at = a.to; if (!f.q.length && a.k !== 'enter') onEvent && onEvent('land'); if (tiles[a.to]) { tiles[a.to].v = -1.6; if (a.k !== 'glide') boom(to[0], TOP + .05, to[2], 5, ['#fff', '#d9ccff'], 1.6, { up: .35, l: .4, s: .6 }) } rest() }
        if (a.k === 'glide') S.remove(f.sc);
        if (a.k === 'enter') { boom(f.x, 1.2, f.z, 120, RAIN, 7, { l: 2.2, g: 7 }); boom(-2, 2.4, SCH[1], 50, RAIN, 6, { l: 2, g: 7 }); boom(2, 2.4, SCH[1], 50, RAIN, 6, { l: 2, g: 7 }); say(f, '🏫 Geschafft!', 3.5); onEvent && onEvent('fin') } } }
    if (f.die && f.die.visible && !(a && a.k === 'dice')) f.die.position.set(f.x, f.y + 2.2 * Math.max(.75, f.s), f.z + .1);
    const o = f.o, q = 1 / Math.sqrt(Math.max(.4, sy)); o.position.set(f.x, f.y + dy, f.z); o.scale.set(f.s * q, f.s * sy, f.s * q); o.rotation.set(0, f.rot + ry, rz) }

  function push(f, a) { a.born = now; f.q.push(a); return a }
  function hops(f, from, to) { let l = null; for (let i = from + 1; i <= to; i++) l = push(f, { k: 'hop', to: i }); return l }
  const last = f => f.q.length ? f.q[f.q.length - 1] : f.cur, plan = f => { for (let i = f.q.length - 1; i >= 0; i--) if (f.q[i].to != null) return f.q[i].to; return f.cur && f.cur.to != null ? f.cur.to : f.at };

  const api = {
    // figs: [{id,n,av,col,f(Feld),fi(Zielplatz ab 0 oder -1),fire}], ev: [{k,id,c,d,by,b}] in Reihenfolge
    update({ figs, ev = [], end }) { if (dead) return; END = end || END; const seen = new Set();
      figs.forEach(d => { seen.add(d.id); let f = F.get(d.id); if (!f || f.key !== d.av + d.col) { const old = f; f = mk(d); if (old) { f.at = old.at; drop(old) } F.set(d.id, f) } Object.assign(f, { n: d.n, col: d.col, fire: d.fire, goal: d.f | 0, rk: d.rk, fi: d.fi >= 0 ? d.fi : 99 }); f.el.style.setProperty('--c', d.col) });
      F.forEach(f => { if (!seen.has(f.id)) drop(f) });
      ev.forEach(e => { const f = F.get(e.id); if (!f) return;
        if (e.k === 'miss') push(f, { k: 'miss' });
        else if (e.k === 'rol') { const p = plan(f); push(f, { k: 'dice', n: Math.min(6, Math.max(1, e.c - p)) }); hops(f, p, e.c); f.rol = e.c }
        else if (e.k === 'go' || e.k === 'turbo') { const p = plan(f); if (f.rol && e.c === f.rol + 2) push(f, { k: 'glide', to: e.c, via: f.rol + 1 }); else if (e.c > p) { push(f, { k: 'dice', n: Math.min(6, e.d || e.c - p) }); hops(f, p, e.c) } f.rol = 0 }
        else if (e.k === 'kick') { const by = F.get(e.by); push(f, { k: 'fly', to: e.b | 0, wait: by && last(by) }) }
        else if (e.k === 'fin') { const p = plan(f); push(f, { k: 'dice', n: Math.min(6, Math.max(1, END - p)) }); hops(f, p, END - 1); push(f, { k: 'enter', to: END }); f.rol = 0; if (f.fi < 3) f.big = 1 } });
      F.forEach(f => { if (plan(f) !== f.goal) { if (f.x == null) f.at = f.goal; else push(f, { k: 'hop', to: f.goal, d: .6 }) } });
      rest() },
    tick(dt) { now += dt; let act = 0; F.forEach(f => { step(f, dt); if (f.cur || f.q.length) act++ });
      F.forEach(f => { if (f.big && f.cur && f.cur.k === 'enter') { f.big = 0; shot(f, 3.6, true) } });
      tiles.forEach((t, i) => { t.v += (-t.y * 260 - t.v * 14) * dt; t.y += t.v * dt; t.g.position.y = .02 + Math.max(-.12, t.y) });
      chev.forEach(([c, i]) => { const p = (now * 9 - i) % 24, k = p >= 0 && p < 4 ? 1 - p / 4 : 0; c.scale.setScalar(1 + k * .55); c.material.color.set('#ff4fd8').lerp(new THREE.Color('#fff'), k * .8) });
      const u = (now * .018) % 1, b = road.getPointAt(u), bt = road.getTangentAt(u); bus.position.copy(b); bus.position.y += Math.abs(Math.sin(now * 9)) * .02; bus.rotation.y = Math.atan2(-bt.z, bt.x);
      arch.scale.setScalar(1 + Math.sin(now * 3) * .03);
      for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; p.t += dt; if (p.t > p.l) { ps.splice(i, 1); continue } p.vy -= p.g * dt; p.vx *= .985; p.vz *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .05 && p.vy < 0) { p.vy *= -.3; p.y = .05 } }
      pg.count = ps.length; const m = new THREE.Matrix4(), qn = new THREE.Quaternion(), eu = new THREE.Euler(), sc = new THREE.Vector3(); ps.forEach((p, i) => { qn.setFromEuler(eu.set(p.r + p.t * 7, p.r * 2 + p.t * 5, p.r)); m.compose(V.set(p.x, p.y, p.z), qn, sc.setScalar(p.s * Math.min(1, (p.l - p.t) * 4))); pg.setMatrixAt(i, m); pg.setColorAt(i, p.c) }); pg.instanceMatrix.needsUpdate = true; if (pg.instanceColor) pg.instanceColor.needsUpdate = true;
      for (let i = stars.length - 1; i >= 0; i--) { const s = stars[i]; s.t += dt * 1.7; if (s.t >= 1) { S.remove(s.e); s.e.material.dispose(); stars.splice(i, 1); continue } s.e.scale.setScalar(s.s * Math.min(1, s.t * 5) * (1 + s.t * .3)); s.e.material.opacity = 1 - Math.max(0, s.t - .5) * 2; s.e.material.rotation = s.t * .5 }
      // Kamera: Anflug am Start, leichtes Schweben, kurzer Zoom bei großen Momenten
      const p = base0.p.clone(), t = base0.t.clone(); p.x += Math.sin(now * .22) * .5; p.y += Math.sin(now * .17) * .15;
      if (!calm && now < 4) { const e = ease(cl(now / 4)), a0 = new THREE.Vector3(5.5, 3.2, 11), t0 = new THREE.Vector3(SCH[0], 1.4, SCH[1]); p.lerpVectors(a0, p, e); t.lerpVectors(t0, t, e) }
      const E = CS.ev; if (E) { E.t += dt; const k = Math.min(ease(cl(E.t / .7)), ease(cl((E.d - E.t) / .8))) * .62, q = E.f; if (E.t >= E.d) CS.ev = null; if (!E.v) E.v = new THREE.Vector3(q.x, .6, q.z); E.v.lerp(V.set(q.x, Math.min(2.5, q.y) + .5, q.z), 1 - Math.exp(-dt * 5)); const dir = base0.p.clone().sub(base0.t), c = E.v.clone().add(dir.multiplyScalar(.42)); c.x += panel * 4; c.y -= 1.5; p.lerp(c, k / .62 * .85); const tt = E.v.clone(); tt.x += panel * 4; t.lerp(tt, k / .62 * .85) }
      cam.position.copy(p); look.copy(t); cam.lookAt(look); cam.updateMatrixWorld();
      return act > 0 || ps.length > 0 || !!CS.ev || now < 4 },
    draw() { R.render(S, cam); const few = F.size <= 12;
      F.forEach(f => { const top = f.rk >= 0 && f.rk < 3 && f.goal > 0 && f.at < END, on = now > 3.6 && (f.lt > now || top || (few && f.at > 0 && f.at < END)); if (!on) { if (f.vis) { f.el.style.display = 'none'; f.vis = 0 } return }
        const msg = f.lt > now && f.msg ? f.msg : '', html = `${top ? ['🥇', '🥈', '🥉'][f.rk] : ''}${f.fire ? '🔥' : ''} ${f.n}${msg ? '  ' + msg : ''}`; if (f.html !== html) { f.html = html; f.el.textContent = html }
        V.set(f.x, f.y + (f.die && f.die.visible ? 2.75 : 1.78) * f.s, f.z).project(cam); if (!f.vis) { f.el.style.display = 'block'; f.vis = 1 } f.el.style.transform = `translate(-50%,-100%) translate(${((V.x / 2 + .5) * w).toFixed(1)}px,${((.5 - V.y / 2) * h).toFixed(1)}px)`; f.el.style.zIndex = f.lt > now ? 5 : 2 }) },
    layout(o) { panel = o.panel ?? panel; topPad = o.top ?? topPad; fit() },
    info() { return R.info.render },
    dispose() { if (dead) return; dead = true; ro.disconnect(); S.traverse(o => { o.geometry && o.geometry.dispose && !o.geometry.userData.keep && o.geometry.dispose();[].concat(o.material || []).forEach(m => { m.map && m.map.dispose(); m.dispose() }) }); S.background.dispose(); R.dispose(); R.forceContextLoss(); R.domElement.remove() },
  };
  const ro = new ResizeObserver(fit); ro.observe(box); fit();
  R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!dead) { dead = true; ro.disconnect(); onEvent && onEvent('lost') } });
  // Schleife: 60 B/s bei Bewegung, sonst ca. 30; schwache Geräte bekommen automatisch weniger Pixel
  let lt = 0, skip = 0, n = 0, sum = 0;
  if (!window.__B3MAN) requestAnimationFrame(function loop(ts) { if (dead) return; if (!box.isConnected) return api.dispose(); requestAnimationFrame(loop); if (document.hidden) { lt = ts; return }
    if (skip && ts - lt < 28) return; const raw = (ts - lt) / 1000; lt = ts; skip = api.tick(Math.min(.05, raw)) ? 0 : 1; api.draw();
    if (!skip && raw < 2 && !slow) { sum += raw; if ((++n >= 90 || sum > 4)) { if (sum / n > .034) { slow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.map && sun.shadow.map.dispose(); sun.shadow.map = null; fit() } n = sum = 0 } } });
  return api;
}
