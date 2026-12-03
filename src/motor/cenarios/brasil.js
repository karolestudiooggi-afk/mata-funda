// Peças de cenário de Mata Funda: mata viva, sertão, roça, vila e igarapé.
// O que aparece muitas vezes (árvores, palmeiras, capim, milho, cana) vira InstancedMesh: uma chamada de desenho por variante.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MAT, R, V, WIND, crv, deform, fbm, isMobile, lathe, lerp, mk, taperTube } from '../util.js';
import { scene } from '../cena.js';
import { addCol, world } from '../mundo.js';
import { boxGeo, place } from './pecas.js';

const geoOf = gs => mergeGeometries(gs.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) n.deleteAttribute(k); if (!n.attributes.uv) n.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n.attributes.position.count * 2), 2)); return n; }));
const cor = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), t = new THREE.Color(); for (let i = 0; i < p.count; i++) { f(t, p.getX(i), p.getY(i), p.getZ(i)); c[i * 3] = t.r; c[i * 3 + 1] = t.g; c[i * 3 + 2] = t.b; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
const branca = g => cor(g, t => t.setRGB(1, 1, 1));

// ---------------- modelos-base (feitos uma vez) ----------------
let T = null;
function moldes() {
  if (T) return T;
  T = {};
  // copa: bolhas de folhagem com variação de verde (cor por vértice)
  const copa = (n, raio, alt, tons) => {
    const gs = [];
    for (let i = 0; i < n; i++) {
      const r = raio * R(.55, .9), g = new THREE.IcosahedronGeometry(r, 1), a = i / n * 6.28 + R(-.3, .3), d = i ? raio * R(.35, .7) : 0;
      deform(g, v => v.multiplyScalar(1 + fbm(v.x * 2.2, v.y * 2.2, v.z * 2.2, 2) * .28));
      g.scale(1, R(.62, .8), 1); g.translate(Math.cos(a) * d, alt + R(-.2, .5) * raio * .6, Math.sin(a) * d);
      gs.push(cor(g, (t, x, y) => { const k = .75 + .35 * Math.min(1, Math.max(0, (y - alt + raio) / (raio * 2))); t.setHex(tons[i % tons.length]).multiplyScalar(k); }));
    }
    return geoOf(gs);
  };
  const tronco = (alt, r, curva) => taperTube(crv([[0, -.3, 0], [curva * .3, alt * .4, curva * .2], [curva, alt * .8, -curva * .3], [curva * .8, alt, 0]]), 14, 7, t => lerp(r, r * .55, t));
  T.arvore = [0, 1, 2, 3].map(i => {
    const alt = R(3.2, 4.8), c = R(-.5, .5), tons = [[0x3f7a2c, 0x4f8a34, 0x2f6324], [0x5a8a2a, 0x6a9a34, 0x4a7a24], [0x2f5e2a, 0x3a6e30, 0x274e22], [0x7a8a2a, 0x5a7a28, 0x8a9a3a]][i];
    const gal = [tronco(alt, .2, c)];
    for (let k = 0; k < 3; k++) { const a = k * 2.1 + R(-.3, .3); gal.push(taperTube(crv([[c * .7, alt * .7, 0], [c + Math.cos(a) * .7, alt * .95, Math.sin(a) * .7], [c + Math.cos(a) * 1.3, alt * 1.08, Math.sin(a) * 1.3]]), 8, 5, t => lerp(.08, .03, t))); }
    return { tronco: geoOf(gal), copa: copa(5 + i, R(1.5, 2.1), alt + .7, tons), x: c };
  });
  // arbusto
  T.arbusto = [0, 1, 2].map(i => copa(3 + i, R(.7, 1.0), .45, [[0x3a6a2a, 0x4a7a30], [0x5a7a30, 0x4a6a2a], [0x2f5a2a, 0x3f6a2e]][i]));
  // palmeira: tronco curvo com anéis e um leque de folhas
  T.palmeira = [0, 1, 2].map(i => {
    const alt = R(5, 7), cv = R(.6, 1.4), top = V(cv, alt, 0);
    const tr = taperTube(crv([[0, -.3, 0], [cv * .1, alt * .3, 0], [cv * .5, alt * .7, 0], [cv, alt, 0]]), 20, 8, t => lerp(.2, .14, t));
    deform(tr, v => { v.z *= 1 + .08 * Math.max(0, Math.sin(v.y * 9)); });
    const fs = [];
    for (let k = 0; k < 9; k++) {
      const a = k / 9 * 6.28 + R(-.2, .2), len = R(2.2, 3), pg = new THREE.PlaneGeometry(.7, len, 1, 8);
      pg.translate(0, len / 2, 0); deform(pg, v => { const u = v.y / len; v.z = -u * u * len * .55; v.x *= 1 - u * .3; });
      pg.rotateX(-Math.PI / 2 + R(.2, .5)); pg.rotateY(a); pg.translate(top.x, top.y, top.z); fs.push(pg);
    }
    return { tronco: tr, folhas: mergeGeometries(fs) };
  });
  // mandacaru: braços que sobem como candelabro, com gomos
  T.mandacaru = [0, 1, 2].map(i => {
    const gomo = (h, r) => deform(new THREE.CylinderGeometry(r * .8, r, h, 16, 6), v => { const a = Math.atan2(v.x, v.z), k = 1 + .14 * Math.abs(Math.sin(a * 4)); v.x *= k; v.z *= k; if (v.y > h / 2 - .02) v.y += 0; });
    const gs = [place(gomo(R(2.6, 3.6), .2), [0, 1.5, 0])];
    for (let k = 0; k < 2 + i; k++) { const s = k % 2 ? 1 : -1, y = R(1, 1.8), h = R(1, 1.8); gs.push(place(gomo(.5, .14), [s * .3, y, 0], [0, 0, s * Math.PI / 2])); gs.push(place(gomo(h, .15), [s * .55, y + h / 2 - .05, 0])); }
    return geoOf(gs);
  });
  // capim: tufo de folhas finas; flores: pontinhos coloridos
  const tufo = [];
  for (let k = 0; k < 14; k++) { const pg = new THREE.PlaneGeometry(.035, R(.18, .34), 1, 3); pg.translate(0, pg.parameters.height / 2, 0); deform(pg, v => { v.z = (v.y ** 2) * .4; }); pg.rotateY(k / 14 * 6.28 + R(-.3, .3)); pg.rotateZ(R(-.35, .35)); pg.translate(R(-.08, .08), 0, R(-.08, .08)); tufo.push(pg); }
  T.capim = mergeGeometries(tufo);
  T.flor = new THREE.IcosahedronGeometry(.05, 0);
  // milho e cana: talo com folhas
  const talo = (h, r, nf) => { const gs = [new THREE.CylinderGeometry(r * .7, r, h, 5).translate(0, h / 2, 0)]; for (let k = 0; k < nf; k++) { const pg = new THREE.PlaneGeometry(.08, .8, 1, 4); pg.translate(0, .4, 0); deform(pg, v => { v.z = (v.y ** 2) * .5; }); pg.rotateZ(.4); pg.rotateY(k * 2.4); pg.translate(0, h * (.3 + k * .6 / nf), 0); gs.push(pg); } return mergeGeometries(gs.map(g => g.index ? g.toNonIndexed() : g)); };
  T.milho = talo(2.0, .03, 5); T.cana = talo(3.0, .035, 6);
  T.espiga = new THREE.CylinderGeometry(.035, .03, .2, 6);
  // vitória-régia: disco com a borda levantada e o corte
  T.vitoria = deform(new THREE.CircleGeometry(.6, 22, .15, 6.0), v => { v.z = 0; });
  T.vitoria.rotateX(-Math.PI / 2); deform(T.vitoria, v => { const r = Math.hypot(v.x, v.z); if (r > .55) v.y += .05; });
  T.matFolha = new THREE.MeshStandardMaterial({ color: 0x5a8a3a, roughness: .7, side: THREE.DoubleSide });
  T.matMilho = new THREE.MeshStandardMaterial({ color: 0x8a9a4a, roughness: .9, side: THREE.DoubleSide });
  T.matCana = new THREE.MeshStandardMaterial({ color: 0x7a9a4a, roughness: .85, side: THREE.DoubleSide });
  T.matFlor = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8, vertexColors: false });
  return T;
}

