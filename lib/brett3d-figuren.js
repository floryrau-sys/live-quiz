// 3D-Spielfiguren fürs Brettspiel „Schulweg“: eine Figur je Avatar (img/av/0..47.jpg), gebaut aus einfachen Formen.
// Jede Figur ist EIN Mesh mit Farben an den Eckpunkten (schnell, auch bei 30 Figuren) plus eine schwarze Comic-Kontur.
// Maße: Sockel unten bei y=0, Kopfmitte y=1.04, Blick nach +z.
import * as THREE from './three/three.module.min.js';

const G = {
  s: new THREE.SphereGeometry(1, 16, 12),
  s2: new THREE.SphereGeometry(1, 10, 8),
  c: new THREE.ConeGeometry(1, 1, 12),
  c4: new THREE.ConeGeometry(1, 1, 5),
  z: new THREE.CylinderGeometry(1, 1, 1, 20),
  k: new THREE.CylinderGeometry(.68, 1, 1, 18),
  b: new THREE.BoxGeometry(1, 1, 1),
  t: new THREE.TorusGeometry(1, .22, 8, 24),
  h: new THREE.SphereGeometry(1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2),
  a: new THREE.TorusGeometry(1, .13, 8, 20, Math.PI),
};
const DARK = '#1b1730', WHITE = '#ffffff';

export function merge(parts) {
  let nv = 0, ni = 0;
  parts.forEach(p => { nv += p.g.attributes.position.count; ni += p.g.index ? p.g.index.count : p.g.attributes.position.count });
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  const v = new THREE.Vector3(), nm = new THREE.Matrix3(), c = new THREE.Color();
  let o = 0, oi = 0;
  parts.forEach(({ g, m, col: cc }) => {
    const P = g.attributes.position, N = g.attributes.normal; nm.getNormalMatrix(m); c.set(cc);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m).toArray(pos, (o + i) * 3);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize().toArray(nor, (o + i) * 3);
      c.toArray(col, (o + i) * 3);
    }
    const flip = m.determinant() < 0, n = g.index ? g.index.count : P.count;
    for (let i = 0; i < n; i += 3) {
      const q = [0, 1, 2].map(k => (g.index ? g.index.getX(i + k) : i + k) + o);
      idx[oi++] = q[0]; idx[oi++] = q[flip ? 2 : 1]; idx[oi++] = q[flip ? 1 : 2];
    }
    o += P.count;
  });
  const r = new THREE.BufferGeometry();
  r.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  r.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  r.setAttribute('color', new THREE.BufferAttribute(col, 3));
  r.setIndex(new THREE.BufferAttribute(idx, 1));
  return r;
}

export class Kit {
  constructor() { this.p = [] }
  // Form, Farbe, Position, Größe, Drehung
  add(g, col, [x, y, z], s, [rx, ry, rz] = [0, 0, 0]) {
    const S = Array.isArray(s) ? s : [s, s, s];
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(...S));
    this.p.push({ g: typeof g === 'string' ? G[g] : g, m, col }); return this;
  }
  // dasselbe links und rechts
  two(g, col, [x, y, z], s, [rx, ry, rz] = [0, 0, 0]) { this.add(g, col, [x, y, z], s, [rx, ry, rz]); return this.add(g, col, [-x, y, z], s, [rx, -ry, -rz]) }
  geo() { return merge(this.p) }
}