// ---------------- plantio em lote ----------------
// acc: [tipo, x, z, escala, variante?]; y(x,z) dá a altura do chão
export function plantar(acc, y, o = {}) {
  const M0 = moldes(), mt = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const lote = (tipo, geo, mat, f, sombra = true) => {
    const it = acc.filter(a => a[0] === tipo && (f.var == null || a[4] === f.var)); if (!it.length) return null;
    const im = new THREE.InstancedMesh(geo, mat, it.length);
    it.forEach((a, i) => { f.m(a, mt); im.setMatrixAt(i, mt); }); im.castShadow = sombra; im.receiveShadow = true; scene.add(im); return im;
  };
  const em = (x, z, s, ry, dy = 0) => mt.compose(V(x, y(x, z) + dy, z), q.setFromEuler(e.set(0, ry, 0)), V(s, s, s));
  for (const tipo of ['arvoreViva', 'borda_mata']) M0.arvore.forEach((A, v) => {
    const sel = a => a[0] === tipo && a[4] % 4 === v;
    const it = acc.filter(sel); if (!it.length) return;
    for (const [geo, mat] of [[A.tronco, MAT.casca], [A.copa, MAT.copa]]) {
      const im = new THREE.InstancedMesh(geo, mat, it.length); it.forEach((a, i) => { em(a[1], a[2], a[3], a[5] || 0, -.1); im.setMatrixAt(i, mt); }); im.castShadow = true; im.receiveShadow = true; scene.add(im);
    }
  });
  M0.arbusto.forEach((g, v) => { const it = acc.filter(a => a[0] === 'arbusto' && a[4] % 3 === v); if (!it.length) return; const im = new THREE.InstancedMesh(g, MAT.copa, it.length); it.forEach((a, i) => { em(a[1], a[2], a[3], a[5] || 0); im.setMatrixAt(i, mt); }); im.castShadow = true; im.receiveShadow = true; scene.add(im); });
  M0.palmeira.forEach((P, v) => {
    const it = acc.filter(a => a[0] === 'palmeira' && a[4] % 3 === v); if (!it.length) return;
    for (const [geo, mat] of [[P.tronco, MAT.casca], [P.folhas, MAT.palma]]) { const im = new THREE.InstancedMesh(geo, mat, it.length); it.forEach((a, i) => { em(a[1], a[2], a[3], a[5] || 0, -.1); im.setMatrixAt(i, mt); }); im.castShadow = true; im.receiveShadow = true; scene.add(im); }
  });
  M0.mandacaru.forEach((g, v) => { const it = acc.filter(a => a[0] === 'mandacaru' && a[4] % 3 === v); if (!it.length) return; const im = new THREE.InstancedMesh(g, MAT.cacto, it.length); it.forEach((a, i) => { em(a[1], a[2], a[3], a[5] || 0); im.setMatrixAt(i, mt); }); im.castShadow = true; im.receiveShadow = true; scene.add(im); });
  lote('capim', M0.capim, o.capimMat || MAT.capim, { m: (a, m) => m.compose(V(a[1], y(a[1], a[2]) - .02, a[2]), q.setFromEuler(e.set(0, a[4] || 0, 0)), V(a[3], a[3] * R(.8, 1.3), a[3])) }, false);
  const flores = acc.filter(a => a[0] === 'flor');
  if (flores.length) {
    const im = new THREE.InstancedMesh(M0.flor, M0.matFlor, flores.length), cs = [0xf2d34a, 0xe8402e, 0xf5f0e0, 0xd070c0, 0xffa030];
    flores.forEach((a, i) => { mt.compose(V(a[1], y(a[1], a[2]) + .12, a[2]), q.identity(), V(1, .6, 1)); im.setMatrixAt(i, mt); im.setColorAt(i, new THREE.Color(cs[i % cs.length])); });
    scene.add(im);
  }
  lote('milho', M0.milho, M0.matMilho, { m: (a, m) => m.compose(V(a[1], y(a[1], a[2]) - .05, a[2]), q.setFromEuler(e.set(R(-.08, .08), a[4] || 0, R(-.08, .08))), V(1, a[3], 1)) });
  lote('cana', M0.cana, M0.matCana, { m: (a, m) => m.compose(V(a[1], y(a[1], a[2]) - .05, a[2]), q.setFromEuler(e.set(R(-.1, .1), a[4] || 0, R(-.1, .1))), V(1, a[3], 1)) });
  lote('vitoria', M0.vitoria, M0.matFolha, { m: (a, m) => m.compose(V(a[1], (o.agua ?? 0) + .02, a[2]), q.setFromEuler(e.set(0, a[4] || 0, 0)), V(a[3], 1, a[3])) }, false);
}