const HY = 1.04; // Kopfmitte
const EARS = {
  spitz: (k, c, i) => k.two('c4', c, [.23, HY + .4, -.02], [.15, .34, .09], [0, 0, -.28]).two('c4', i, [.23, HY + .38, .045], [.085, .22, .05], [0, 0, -.28]),
  rund: (k, c, i) => k.two('s', c, [.29, HY + .29, -.03], [.14, .14, .08]).two('s2', i, [.29, HY + .29, .035], [.08, .08, .04]),
  gross: (k, c, i) => k.two('s', c, [.39, HY + .18, -.04], [.2, .21, .1]).two('s2', i, [.4, HY + .17, .04], [.12, .13, .05]),
  hase: (k, c, i) => k.two('s', c, [.15, HY + .62, -.04], [.095, .36, .07], [0, 0, -.16]).two('s2', i, [.155, HY + .62, .02], [.05, .27, .04], [0, 0, -.16]),
  seite: (k, c, i) => k.two('s', c, [.42, HY + .16, -.03], [.18, .085, .07], [0, 0, .25]).two('s2', i, [.43, HY + .155, .03], [.11, .045, .035], [0, 0, .25]),
  lang: (k, c, i) => k.two('s', c, [.22, HY + .5, -.04], [.09, .25, .07], [0, 0, -.3]).two('s2', i, [.222, HY + .49, .02], [.045, .17, .04], [0, 0, -.3]),
  segel: (k, c, i) => k.two('s', c, [.52, HY + .03, -.08], [.27, .32, .06], [0, .35, 0]).two('s2', i, [.52, HY + .02, -.03], [.18, .23, .04], [0, .35, 0]),
};
const SNOUT = {
  kurz: (k, c, n) => k.add('s', c, [0, HY - .12, .29], [.2, .145, .15]).add('s2', n || DARK, [0, HY - .05, .43], [.06, .042, .04]),
  hund: (k, c, n) => k.add('s', c, [0, HY - .12, .36], [.145, .115, .22]).add('s2', n || DARK, [0, HY - .07, .57], [.06, .05, .045]),
  affe: (k, c) => k.add('s', c, [0, HY - .13, .26], [.26, .18, .17]).two('s2', DARK, [.05, HY - .07, .43], .018),
  pferd: (k, c) => k.add('s', c, [0, HY - .2, .34], [.19, .19, .24], [.35, 0, 0]).two('s2', DARK, [.07, HY - .2, .56], [.028, .035, .02]),
  schwein: (k, c, n) => k.add('z', c, [0, HY - .1, .39], [.15, .12, .115], [Math.PI / 2, 0, 0]).two('s2', n || '#a8415f', [.05, HY - .1, .455], [.025, .04, .02]),
  kroko: (k, c, n) => k.add('s', c, [0, HY - .12, .48], [.2, .095, .34]).two('s2', n || c, [.075, HY - .03, .73], .05).two('c4', WHITE, [.13, HY - .2, .64], [.028, .08, .028], [Math.PI, 0, 0]).two('c4', WHITE, [.15, HY - .2, .48], [.028, .08, .028], [Math.PI, 0, 0]),
  schnabel: (k, c) => k.add('c', c, [0, HY - .08, .5], [.12, .3, .09], [Math.PI / 2, 0, 0]),
  haken: (k, c) => k.add('s', c, [0, HY - .06, .42], [.12, .13, .2]).add('c', c, [0, HY - .19, .55], [.075, .2, .065], [Math.PI - .25, 0, 0]),
  klein: (k, c) => k.add('c', c, [0, HY - .1, .42], [.075, .16, .07], [Math.PI / 2 + .5, 0, 0]),
  flamingo: (k, c) => k.add('s', '#ffe3ea', [0, HY - .08, .43], [.1, .1, .17]).add('c', DARK, [0, HY - .21, .56], [.085, .22, .08], [Math.PI - .3, 0, 0]),
  ruessel: (k, c) => { for (let i = 0; i < 6; i++) k.add('s2', c, [0, HY - .1 - i * .095, .38 + Math.sin(i * .55) * .09], [.125 - i * .011, .1, .125 - i * .011]); return k.two('c', '#fff7e0', [.16, HY - .22, .4], [.035, .2, .035], [2.3, 0, 0]) },
};
function eyes(k, o = {}) { // Kulleraugen
  const x = o.x || .155, y = HY + (o.y ?? .06), z = o.z ?? .325, r = o.r || .088;
  k.two('s', o.w || WHITE, [x, y, z], [r, r * 1.12, r * .6]).two('s2', o.c || DARK, [x * .96, y - .005, z + r * .46], [r * .6, r * .7, r * .3]).two('s2', WHITE, [x * .96 + .02, y + .032, z + r * .72], r * .2);
  if (o.brow) k.two('b', o.brow, [x, y + r * 1.35, z + .02], [.15, .034, .05], [0, 0, .3]);
}
const HAT = {
  cap: (k, c, c2) => k.add('h', c, [0, HY + .14, -.02], [.4, .3, .4]).add('z', c2, [0, HY + .17, .33], [.24, .035, .22], [.12, 0, 0]).add('s2', c2, [0, HY + .44, -.02], .045),
  capr: (k, c, c2) => k.add('h', c, [0, HY + .14, -.01], [.4, .3, .4]).add('z', c2, [0, HY + .17, -.36], [.24, .035, .2], [-.12, 0, 0]).add('s2', c2, [0, HY + .44, -.01], .045),
  beanie: (k, c, c2) => k.add('h', c, [0, HY + .16, -.02], [.4, .36, .4]).add('z', c2, [0, HY + .17, -.02], [.415, .11, .415]).add('s', c2, [0, HY + .55, -.02], .1),
  hood: (k, c) => k.add('s', c, [0, HY + .03, -.13], [.45, .46, .38]).add('t', c, [0, HY, .1], [.37, .39, .3]),
  brille: (k, c, g) => k.two('b', g || '#ff4fa8', [.155, HY + .07, .4], [.24, .15, .05], [0, .22, 0]).two('b', c, [.155, HY + .15, .4], [.27, .035, .07], [0, .22, 0]).add('b', c, [0, HY + .09, .42], [.09, .035, .04]).two('b', c, [.355, HY + .12, .2], [.03, .04, .34], [0, -.25, 0]),
  ski: (k, c, g) => k.add('t', c, [0, HY + .07, .03], [.37, .37, .55], [Math.PI / 2, 0, 0]).add('b', g || '#ff7a3c', [0, HY + .07, .39], [.44, .17, .1]).add('b', c, [0, HY + .07, .37], [.5, .22, .08]),
  kopfh: (k, c, c2) => k.add('a', c, [0, HY + .04, -.02], [.42, .46, .5]).two('z', c2, [.41, HY + .02, -.02], [.14, .12, .14], [0, 0, Math.PI / 2]).two('z', c, [.47, HY + .02, -.02], [.08, .06, .08], [0, 0, Math.PI / 2]),
  krone: (k, c) => { k.add('z', c, [0, HY + .4, 0], [.19, .1, .19]); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; k.add('c4', c, [Math.sin(a) * .17, HY + .5, Math.cos(a) * .17], [.055, .15, .055]) } },
  schal: (k, c, c2) => k.add('t', c, [0, .74, .01], [.26, .25, .42], [Math.PI / 2, 0, 0]).add('b', c2, [.15, .58, .25], [.12, .28, .05], [.1, 0, -.12]),
  kette: (k, c) => k.add('t', c, [0, .7, .06], [.24, .24, .16], [Math.PI / 2 - .45, 0, 0]),
  band: (k, c) => k.add('z', c, [0, HY + .2, -.01], [.385, .1, .385]).add('b', c, [.3, HY + .16, -.32], [.24, .08, .04], [0, .5, -.5]),
};
const stripes = (k, c, top = 1) => { k.add('b', c, [0, HY + .33, .2], [.05, .16, .08], [-.75, 0, 0]).two('b', c, [.11, HY + .31, .2], [.045, .14, .08], [-.75, 0, -.25]); k.two('b', c, [.34, HY - .02, .17], [.05, .045, .17], [0, .4, .1]).two('b', c, [.33, HY - .13, .17], [.05, .045, .15], [0, .45, .2]) };
const mask = (k, c, s = [.13, .12, .07]) => k.two('s', c, [.165, HY + .05, .29], s, [0, 0, -.35]);
const horns = (k, c) => k.two('c', c, [.2, HY + .43, -.03], [.06, .26, .06], [0, 0, -.45]);
const mane = (k, c, r = .5) => { for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; k.add('s2', c, [Math.sin(a) * r * .84, HY + Math.cos(a) * r * .84, -.06], [.17, .17, .16]) } };
const kamm = (k, c) => { for (let i = 0; i < 6; i++) { const a = -.5 + i * .5; k.add('s2', c, [0, HY + Math.cos(a) * .4, -Math.sin(a) * .4], [.075, .13, .13]) } };
const zacken = (k, c) => { for (let i = 0; i < 5; i++) { const a = .1 + i * .42; k.add('c4', c, [0, HY + Math.cos(a) * .42, -Math.sin(a) * .42], [.06, .2, .09], [-a, 0, 0]) } };
const schwanz = (k, c, c2, s = 1) => k.add('s', c, [.2 * s, .5, -.36], [.13 * s, .28 * s, .13 * s], [-.45, 0, -.45]).add('s2', c2, [.31 * s, .73, -.47], [.09 * s, .12 * s, .09 * s], [-.45, 0, -.45]);