// ---------------- peças grandes ----------------
export function casa(x, y, z, ry, o = {}) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
  const w = o.w || 5, d = o.d || 4, h = o.h || 2.6, parede = o.caiada ? MAT.cal : MAT.barro;
  g.userData.alto = h + 1.35; // onde fica a cumeeira (a Pisadeira pousa ali)
  g.add(mk(boxGeo(w, h, d), parede, [0, h / 2, 0]));
  // telhado de duas águas
  const tl = Math.hypot(d / 2 + .5, 1.4);
  for (const s of [-1, 1]) g.add(mk(boxGeo(w + .8, .12, tl), MAT.telha, [0, h + .7, s * (d / 4 + .12)], [s * Math.atan2(1.4, d / 2 + .5), 0, 0]));
  const tri = new THREE.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, 1.4); tri.closePath();
  for (const s of [-1, 1]) { const tg = new THREE.ShapeGeometry(tri); tg.rotateY(Math.PI / 2); g.add(mk(tg, parede, [s * w / 2 * .999, h, 0], [0, s > 0 ? 0 : Math.PI, 0])); }
  // porta, janelas e a beirada de madeira
  g.add(mk(boxGeo(.9, 1.9, .08), MAT.wood, [-w * .2, .95, d / 2 + .02]));
  g.add(mk(boxGeo(.8, .7, .08), MAT.void, [w * .22, 1.4, d / 2 + .02], [0, 0, 0], 1, false));
  g.add(mk(boxGeo(.95, .08, .12), MAT.wood, [w * .22, 1.02, d / 2 + .06]));
  if (o.luz) { const lm = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .6, .25).multiplyScalar(2) }); g.add(mk(boxGeo(.7, .6, .02), lm, [w * .22, 1.4, d / 2 + .03], [0, 0, 0], 1, false)); }
  if (o.varanda) { g.add(mk(boxGeo(w, .1, 1.6), MAT.telha, [0, h + .05, d / 2 + .75], [-.2, 0, 0])); for (const s of [-1, 1]) g.add(mk(new THREE.CylinderGeometry(.06, .06, h, 6), MAT.wood, [s * (w / 2 - .2), h / 2, d / 2 + 1.4])); }
  const c = Math.cos(ry), sn = Math.sin(ry);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j += 2) addCol(x + c * i * w * .33 + sn * j * d * .25, z - sn * i * w * .33 + c * j * d * .25, Math.min(w, d) * .36);
  return g;
}
export function palafita(x, y, z, ry, agua) {
  const g = casa(x, Math.max(y, agua) + 1.2, z, ry, { w: 4, d: 3.4, h: 2.3, luz: R(0, 1) < .5 });
  for (const sx of [-1.8, 0, 1.8]) for (const sz of [-1.5, 1.5]) g.add(mk(new THREE.CylinderGeometry(.08, .1, 3, 6), MAT.wood, [sx, -1.2, sz]));
  g.add(mk(boxGeo(4.6, .12, 4), MAT.wood, [0, -.05, 0]));
  return g;
}
export function cerca(x0, z0, x1, z1, y) {
  const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(x1 - x0, z1 - z0), gs = [];
  for (let s = 0; s <= L; s += 1.6) { const t = s / L, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; gs.push(place(new THREE.CylinderGeometry(.06, .07, 1.3, 5), [x, y(x, z) + .6, z], [R(-.05, .05), 0, R(-.06, .06)])); }
  for (const hh of [.45, .95]) gs.push(place(boxGeo(.05, .1, L), [(x0 + x1) / 2, y((x0 + x1) / 2, (z0 + z1) / 2) + hh, (z0 + z1) / 2], [0, ry, R(-.03, .03)]));
  return gs;
}
export function bandeirinhas(x0, z0, x1, z1, y, alt = 4.4) {
  const g = new THREE.Group(); scene.add(g);
  for (const [x, z] of [[x0, z0], [x1, z1]]) g.add(mk(new THREE.CylinderGeometry(.06, .07, alt + .3, 6), MAT.wood, [x, y(x, z) + alt / 2, z]));
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / .32), y0 = y(x0, z0) + alt, y1 = y(x1, z1) + alt;
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-.11, 0, 0, .11, 0, 0, 0, -.24, 0], 3)); tri.computeVertexNormals();
  const im = new THREE.InstancedMesh(tri, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8 }), n), mt = new THREE.Matrix4(), q = new THREE.Quaternion(), cs = [0xe8402e, 0xf2c22a, 0x2a62b8, 0x3e9a40, 0xf5f0e0, 0xd060a0];
  const ry = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2, pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n; pts.push(V(lerp(x0, x1, t), lerp(y0, y1, t) - Math.sin(t * Math.PI) * .6, lerp(z0, z1, t))); }
  for (let i = 0; i < n; i++) { const p = pts[i].clone().lerp(pts[i + 1], .5); mt.compose(p, q.setFromEuler(new THREE.Euler(0, ry, 0)), V(1, 1, 1)); im.setMatrixAt(i, mt); im.setColorAt(i, new THREE.Color(cs[i % cs.length])); }
  g.add(im); g.add(mk(taperTube(new THREE.CatmullRomCurve3(pts), n * 2, 4, () => .008), MAT.rope));
  const base = im.position.clone(); world.update.push(t => { im.position.x = base.x + Math.sin(t * 1.7) * .03; });
  return g;
}
export function cupinzeiro(x, y, z) {
  const g = deform(lathe([[.7, 0], [.62, .4], [.48, .9], [.3, 1.4], [.12, 1.75], [0, 1.85]], 16), v => v.multiplyScalar(1 + .12 * fbm(v.x * 3, v.y * 3, v.z * 3, 2)));
  const m = mk(g, MAT.barro, [x, y - .05, z], [0, R(0, 6), 0], R(.8, 1.3)); scene.add(m); addCol(x, z, .7); return m;
}
export function roda(x, y, z, ry) {
  // roda d'água do engenho velho, ainda girando devagar
  const g = new THREE.Group(); g.position.set(x, y + 2.3, z); g.rotation.y = ry; scene.add(g);
  const inner = new THREE.Group(); g.add(inner);
  for (const s of [-.35, .35]) inner.add(mk(new THREE.TorusGeometry(2, .08, 6, 28), MAT.wood, [0, 0, s]));
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; inner.add(mk(boxGeo(.1, 2, .1), MAT.wood, [Math.cos(a), Math.sin(a), 0], [0, 0, a - Math.PI / 2])); inner.add(mk(boxGeo(.5, .08, .8), MAT.wood, [Math.cos(a) * 2.05, Math.sin(a) * 2.05, 0], [0, 0, a])); }
  inner.add(mk(new THREE.CylinderGeometry(.2, .2, 1.2, 10), MAT.wood, [0, 0, 0], [Math.PI / 2, 0, 0]));
  world.update.push(t => { inner.rotation.z = -t * .25; });
  for (const s of [-1, 1]) scene.add(mk(boxGeo(.3, 2.6, .3), MAT.wood, [x + Math.cos(ry) * s * .7, y + 1.3, z - Math.sin(ry) * s * .7]));
  addCol(x, z, 1.6); return g;
}
export function arvoreGigante(x, y, z, s = 1) {
  // sumaúma: raízes em tábua, tronco grosso e copa lá no alto
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); scene.add(g);
  g.add(mk(taperTube(crv([[0, -.5, 0], [.2, 5, .1], [-.1, 11, 0], [0, 15, 0]]), 20, 12, t => lerp(1.1, .6, t)), MAT.casca));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + R(-.2, .2), sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(2.6, 0); sh.quadraticCurveTo(1.2, .6, .3, 3.2); sh.lineTo(0, 3.2); sh.closePath(); const sg = new THREE.ExtrudeGeometry(sh, { depth: .25, bevelEnabled: false }); sg.translate(0, 0, -.125); g.add(mk(sg, MAT.casca, [0, -.1, 0], [0, a, 0])); }
  const M0 = moldes(); for (let k = 0; k < 4; k++) { const a = k * 1.57, c = mk(M0.arvore[k % 4].copa, MAT.copa, [Math.cos(a) * 3, 11, Math.sin(a) * 3], [0, a, 0], 2.2); g.add(c); }
  for (let k = 0; k < 8; k++) { const a = R(0, 6.28), r = R(1.5, 5); g.add(mk(taperTube(crv([[Math.cos(a) * r, 15, Math.sin(a) * r], [Math.cos(a) * r * 1.1, 9, Math.sin(a) * r * 1.1], [Math.cos(a) * r, R(3, 6), Math.sin(a) * r]]), 10, 4, () => .04), MAT.casca)); } // cipós
  addCol(x, z, 1.6 * s); return g;
}