// Reihenfolge = Avatarnummer. c Kopf, i Ohr innen, m Schnauze, e Ohren, s Schnauzenform, x Extras
const ORANGE = '#f47a22';
export const TIERE = [
  { n: 'Fuchs', c: ORANGE, i: '#3a1c12', m: '#fff3e4', e: 'spitz', s: 'hund', no: 1, x: k => { k.two('s', '#fff3e4', [.2, HY - .14, .22], [.17, .13, .14]); HAT.brille(k, DARK, '#ff5aa8'); schwanz(k, ORANGE, '#fff3e4', 1.15) } },
  { n: 'Roboter', head: k => { k.add('b', '#39a9bd', [0, HY, 0], [.68, .58, .58]).add('b', '#123a4d', [0, HY + .02, .28], [.56, .36, .06]).two('s', '#8dfcff', [.14, HY + .06, .31], [.075, .085, .04]).add('b', '#8dfcff', [0, HY - .1, .315], [.22, .035, .02]).two('z', '#ffd34d', [.37, HY, 0], [.1, .08, .1], [0, 0, Math.PI / 2]).add('z', '#c9d6e6', [0, HY + .36, 0], [.025, .18, .025]).add('s2', '#ff4f6e', [0, HY + .48, 0], .07) } },
  { n: 'Panda', c: '#fbfbff', i: '#1b1730', ec: '#1b1730', m: '#fbfbff', e: 'rund', s: 'kurz', x: k => { mask(k, DARK); HAT.kopfh(k, '#ff4fd8', '#7a3cff') } },
  { n: 'Katze', c: '#f39a3b', i: '#ffc7b0', m: '#fff0dd', e: 'spitz', s: 'kurz', nose: '#e8607a', eye: { c: '#2f6b2a' }, x: k => { HAT.capr(k, '#2c2350', '#ff4fd8'); stripes2(k, '#c86a16') } },
  { n: 'Tiger', c: '#ff9420', i: '#fff0dd', m: '#fff6ea', e: 'rund', s: 'kurz', nose: '#e8607a', eye: { c: '#1b1730', w: '#ffe37a' }, x: k => stripes(k, DARK) },
  { n: 'Astronaut', head: k => { k.add('s', '#f4f6ff', [0, HY, -.07], .44).add('s', '#f2b48c', [0, HY - .02, .1], [.31, .31, .3]).add('t', '#ff8a1f', [0, HY, .2], [.35, .35, .3]).add('s', '#4a2c1c', [0, HY + .2, .12], [.27, .12, .25]).add('b', '#a8483c', [0, HY - .16, .37], [.12, .025, .03]).two('z', '#3fe0ff', [.44, HY, -.04], [.1, .08, .1], [0, 0, Math.PI / 2]); eyes(k, { x: .12, y: 0, z: .355, r: .07 }); k.add('b', '#d5dbee', [0, .55, -.3], [.4, .45, .2]) } },
  { n: 'Hai', c: '#6f8fae', m: '#f3f7ff', x: k => { k.add('c', '#6f8fae', [0, HY + .06, .38], [.3, .42, .22], [Math.PI / 2 - .15, 0, 0]).add('s', '#f3f7ff', [0, HY - .16, .2], [.3, .16, .24]).add('c4', '#56748f', [0, HY + .48, -.12], [.07, .4, .2], [-.4, 0, 0]); for (let i = -2; i < 3; i++) k.add('c4', WHITE, [i * .08, HY - .1, .44 - Math.abs(i) * .035], [.04, .1, .03], [Math.PI, 0, 0]) }, eye: { x: .22, y: .08, z: .26, r: .07, brow: '#3f5a74' } },
  { n: 'Drache', c: '#3fae4a', i: '#bfe86a', m: '#6fce5a', e: 'lang', s: 'kroko', eye: { w: '#ffe37a', brow: '#1f6b2c' }, x: k => { horns(k, '#e8d9a8'); zacken(k, '#ff8a1f'); k.two('s', '#ff8a1f', [.38, .68, -.26], [.27, .2, .035], [0, .5, .5]) } },
  { n: 'Löwe', c: '#f2b04a', i: '#8a4a1a', m: '#ffe9c4', e: 'rund', s: 'kurz', nose: '#6b2d1a', eye: { brow: '#8a4a1a' }, x: k => { mane(k, '#a3501c'); HAT.kette(k, '#ffd21f') } },
  { n: 'Eule', c: '#9a6a3c', m: '#e8c997', x: k => { k.two('s', '#f3dcb4', [.16, HY + .05, .25], [.19, .19, .1]).two('t', '#c9a2ff', [.16, HY + .05, .35], [.14, .14, .1]); HAT.cap(k, '#6b3ec9', '#3fe0ff'); k.two('c4', '#7a4f28', [.32, HY + .3, 0], [.08, .22, .06], [0, 0, -.6]); SNOUT.klein(k, '#ffb020') }, eye: { x: .16, z: .33, r: .105, w: '#ffd34d' } },
  { n: 'Schimpanse', c: '#4a2f26', i: '#d79c78', m: '#e0a882', e: 'gross', s: 'affe', x: k => { k.two('s', '#e0a882', [.12, HY + .06, .25], [.14, .14, .11]); HAT.cap(k, '#7a3cff', '#ff4fd8') } },
  { n: 'Pinguin', c: '#23263f', m: WHITE, x: k => { k.two('s', WHITE, [.13, HY - .03, .19], [.19, .22, .19]); SNOUT.klein(k, '#ff9a1f'); HAT.schal(k, '#16b3a4', '#ff4fa8'); k.add('s', WHITE, [0, .46, .18], [.2, .24, .13]) }, eye: { r: .075, z: .35 } },
  { n: 'Wolf', c: '#8b90a5', i: '#4a4d60', m: '#eef0f8', e: 'spitz', s: 'hund', eye: { w: '#ffe37a', brow: '#4a4d60' }, x: k => { HAT.hood(k, '#33364d'); schwanz(k, '#8b90a5', '#eef0f8') } },
  { n: 'Koala', c: '#9aa3b8', i: '#ffd0dc', m: '#9aa3b8', e: 'gross', x: k => { k.add('s', '#2a2d40', [0, HY - .04, .38], [.09, .14, .08]); HAT.kopfh(k, '#ff8a1f', '#16b3a4') } },
  { n: 'Frosch', c: '#6cc04a', x: k => { k.two('s', '#6cc04a', [.2, HY + .3, .06], .16).add('s', '#c9ec9a', [0, HY - .16, .16], [.33, .17, .24]).add('b', '#2f6b2a', [0, HY - .1, .395], [.36, .025, .03]); HAT.krone(k, '#ffd21f') }, eye: { x: .2, y: .31, z: .17, r: .1 } },
  { n: 'Einhorn', c: '#fdf4ff', i: '#ffc2e6', m: '#ffd9ee', e: 'lang', s: 'pferd', eye: { c: '#7a3cff' }, x: k => { k.add('c', '#ffd34d', [0, HY + .55, .17], [.07, .42, .07], [.35, 0, 0]);['#ff4f6e', '#ff9a1f', '#ffe35a', '#3fd28a', '#3fa8ff', '#9b5cff'].forEach((c, i) => { const a = -.35 + i * .45; k.add('s2', c, [.03 * (i % 2 ? 1 : -1), HY + Math.cos(a) * .4, -Math.sin(a) * .42], [.12, .15, .15]) }) } },
  { n: 'Bär', c: '#7a4a2a', i: '#c08a5c', m: '#c99a6b', e: 'rund', s: 'kurz', x: k => HAT.beanie(k, '#3b3560', '#ff8a1f') },
  { n: 'Hase', c: '#f6f3ff', i: '#ffb3cf', m: WHITE, e: 'hase', s: 'kurz', nose: '#ff7aa5', no: 1, x: k => { HAT.brille(k, DARK, '#ff4f6e'); k.add('b', WHITE, [0, HY - .24, .38], [.09, .1, .04]).add('s', WHITE, [0, .35, -.36], .13) } },
  { n: 'Krake', c: '#ff7a2f', eye: { w: '#ffe37a', brow: '#a8360f', r: .1 }, x: k => { k.add('s', '#ff7a2f', [0, HY + .16, -.05], [.43, .42, .41]); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + .39; k.add('s2', '#ff7a2f', [Math.sin(a) * .36, .42, Math.cos(a) * .36], [.09, .27, .09], [-Math.cos(a) * .5, 0, Math.sin(a) * .5]).add('s2', '#ffb37a', [Math.sin(a) * .49, .22, Math.cos(a) * .49], .09) } } },
  { n: 'Adler', c: '#fbfbff', s: 'haken', m: '#ffb020', no: 1, x: k => { HAT.ski(k, '#5a3320', '#3fd2ff'); for (let i = 0; i < 4; i++) k.add('c4', '#fbfbff', [(i - 1.5) * .1, HY + .38, -.18], [.06, .22, .06], [-.8, 0, 0]); k.two('s', '#5a3320', [.37, .52, -.1], [.09, .3, .2], [0, 0, .25]) } },
  { n: 'Krokodil', c: '#5a9e3e', m: '#79bd55', s: 'kroko', eye: { x: .19, y: .29, z: .2, r: .1, w: '#ffe37a' }, x: k => { k.two('s', '#5a9e3e', [.19, HY + .27, .1], .15); zacken(k, '#ff4fa8'); HAT.kette(k, '#ffd21f') } },
  { n: 'Igel', c: '#e8b88a', i: '#8a4a3a', m: '#f3d3b0', e: 'rund', s: 'hund', eye: { brow: '#5a2540' }, x: k => { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26); const d = new THREE.Vector3(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.1 + .35, -.75).normalize(), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)); k.add('c4', i % 2 ? '#6b2a4a' : '#8a3a4a', [d.x * .46, HY + d.y * .46, d.z * .46], [.085, .34, .085], [q.x, q.y, q.z]) } } },
  { n: 'Alien', c: '#7ee05a', no: 1, x: k => { k.add('s', '#7ee05a', [0, HY + .1, 0], [.42, .4, .38]).two('s', '#17102e', [.17, HY + .05, .29], [.12, .17, .09], [0, 0, .45]).two('s2', '#c9a2ff', [.2, HY + .11, .365], [.03, .04, .02]).two('z', '#7ee05a', [.17, HY + .57, 0], [.02, .26, .02], [0, 0, -.3]).two('s2', '#ff4fd8', [.21, HY + .71, 0], .07).add('b', '#2f7a2a', [0, HY - .2, .32], [.13, .025, .03]) } },
  { n: 'Schwarze Katze', c: '#2b2740', i: '#6b4a7a', m: '#3a3554', e: 'spitz', s: 'kurz', nose: '#ff7aa5', eye: { w: '#d8ff5a' }, x: k => k.add('t', '#7a3cff', [0, .72, .02], [.25, .24, .5], [Math.PI / 2, 0, 0]) },
  { n: 'Zebra', c: '#fbfbff', i: '#1b1730', m: '#3a3550', e: 'lang', s: 'pferd', x: k => { stripes(k, DARK); kamm(k, DARK); HAT.kopfh(k, '#ff4fd8', '#3fe0ff') } },
  { n: 'Giraffe', c: '#ffc04a', i: '#ffe9c4', m: '#ffe0a0', e: 'seite', s: 'pferd', x: k => { k.two('z', '#ffc04a', [.12, HY + .45, 0], [.035, .22, .035]).two('s2', '#8a4a1a', [.12, HY + .58, 0], .07);[[.25, .2, .2], [-.28, .12, .18], [0, .33, .15], [.3, -.1, .1], [-.22, .29, 0]].forEach(([x, y, z]) => k.add('s2', '#b8651c', [x, HY + y, z], [.085, .085, .05], [-y * 2, x * 2.5, 0])) } },
  { n: 'Papagei', c: '#e8263c', s: 'haken', m: '#3a3550', x: k => { k.two('s', WHITE, [.17, HY + .04, .24], [.14, .14, .12]).two('s', '#3b78e7', [.36, .5, -.08], [.09, .3, .2], [0, 0, .25]).two('s2', '#ffd21f', [.38, .62, -.02], [.08, .13, .17], [0, 0, .25]); for (let i = 0; i < 3; i++) k.add('c4', ['#ffd21f', '#e8263c', '#3b78e7'][i], [(i - 1) * .09, HY + .44, -.1], [.06, .26, .06], [-.6, 0, 0]) }, eye: { r: .07, z: .345 } },
  { n: 'Waschbär', c: '#9298ac', i: '#e6e9f5', m: '#f3f5ff', e: 'rund', s: 'hund', x: k => { mask(k, '#2a2d40', [.17, .1, .08]); HAT.capr(k, '#16b3a4', '#ff4fd8'); for (let i = 0; i < 5; i++) k.add('s2', i % 2 ? '#2a2d40' : '#9298ac', [.18 + i * .045, .3 + i * .1, -.36 - i * .015], [.12, .08, .12]) } },
  { n: 'Faultier', c: '#a8805c', m: '#e8d0ac', s: 'kurz', x: k => { k.add('s', '#f0dcbc', [0, HY - .02, .12], [.33, .31, .28]); mask(k, '#6b4630', [.15, .075, .06]); k.add('b', '#4a2f20', [0, HY - .19, .435], [.14, .025, .02]) }, eye: { r: .065, z: .36 } },
  { n: 'Flamingo', c: '#ff6fa5', s: 'flamingo', no: 1, x: k => { HAT.brille(k, '#fff', '#ff9a1f'); k.two('s', '#ff8fbb', [.36, .52, -.08], [.09, .27, .2], [0, 0, .25]).add('c4', '#ff4f8a', [0, HY + .45, -.08], [.06, .25, .1], [-.5, 0, 0]) } },
  { n: 'Eisbär', c: '#a9dcff', i: '#5a9cd0', m: '#e9f7ff', e: 'rund', s: 'kurz', x: k => HAT.schal(k, '#7a3cff', '#3fe0ff') },
  { n: 'Chamäleon', c: '#1fa8a0', x: k => { k.add('c4', '#17807c', [0, HY + .4, -.16], [.13, .5, .34], [-.5, 0, 0]).add('s', '#48cfc0', [0, HY - .12, .25], [.27, .15, .24]).two('s', '#48cfc0', [.27, HY + .08, .2], .15).add('b', '#0f5a58', [0, HY - .11, .475], [.3, .022, .03]).add('t', '#1fa8a0', [.16, .42, -.4], [.14, .14, .3]) }, eye: { x: .31, y: .08, z: .315, r: .07, w: '#ffb020' } },
  { n: 'Hirsch', c: '#b0713c', i: '#ffd9b8', m: '#f0d0a4', e: 'seite', s: 'hund', x: k => { k.two('z', '#e8d3a4', [.2, HY + .52, -.03], [.03, .36, .03], [0, 0, -.35]).two('z', '#e8d3a4', [.33, HY + .57, -.03], [.024, .22, .024], [0, 0, -1.05]).two('z', '#e8d3a4', [.21, HY + .7, -.03], [.022, .2, .022], [0, 0, .3]) } },
  { n: 'Geist', ghost: 1, head: k => { k.add('s', '#f3edff', [0, HY - .02, 0], [.42, .44, .38]).add('k', '#f3edff', [0, .55, 0], [.44, .68, .4]); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; k.add('s2', '#d9ccff', [Math.sin(a) * .36, .23, Math.cos(a) * .33], [.12, .12, .12]) } k.two('s', '#f3edff', [.44, .68, .1], [.14, .09, .09], [0, 0, .5]).two('s', '#231a42', [.14, HY + .03, .34], [.065, .1, .05]).two('s2', WHITE, [.155, HY + .07, .385], .024).add('s', '#e8265f', [0, HY - .15, .36], [.085, .06, .04]).two('s2', '#ffb3d6', [.26, HY - .08, .3], [.055, .035, .03]) } },
  { n: 'T-Rex', c: '#4fb83f', m: '#7fd35f', s: 'kroko', eye: { x: .19, y: .19, z: .24, r: .085, w: '#ffb020', brow: '#256b1e' }, x: k => { zacken(k, '#256b1e'); k.add('c', '#4fb83f', [0, .34, -.45], [.17, .5, .17], [-1.9, 0, 0]) } },
  { n: 'Biene', c: '#ffc91f', no: 1, x: k => { HAT.ski(k, '#2a2140', '#ff7a3c'); k.two('z', DARK, [.14, HY + .48, .05], [.02, .28, .02], [.2, 0, -.35]).two('s2', DARK, [.19, HY + .63, .08], .06).two('s', '#cfeeff', [.32, .78, -.32], [.28, .17, .03], [0, .4, .5]).add('b', DARK, [0, HY - .17, .36], [.15, .025, .03]) } },
  { n: 'Husky', c: '#3f4a66', i: '#e6ebff', m: WHITE, e: 'spitz', s: 'hund', eye: { c: '#1f7fd6' }, x: k => { k.two('s', WHITE, [.17, HY - .07, .2], [.19, .19, .17]).two('s2', WHITE, [.15, HY + .2, .3], [.06, .05, .05]); schwanz(k, '#3f4a66', WHITE) } },
  { n: 'Hamster', c: '#f0a850', i: '#ffd0c0', m: '#fff6e8', e: 'rund', s: 'kurz', nose: '#e8607a', x: k => { k.two('s', '#fff0d8', [.23, HY - .13, .18], [.19, .17, .18]); HAT.band(k, '#ff4f6e') } },
  { n: 'Elefant', c: '#8f9bb8', i: '#ffc2d0', e: 'segel', s: 'ruessel', m: '#8f9bb8', x: k => HAT.cap(k, '#16b3a4', '#ff4fd8') },
  { n: 'Gorilla', c: '#2f2c42', i: '#6b6580', m: '#6b6580', e: 'rund', s: 'affe', eye: { r: .065, brow: '#17142a' }, x: k => { k.add('s', '#2f2c42', [0, HY + .27, -.06], [.27, .24, .29]).two('s', '#6b6580', [.13, HY + .05, .25], [.14, .1, .1]); HAT.kopfh(k, '#ff8a1f', '#ff4fa8') } },
  { n: 'Roter Panda', c: '#c9491f', i: '#fff3e4', m: '#fff3e4', e: 'rund', s: 'kurz', x: k => { k.two('s', '#fff3e4', [.24, HY - .06, .22], [.13, .13, .12]).two('s2', '#fff3e4', [.16, HY + .2, .3], [.075, .04, .04]); for (let i = 0; i < 5; i++) k.add('s2', i % 2 ? '#ffb37a' : '#c9491f', [.18 + i * .045, .3 + i * .1, -.36 - i * .015], [.13, .08, .13]) } },
  { n: 'Schildkröte', c: '#7fae5a', s: 'klein', m: '#b8c96a', eye: { brow: '#3f6b2c' }, x: k => { HAT.band(k, '#e83d6b'); k.add('s', '#6b4a24', [0, .54, -.2], [.4, .38, .25]);[[0, .6], [.2, .72], [-.2, .72], [.2, .42], [-.2, .42]].forEach(([x, y]) => k.add('s2', '#a8803c', [x, y, -.4], [.09, .09, .05])) } },
  { n: 'Eichhörnchen', c: '#d0652a', i: '#ffd9b8', m: '#ffe9d0', e: 'spitz', s: 'kurz', x: k => { k.add('b', WHITE, [0, HY - .24, .37], [.08, .08, .04]).add('s', '#d0652a', [0, .55, -.42], [.17, .36, .17], [-.15, 0, 0]).add('s', '#ff8f4a', [0, .92, -.52], [.18, .2, .18]) } },
  { n: 'Kuh', c: '#fbf4ee', i: '#ffb3c4', m: '#ffb3c4', e: 'seite', s: 'schwein', x: k => { horns(k, '#e8d9a8'); k.add('s', '#5a3a2c', [.19, HY + .13, .2], [.17, .2, .15]).add('s', '#5a3a2c', [-.28, HY + .22, .02], [.13, .15, .17]).add('t', '#ffd21f', [0, HY - .17, .47], [.045, .045, .05]) } },
  { n: 'Schwein', c: '#ff9db5', i: '#e8607a', m: '#ff7d9c', e: 'spitz', s: 'schwein', no: 1, x: k => { HAT.brille(k, DARK, '#3fe0ff'); k.add('t', '#ff7d9c', [0, .36, -.36], [.08, .08, .15]) } },
  { n: 'Pferd', c: '#8a4a28', i: '#d79c78', m: '#6b3820', e: 'lang', s: 'pferd', x: k => { kamm(k, '#2a1712'); k.add('s', '#fff3e4', [0, HY + .12, .33], [.05, .16, .05]) } },
  { n: 'Schneemann', head: k => { k.add('s', '#fbfdff', [0, HY, 0], .39).add('c', '#ff8a1f', [0, HY - .02, .52], [.06, .32, .06], [Math.PI / 2, 0, 0]).two('s2', DARK, [.14, HY + .09, .36], .05); for (let i = -2; i < 3; i++) k.add('s2', DARK, [i * .07, HY - .17 + Math.abs(i) * .022, .345], .024); HAT.beanie(k, '#16b3a4', '#ff4fa8'); HAT.schal(k, '#7a3cff', '#3fe0ff') }, ghost: 2 },
  { n: 'Känguru', c: '#c98a54', i: '#ffd9b8', m: '#f0d0a4', e: 'hase', s: 'hund', x: k => { k.add('s', '#f0d0a4', [0, .42, .22], [.19, .17, .12]).add('s2', '#c98a54', [0, .56, .29], [.1, .1, .07]).two('s2', '#c98a54', [.06, .66, .29], [.03, .07, .02]).add('c', '#c98a54', [0, .32, -.42], [.13, .5, .13], [-1.9, 0, 0]) } },
];
function stripes2(k, c) { k.two('b', c, [.34, HY - .02, .17], [.05, .035, .15], [0, .4, .1]).two('b', c, [.33, HY - .11, .17], [.05, .035, .13], [0, .45, .2]) }