// ---------------- bordas vivas ----------------
// a mata fechada que cerca o caminho: árvores e arbustos (só visual; o limite de onde se anda é da fase)
export function bordaMata(pts, acc, dens = 1) {
  for (const [x0, z0, x1, z1] of pts) {
    const L = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / L, nz = (x1 - x0) / L;
    for (let s = 0; s < L; s += 2.2 / dens) {
      const t = s / L, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      for (const off of [R(.4, 1.4), R(2.4, 4)]) { const side = 1; acc.push(['borda_mata', x + nx * off * side, z + nz * off * side, R(.8, 1.25), Math.floor(R(0, 4)), R(0, 6.3)]); }
      acc.push(['arbusto', x + nx * R(-.2, .5), z + nz * R(-.2, .5), R(.8, 1.3), Math.floor(R(0, 3)), R(0, 6.3)]);
    }
  }
}
export function bordaCana(pts, acc) {
  for (const [x0, z0, x1, z1] of pts) {
    const L = Math.hypot(x1 - x0, z1 - z0), nx = -(z1 - z0) / L, nz = (x1 - x0) / L;
    for (let s = 0; s < L; s += .35) for (let r = 0; r < 4; r++) { const t = s / L, off = .2 + r * .45 + R(-.15, .15); acc.push(['cana', x0 + (x1 - x0) * t + nx * off, z0 + (z1 - z0) * t + nz * off, R(.85, 1.2), R(0, 6.3)]); }
  }
}

// ---------------- vagalumes ----------------
export function vagalumes(box, n = isMobile ? 160 : 380, c = [.85, 1, .35]) {
  const pos = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = R(box[0], box[1]); pos[i * 3 + 1] = R(.3, 3.2); pos[i * 3 + 2] = R(box[2], box[3]); seed[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uTime: WIND.uTime, uC: { value: new THREE.Color(...c) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uTime; attribute float aSeed; varying float vA;
      void main(){ vec3 p = position; float t = uTime*.35 + aSeed*60.;
        p += vec3(sin(t*1.3)*.9, sin(t*.9 + aSeed*7.)*.4, cos(t*1.1)*.9);
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
        gl_PointSize = 34. * (.6 + aSeed*.6) / -mv.z;
        vA = smoothstep(.55, 1., sin(uTime*(1.2 + aSeed*1.6) + aSeed*40.)*.5 + .5); }`,
    fragmentShader: `uniform vec3 uC; varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., d); gl_FragColor = vec4(uC * a * a * vA * 3., 1.); }`,
  });
  scene.add(new THREE.Points(g, m));
}