const shade = (c, f) => { const k = new THREE.Color(c); f > 0 ? k.lerp(new THREE.Color('#fff'), f) : k.lerp(new THREE.Color('#000'), -f); return '#' + k.getHexString() };
const cache = new Map();
export function figurGeo(av, col) {
  const key = av + col; if (cache.has(key)) return cache.get(key);
  const T = TIERE[av] || { c: '#ffd9bd', m: '#ffd9bd', x: () => { } }, k = new Kit();
  // Sockel in Spielerfarbe
  k.add('z', shade(col, -.35), [0, .05, 0], [.47, .1, .47]).add('z', col, [0, .12, 0], [.42, .07, .42]).add('t', shade(col, .45), [0, .15, 0], [.4, .4, .12], [Math.PI / 2, 0, 0]);
  if (T.ghost !== 1) {
    const fell = T.c || '#f4f6ff';
    if (T.ghost === 2) k.add('s', '#fbfdff', [0, .45, 0], [.37, .34, .35]).add('s2', DARK, [0, .5, .35], .035).add('s2', DARK, [0, .36, .34], .035);
    else { // Hoodie in Spielerfarbe
      k.two('s', shade(col, -.45), [.15, .2, .05], [.14, .09, .19]);
      k.add('k', col, [0, .5, 0], [.33, .5, .28]).add('s', col, [0, .72, 0], [.245, .12, .21]).add('t', shade(col, -.2), [0, .27, 0], [.29, .25, .22], [Math.PI / 2, 0, 0]);
      k.add('b', shade(col, -.18), [0, .4, .25], [.26, .15, .06], [-.2, 0, 0]).two('z', WHITE, [.055, .64, .235], [.012, .13, .012], [-.3, 0, 0]);
      k.two('s', col, [.31, .54, .05], [.095, .22, .11], [-.25, 0, .4]).two('s2', fell, [.385, .36, .12], .085);
    }
  }
  const n0 = k.p.length;
  if (T.head) T.head(k);
  else {
    k.add('s', T.c, [0, HY, 0], [.39, .375, .36]);
    if (T.e) EARS[T.e](k, T.ec || T.c, T.i);
    if (T.s) SNOUT[T.s](k, T.m, T.nose);
    if (!T.no) eyes(k, T.eye);
    T.x && T.x(k);
  }
  // Kopf in den Nacken: die Kamera schaut von oben, so sieht man die Gesichter
  const N = new THREE.Matrix4().makeTranslation(0, .8, 0).multiply(new THREE.Matrix4().makeRotationX(-.42)).multiply(new THREE.Matrix4().makeTranslation(0, -.8, 0));
  k.p.slice(n0).forEach(p => { if (p.m.elements[13] > .8 || T.s === 'ruessel') p.m.premultiply(N) });
  const g = k.geo(); g.computeBoundingSphere(); cache.set(key, g); return g;
}
export const figurMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .04 });
// Comic-Kontur: Rückseiten, leicht aufgeblasen
export const konturMat = new THREE.MeshBasicMaterial({ color: '#0b0620', side: THREE.BackSide });
konturMat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normal * .022;') };
export function figur(av, col) {
  const g = figurGeo(av, col), o = new THREE.Group(), m = new THREE.Mesh(g, figurMat), k = new THREE.Mesh(g, konturMat);
  m.castShadow = true; m.receiveShadow = false; o.add(m, k); return o;
}
export { THREE };
