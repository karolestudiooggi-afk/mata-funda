// Guarda-roupa de Mata Funda: corpo humano sobre o esqueleto articulado (pele, roupas, cabelo, chapéu)
// e, com ele, os quatro Guardiões, os Assombrados e os Encantados.
// Alturas "absolutas" são do modelo em pé (quadril em Y0 = .98); down() leva para o espaço do quadril/tronco.
import * as THREE from 'three';
import { MAT, R, UP, V, crv, deform, glow, lathe, lerp, mk, nz, sstep, taperTube } from '../motor/util.js';
import { M, Y0, buildRig, down, segGeo } from './rig.js';

const lados = J => [[-1, J.thR, J.knR], [1, J.thL, J.knL]];
const bracos = J => [[M, J.shM, J.elM], [-M, J.shO, J.elO]];
const tint = (m, hex, k = 1) => { const c = m.clone(); c.color = new THREE.Color(hex).multiplyScalar(k); c.onBeforeCompile = m.onBeforeCompile; return c; };

// ---------------- corpo ----------------
function pescoco(J, pele, r = .05) { J.torso.add(down(mk(new THREE.CylinderGeometry(r * .92, r, .14, 14), pele, [0, 1.53, .0]))); }
function bracosPele(J, pele, k = 1) {
  for (const [, sh, el] of bracos(J)) {
    sh.add(mk(segGeo(.27, [[.056 * k, 0], [.052 * k, .5], [.045 * k, 1]]), pele));
    el.add(mk(new THREE.SphereGeometry(.045 * k, 12, 10), pele));
    el.add(mk(segGeo(.25, [[.045 * k, 0], [.043 * k, .45], [.034 * k, 1]]), pele));
  }
}
function maos(J, pele, o = {}) {
  for (const [s, , el] of bracos(J)) {
    const k = o.k || 1;
    el.add(mk(new THREE.SphereGeometry(.04 * k, 12, 10), pele, [0, -.29, .004], [0, 0, 0], [1, 1.3, .62]));
    el.add(mk(new THREE.SphereGeometry(.016 * k, 8, 6), pele, [s * .03 * k, -.27, .02], [0, 0, 0], [1, 1.8, 1]));
    if (o.unhas) for (let i = 0; i < 4; i++) el.add(mk(new THREE.ConeGeometry(.008 * k, o.unhas, 5), MAT.horn, [(-.018 + i * .012) * k, -.33 - o.unhas * .45, .014], [Math.PI, 0, 0]));
  }
}
function pernasPele(J, pele, k = 1) {
  for (const [, th, kn] of lados(J)) {
    th.add(mk(segGeo(.44, [[.074 * k, 0], [.07 * k, .4], [.054 * k, 1]]), pele));
    kn.add(mk(new THREE.SphereGeometry(.054 * k, 12, 10), pele));
    kn.add(mk(segGeo(.42, [[.052 * k, 0], [.055 * k, .28], [.036 * k, 1]]), pele));
  }
}
function pes(J, tipo, mat, pele) {
  for (const [, , kn] of lados(J)) {
    if (tipo === 'bota') {
      kn.add(mk(lathe([[.062, 0], [.066, .06], [.06, .24], [.066, .3], [.07, .32]], 18, 0), mat, [0, -.525, 0]));
      kn.add(mk(new THREE.SphereGeometry(.066, 14, 10), mat, [0, -.495, .07], [0, 0, 0], [.9, .6, 1.85]));
    } else {
      kn.add(mk(new THREE.SphereGeometry(.058, 14, 10), pele, [0, -.5, .065], [0, 0, 0], [.85, .5, 1.8]));
      if (tipo === 'alpargata') { kn.add(mk(new THREE.BoxGeometry(.11, .02, .23), MAT.couroCru, [0, -.522, .065])); kn.add(mk(new THREE.TorusGeometry(.05, .008, 6, 16, Math.PI), MAT.couroCru, [0, -.5, .07], [0, 0, 0], [1, .8, 1])); }
    }
  }
}
// ---------------- roupas ----------------
function camisa(J, mat, o = {}) {
  const L = o.larg || 1;
  J.torso.add(down(mk(deform(lathe([[.168 * L, .9], [.172 * L, 1.0], [.19 * L, 1.14], [.205 * L, 1.26], [.213 * L, 1.33], [.195 * L, 1.41], [.135 * L, 1.49], [.072, 1.525], [0, 1.53]], 40), v => {
    v.z *= .76; const a = Math.atan2(v.x, v.z); v.x *= 1 + .012 * Math.sin(a * 9 + v.y * 20); if (o.decote && v.z > .05 && v.y > 1.42) v.z -= .02;
  }), mat)));
  const manga = o.mangas || 'longa';
  for (const [, sh, el] of bracos(J)) {
    if (manga === 'nenhuma') continue;
    sh.add(mk(segGeo(manga === 'curta' ? .15 : .27, [[.074 * L, 0], [.072 * L, .5], [manga === 'curta' ? .07 * L : .062, 1]]), mat));
    if (manga === 'longa') { el.add(mk(new THREE.SphereGeometry(.058, 12, 10), mat)); el.add(mk(segGeo(.24, [[.06, 0], [.056, .7], [.054, 1]]), mat)); }
  }
}
function calca(J, mat, o = {}) {
  J.hips.add(down(mk(deform(lathe([[.195, .8], [.205, .88], [.192, .96], [.178, 1.0]], 32), v => { v.z *= .8; }), mat)));
  const curta = o.curta; // bermuda até o joelho
  for (const [, th, kn] of lados(J)) {
    th.add(mk(segGeo(curta ? .36 : .44, [[.09, 0], [.09, .3], [curta ? .082 : .074, 1]]), mat));
    if (!curta) { kn.add(mk(new THREE.SphereGeometry(.07, 12, 10), mat)); kn.add(mk(segGeo(o.capri ? .25 : .42, [[.068, 0], [.064, .6], [.06, 1]]), mat)); }
  }
}
function saia(J, mat, o = {}) {
  const fim = o.fim ?? .32, roda = o.roda || 1;
  J.hips.add(down(mk(deform(lathe([[.3 * roda, fim], [.27 * roda, fim + .2], [.235, .72], [.2, .88], [.18, 1.0]], 48), v => {
    const a = Math.atan2(v.x, v.z), f = 1 + .07 * Math.sin(a * 11 + v.y) * sstep(.95, fim, v.y); v.x *= f; v.z *= f * .86;
    if (v.y < fim + .02) v.y += .03 * nz(a * 4, 3.1);
  }), mat)));
}
function cinto(J, mat, y = 1.0, fivela = MAT.brass) {
  J.hips.add(down(mk(new THREE.TorusGeometry(.183, .018, 8, 36), mat, [0, y, 0], [Math.PI / 2, 0, 0], [1, .8, 1])));
  if (fivela) J.hips.add(down(mk(new THREE.BoxGeometry(.05, .04, .02), fivela, [0, y, .152])));
}
function lencoPescoco(J, mat) {
  J.torso.add(down(mk(new THREE.TorusGeometry(.075, .022, 8, 20), mat, [0, 1.5, .01], [Math.PI / 2 - .2, 0, 0], [1, .9, 1])));
  J.torso.add(down(mk(new THREE.ConeGeometry(.05, .11, 3), mat, [0, 1.43, .1], [Math.PI + .3, 0, 0], [1, 1, .3])));
}
function colar(J, mat, n = 14, r = .12, y = 1.47, z = .02) {
  for (let i = 0; i < n; i++) { const a = -1.1 + i / (n - 1) * 2.2; J.torso.add(down(mk(new THREE.SphereGeometry(.011, 6, 5), mat, [Math.sin(a) * r, y - Math.cos(a) * .045 - .02, Math.cos(a) * r * .8 + z]))); }
}
// ---------------- cabeça ----------------
function rosto(J, pele, o = {}) {
  const h = J.head;
  h.add(mk(new THREE.SphereGeometry(.1, 30, 22), pele, [0, .03, .005], [0, 0, 0], [.92, 1.1, 1.02]));
  h.add(mk(new THREE.SphereGeometry(.074, 20, 14), pele, [0, -.035, .03], [0, 0, 0], [1, .82, 1]));            // queixo
  h.add(mk(new THREE.ConeGeometry(.016, .045, 8), pele, [0, .012, .108], [Math.PI / 2 + .25, 0, 0], [1, 1, .9])); // nariz
  for (const s of [-1, 1]) h.add(mk(new THREE.SphereGeometry(.022, 10, 8), pele, [s * .09, .02, -.005], [0, 0, 0], [.45, 1, .75]));
  if (o.olhosBrilho) {
    for (const s of [-1, 1]) { h.add(mk(new THREE.SphereGeometry(.022, 10, 8), MAT.void, [s * .034, .03, .084], [0, 0, 0], [1.3, .9, .6], false)); h.add(mk(new THREE.SphereGeometry(.009, 8, 6), J.eyeMat, [s * .034, .03, .093], [0, 0, 0], [1.3, .8, 1], false)); }
  } else {
    for (const s of [-1, 1]) {
      h.add(mk(new THREE.SphereGeometry(.016, 10, 8), MAT.algodao, [s * .034, .03, .087], [0, 0, 0], [1.2, .75, .6], false));
      h.add(mk(new THREE.SphereGeometry(.0085, 8, 6), MAT.olho, [s * .034, .03, .097], [0, 0, 0], 1, false));
      h.add(mk(new THREE.BoxGeometry(.036, .008, .012), o.corSobrancelha || MAT.cabelo, [s * .034, .052, .094], [0, 0, s * -.12], 1, false));
    }
  }
  h.add(mk(new THREE.BoxGeometry(.032, .006, .01), MAT.void, [0, -.045, .1], [0, 0, 0], 1, false)); // boca
  if (o.bigode) h.add(mk(new THREE.TorusGeometry(.026, .009, 6, 14, Math.PI), o.corCabelo || MAT.cabelo, [0, -.032, .1], [0, 0, Math.PI], [1.3, .7, 1]));
  if (o.barba) h.add(mk(new THREE.SphereGeometry(.078, 16, 12, 0, Math.PI * 2, Math.PI * .45, Math.PI * .55), o.corCabelo || MAT.cabelo, [0, -.02, .028], [0, 0, 0], [1.02, 1, 1.02]));
}
function cabelo(J, tipo, mat) {
  const h = J.head;
  if (tipo === 'careca') return;
  const capa = (k = 1, cob = 1.25) => h.add(mk(new THREE.SphereGeometry(.107 * k, 28, 18, 0, Math.PI * 2, 0, cob), mat, [0, .035, -.006], [-.35, 0, 0], [.95, 1.1, 1.06]));
  if (tipo === 'cacheado') {
    const g = deform(new THREE.SphereGeometry(.118, 30, 20, 0, Math.PI * 2, 0, 1.5), v => v.multiplyScalar(1 + .12 * Math.abs(nz(v.x * 60, v.y * 60 + v.z * 40))));
    h.add(mk(g, mat, [0, .045, -.01], [-.4, 0, 0], [1, 1.05, 1.08]));
    return;
  }
  capa(1, tipo === 'curto' ? 1.15 : 1.3);
  if (tipo === 'longo' || tipo === 'solto') {
    const g = new THREE.CylinderGeometry(.1, tipo === 'solto' ? .2 : .14, tipo === 'solto' ? .62 : .36, 20, 6, true, Math.PI * .55, Math.PI * .9);
    h.add(mk(deform(g, v => { v.x += .01 * nz(v.y * 30, v.x * 20); }), mat, [0, tipo === 'solto' ? -.24 : -.12, -.035], [0, Math.PI, 0]));
  }
  if (tipo === 'trancas') {
    h.add(mk(taperTube(crv([[0, .0, -.1], [0, -.12, -.13], [.01, -.3, -.12], [0, -.45, -.1]]), 24, 7, t => lerp(.03, .016, t)), mat));
    h.add(mk(new THREE.SphereGeometry(.018, 8, 6), MAT.panoVermelho, [0, -.45, -.1]));
  }
  if (tipo === 'coque') h.add(mk(new THREE.SphereGeometry(.05, 16, 12), mat, [0, .07, -.095], [0, 0, 0], [1.1, 1, .9]));
}
function chapeu(J, tipo) {
  const h = J.head, g = new THREE.Group(); g.position.set(0, .085, -.004); g.rotation.x = -.08; h.add(g);
  if (tipo === 'couro') {
    // chapéu de couro de vaqueiro: copa redonda e a aba da frente dobrada para cima, com estrelas
    g.add(mk(lathe([[.112, 0], [.116, .05], [.105, .1], [.07, .13], [0, .14]], 28), MAT.couroCru));
    g.add(mk(deform(new THREE.RingGeometry(.1, .2, 40, 2), v => { const z = -v.y; v.set(v.x, 0, z); const k = sstep(.02, .2, z); v.y = k * .14 * (Math.hypot(v.x, v.z) / .2) + .01; v.x *= 1 - k * .1; }), MAT.couroCru));
    for (let i = 0; i < 5; i++) { const a = -.8 + i * .4; g.add(mk(new THREE.OctahedronGeometry(.012, 0), MAT.brass, [Math.sin(a) * .16, .1, Math.cos(a) * .135])); }
    g.add(mk(new THREE.TorusGeometry(.114, .008, 6, 28), MAT.couroCru, [0, .02, 0], [Math.PI / 2, 0, 0]));
  } else if (tipo === 'palha') {
    g.add(mk(lathe([[.11, 0], [.11, .07], [.09, .11], [0, .12]], 24), MAT.palha));
    g.add(mk(deform(new THREE.RingGeometry(.1, .25, 36, 2), v => { const r = Math.hypot(v.x, v.y); v.set(v.x, -sstep(.15, .25, r) * .04, -v.y); }), MAT.palha));
    g.add(mk(new THREE.TorusGeometry(.111, .01, 6, 24), MAT.panoVermelho, [0, .02, 0], [Math.PI / 2, 0, 0]));
  } else if (tipo === 'furado') {
    g.add(mk(deform(lathe([[.11, 0], [.11, .07], [.09, .11], [0, .12]], 18), v => { v.y += .015 * nz(v.x * 30, v.z * 30); }), MAT.palhaSeca));
    g.add(mk(deform(new THREE.RingGeometry(.1, .24, 24, 2), v => { const r = Math.hypot(v.x, v.y); v.set(v.x * (1 + .1 * nz(v.x * 9, v.y * 9)), -sstep(.12, .24, r) * .06 + .02 * nz(v.x * 20, 3), -v.y); }), MAT.palhaSeca));
  } else if (tipo === 'feitor') {
    g.add(mk(lathe([[.112, 0], [.112, .1], [.1, .14], [0, .145]], 24), MAT.panoPreto));
    g.add(mk(deform(new THREE.RingGeometry(.1, .27, 36, 2), v => { const r = Math.hypot(v.x, v.y); v.set(v.x, sstep(.18, .27, r) * .02, -v.y); }), MAT.panoPreto));
    g.add(mk(new THREE.TorusGeometry(.113, .008, 6, 24), MAT.rust, [0, .02, 0], [Math.PI / 2, 0, 0]));
  } else if (tipo === 'lenco') {
    g.add(mk(new THREE.SphereGeometry(.116, 24, 16, 0, Math.PI * 2, 0, 1.5), MAT.chitaAzul, [0, -.06, -.01], [-.45, 0, 0], [1, 1.05, 1.08]));
    g.add(mk(new THREE.SphereGeometry(.03, 10, 8), MAT.chitaAzul, [0, -.08, -.115]));
  }
}
// manchas de ferrugem acesas nos Assombrados
function ferrugem(J, n = 10, k = 1) {
  const alvos = [[J.torso, () => V(R(-.15, .15), R(-.0, .45), R(.1, .17) * (R(0, 1) < .5 ? 1 : -1))], [J.shM, () => V(R(-.03, .03), R(-.25, -.02), .05)], [J.shO, () => V(R(-.03, .03), R(-.25, -.02), .05)], [J.thR, () => V(.0, R(-.4, -.05), .07)], [J.thL, () => V(.0, R(-.4, -.05), .07)], [J.head, () => V(R(-.05, .05), R(-.02, .1), .09)]];
  for (let i = 0; i < n; i++) { const [p, f] = alvos[i % alvos.length]; p.add(mk(new THREE.SphereGeometry(R(.018, .035) * k, 8, 6), MAT.ferrugem, f().toArray(), [R(0, 3), R(0, 3), 0], [1, R(.5, 1.2), .35], false)); }
}
function tufos(par, mat, n, y0, y1, r, abs = true) {
  const im = new THREE.InstancedMesh(new THREE.ConeGeometry(.02, .12, 4), mat, n), mt = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const a = R(0, 6.28), y = R(y0, y1); q.setFromUnitVectors(UP, V(Math.sin(a), -R(.5, 1.5), Math.cos(a)).normalize()); mt.compose(V(Math.sin(a) * r, (abs ? y - Y0 : y), Math.cos(a) * r * .8), q, V(1, R(.7, 1.4), 1)); im.setMatrixAt(i, mt); }
  par.add(im);
}

// ============================================================
//  OS GUARDIÕES
// ============================================================
export function modeloJaci() {
  const J = buildRig({ bare: true, weapon: 'remo', detail: 2, eye: 0xffffff });
  const pele = MAT.pele;
  pernasPele(J, pele, .95); bracosPele(J, pele, .95); maos(J, pele); pescoco(J, pele, .046); pes(J, 'descalco', null, pele);
  calca(J, MAT.panoAzul, { capri: true });
  camisa(J, MAT.chita, { mangas: 'curta', larg: .94, decote: true });
  // faixa vermelha amarrada na cintura, com as pontas caindo
  J.hips.add(down(mk(new THREE.TorusGeometry(.18, .028, 8, 32), MAT.panoVermelho, [0, .98, 0], [Math.PI / 2, 0, 0], [1, .8, 1])));
  for (const s of [-1, 1]) J.hips.add(down(mk(new THREE.BoxGeometry(.05, .26, .012), MAT.panoVermelho, [.12 + s * .025, .84, .13], [0, .4, s * .1])));
  colar(J, MAT.wood, 16, .11, 1.47, .02); colar(J, MAT.panoVermelho, 5, .09, 1.44, .04);
  for (const [, , kn] of lados(J)) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; kn.add(mk(new THREE.SphereGeometry(.009, 6, 5), MAT.wood, [Math.sin(a) * .045, -.44, Math.cos(a) * .045])); } // tornozeleira de sementes
  rosto(J, pele, { }); cabelo(J, 'trancas', MAT.cabelo);
  J.head.add(mk(new THREE.TorusGeometry(.105, .01, 6, 30), MAT.panoAmarelo, [0, .07, -.01], [Math.PI / 2 - .35, 0, 0], [1, 1.1, 1])); // faixa no cabelo
  J.finish(); return J;
}
export function modeloBento() {
  const J = buildRig({ bare: true, weapon: 'facao', detail: 2, scale: 1.07, eye: 0xffffff });
  const pele = MAT.peleEscura;
  bracosPele(J, pele, 1.08); maos(J, MAT.couroCru, { k: 1.1 }); pescoco(J, pele, .056);
  calca(J, MAT.panoMarrom);
  // perneiras de couro sobre a calça e botas
  for (const [, th, kn] of lados(J)) { th.add(mk(segGeo(.42, [[.1, 0], [.1, .4], [.085, 1]]), MAT.couroCru, [0, -.02, 0])); kn.add(mk(segGeo(.3, [[.078, 0], [.074, 1]]), MAT.couroCru)); }
  pes(J, 'bota', MAT.leather);
  camisa(J, MAT.algodao, { mangas: 'longa', larg: 1.06 });
  // gibão de couro aberto na frente, com as abas e o guarda-peito
  J.torso.add(down(mk(deform(lathe([[.2, .86], [.205, 1.0], [.222, 1.14], [.232, 1.27], [.236, 1.34], [.21, 1.42], [.15, 1.5], [.1, 1.535]], 44, .42, Math.PI * 2 - .84), v => { v.z *= .8; if (v.y < .9) v.y -= .02 * Math.abs(nz(Math.atan2(v.x, v.z) * 5, 2)); }), MAT.gibao)));
  J.torso.add(down(mk(new THREE.BoxGeometry(.2, .26, .02), MAT.couroCru, [0, 1.25, .19], [-.08, 0, 0])));
  for (let i = 0; i < 3; i++) J.torso.add(down(mk(new THREE.SphereGeometry(.01, 6, 5), MAT.brass, [0, 1.17 + i * .07, .203])));
  for (const [, sh, el] of bracos(J)) { sh.add(mk(segGeo(.27, [[.084, 0], [.08, .5], [.074, 1]]), MAT.gibao)); el.add(mk(segGeo(.24, [[.07, 0], [.066, .6], [.07, 1]]), MAT.gibao)); }
  cinto(J, MAT.leatherDark, .99);
  J.hips.add(down(mk(new THREE.BoxGeometry(.06, .16, .04), MAT.leatherDark, [.17, .9, .08], [0, -.4, 0]))); // bainha
  rosto(J, pele, { bigode: true }); cabelo(J, 'curto', MAT.cabelo); chapeu(J, 'couro');
  J.finish(); return J;
}
export function modeloTico() {
  const J = buildRig({ bare: true, weapon: 'bastao', detail: 2, scale: .9, eye: 0xffffff });
  const pele = MAT.pele;
  pernasPele(J, pele, .9); bracosPele(J, pele, .9); maos(J, pele, { k: .95 }); pescoco(J, pele, .045); pes(J, 'descalco', null, pele);
  calca(J, MAT.panoMarrom, { curta: true });
  camisa(J, MAT.panoVerde, { mangas: 'curta', larg: .92 });
  J.torso.add(down(mk(new THREE.BoxGeometry(.14, .1, .01), MAT.panoAmarelo, [0, 1.27, .165]))); // remendo
  lencoPescoco(J, MAT.panoVermelho);
  // fitas do redemoinho presas nos pulsos, sempre balançando
  const fitas = [];
  for (const [, , el] of bracos(J)) { const f = new THREE.Group(); f.position.set(0, -.24, 0); el.add(f); const pg = new THREE.PlaneGeometry(.02, .22, 1, 6); pg.translate(0, -.11, 0); f.add(mk(pg, MAT.panoVerde, [0, 0, 0], [0, 0, .4])); f.add(mk(pg, MAT.panoAmarelo, [.01, 0, 0], [0, 1, -.4])); fitas.push(f); }
  J.ticks.push(t => fitas.forEach((f, i) => { f.rotation.x = Math.sin(t * 7 + i) * .5; f.rotation.y = t * 3 + i; }));
  rosto(J, pele, {}); cabelo(J, 'cacheado', MAT.cabelo);
  J.finish(); return J;
}
export function modeloZefa() {
  const J = buildRig({ bare: true, weapon: 'ramo', detail: 2, scale: .93, eye: 0xffffff, orb: true, orbColor: 0xd8ff8a, orbR: .05 });
  const pele = MAT.peleClara;
  bracosPele(J, pele, .92); maos(J, pele, { k: .95 }); pescoco(J, pele, .045);
  pernasPele(J, pele, .85); pes(J, 'alpargata', null, pele);
  saia(J, MAT.chita, { fim: .12, roda: 1.05 });
  // avental branco
  J.hips.add(down(mk(deform(new THREE.CylinderGeometry(.2, .27, .62, 18, 6, true, -.9, 1.8), v => { v.z *= .9; v.x += .006 * Math.sin(v.y * 30); }), MAT.algodao, [0, .66, .025])));
  camisa(J, MAT.algodao, { mangas: 'longa', larg: .96 });
  // xale nos ombros
  J.torso.add(down(mk(deform(lathe([[.24, 1.25], [.25, 1.34], [.22, 1.43], [.15, 1.5], [.1, 1.52]], 40), v => { v.z *= .82; if (v.z > .05) v.y -= .1 * sstep(.05, .2, v.z) * (1 - Math.abs(v.x) / .25); }), MAT.panoMarrom)));
  // terço comprido no pescoço, com a cruz
  colar(J, MAT.wood, 22, .1, 1.44, .04);
  J.torso.add(down(mk(new THREE.BoxGeometry(.008, .05, .006), MAT.brass, [0, 1.33, .19]))); J.torso.add(down(mk(new THREE.BoxGeometry(.03, .008, .006), MAT.brass, [0, 1.34, .19])));
  rosto(J, pele, { corSobrancelha: MAT.cabeloBranco }); cabelo(J, 'coque', MAT.cabeloBranco); chapeu(J, 'lenco');
  // folhinhas de bênção girando em volta da luz da mão livre
  const fol = [];
  for (let i = 0; i < 5; i++) { const f = mk(new THREE.SphereGeometry(.02, 6, 4), MAT.panoVerde, [0, 0, 0], [0, 0, 0], [1, .3, .6]); J.orb.add(f); fol.push(f); }
  J.ticks.push(t => fol.forEach((f, i) => { const a = t * 1.8 + i * 1.256; f.position.set(Math.cos(a) * .08, Math.sin(a * 1.4 + i) * .03, Math.sin(a) * .08); f.rotation.set(t + i, t * .6, 0); }));
  J.finish(); return J;
}

// ============================================================
//  OS ASSOMBRADOS (inimigos comuns)
// ============================================================
export function modeloEspantalho() {
  const J = buildRig({ bare: true, weapon: 'foice', detail: 0, eye: 0xff7a20, eyeK: 3.6 });
  bracosPele(J, MAT.palhaSeca, .8); pernasPele(J, MAT.palhaSeca, .85);
  for (const [, , el] of bracos(J)) for (let i = 0; i < 6; i++) el.add(mk(new THREE.ConeGeometry(.012, .1, 3), MAT.palhaSeca, [R(-.02, .02), -.32, R(-.02, .02)], [Math.PI + R(-.5, .5), 0, R(-.5, .5)]));
  calca(J, MAT.panoAzul); camisa(J, MAT.panoMarrom, { mangas: 'longa', larg: .95 });
  J.torso.add(down(mk(new THREE.BoxGeometry(.1, .1, .01), MAT.chita, [.06, 1.2, .162], [0, 0, .2])));
  tufos(J.torso, MAT.palhaSeca, 18, 1.46, 1.52, .09);
  for (const [, , kn] of lados(J)) tufos(kn, MAT.palhaSeca, 6, -.44, -.4, .06, false);
  // cabeça de saco costurada
  J.head.add(mk(deform(new THREE.SphereGeometry(.11, 18, 14), v => { v.y *= 1.1; v.multiplyScalar(1 + .05 * nz(v.x * 30, v.y * 30)); }), MAT.algodao, [0, .03, 0]));
  J.head.add(mk(new THREE.TorusGeometry(.04, .004, 4, 12, Math.PI), MAT.void, [0, -.04, .1], [0, 0, Math.PI], [1.2, .5, 1], false));
  for (const s of [-1, 1]) J.head.add(mk(new THREE.SphereGeometry(.014, 8, 6), J.eyeMat, [s * .036, .035, .1], [0, 0, 0], [1.2, 1, .5], false));
  chapeu(J, 'furado'); ferrugem(J, 6, .8);
  J.finish(); return J;
}
export function modeloCapanga() {
  const J = buildRig({ bare: true, weapon: 'faca', shield: true, armor: MAT.wood, detail: 0, eye: 0xff7a20, eyeK: 3.4 });
  const pele = tint(MAT.peleSeca, 0x7a6252);
  bracosPele(J, pele); maos(J, pele); pescoco(J, pele); pes(J, 'bota', MAT.leatherDark);
  calca(J, MAT.panoPreto); camisa(J, MAT.panoMarrom, { mangas: 'curta' }); cinto(J, MAT.leatherDark);
  // chapas de ferro pregadas no peito
  J.torso.add(down(mk(new THREE.BoxGeometry(.22, .18, .02), MAT.rust, [0, 1.23, .17], [-.1, 0, 0])));
  rosto(J, pele, { olhosBrilho: true, barba: true }); chapeu(J, 'feitor'); ferrugem(J, 8);
  J.finish(); return J;
}
export function modeloVaqueiroAss() {
  const J = buildRig({ bare: true, weapon: 'ferrao', detail: 0, eye: 0xff8a2a, eyeK: 3.6 });
  const pele = tint(MAT.peleSeca, 0x6a5242), gib = tint(MAT.gibao, 0x8a6a5a);
  bracosPele(J, pele); maos(J, MAT.couroCru); pescoco(J, pele); pes(J, 'bota', MAT.leather);
  calca(J, MAT.couroCru); camisa(J, gib, { mangas: 'longa', larg: 1.04 });
  rosto(J, pele, { olhosBrilho: true }); chapeu(J, 'couro'); ferrugem(J, 10);
  J.finish(); return J;
}
export function modeloQueimador() {
  const J = buildRig({ bare: true, weapon: 'tocha', detail: 0, eye: 0xffa040, eyeK: 3.8, orb: true, orbColor: 0xff7a2a, orbR: .06 });
  const pele = tint(MAT.peleSeca, 0x7a5a4a);
  bracosPele(J, pele); maos(J, pele); pescoco(J, pele); pes(J, 'bota', MAT.leatherDark);
  calca(J, MAT.panoMarrom); camisa(J, tint(MAT.panoVermelho, 0x8a5a4a), { mangas: 'longa' });
  rosto(J, pele, { olhosBrilho: true });
  J.head.add(mk(new THREE.SphereGeometry(.092, 18, 12, 0, Math.PI * 2, Math.PI * .5, Math.PI * .5), MAT.panoPreto, [0, .0, .022], [-.15, 0, 0], [1.08, 1.1, 1.05])); // lenço no rosto
  cabelo(J, 'curto', MAT.cabelo); ferrugem(J, 8);
  J.finish(); return J;
}
export function modeloVulto() {
  const J = buildRig({ bare: true, weapon: 'faca', detail: 0, eye: 0xffb040, eyeK: 4.4 });
  const sombra = MAT.panoPreto;
  bracosPele(J, sombra, .9); maos(J, sombra); pernasPele(J, sombra, .9); pes(J, 'descalco', null, sombra); pescoco(J, sombra);
  camisa(J, sombra, { mangas: 'longa', larg: .92 });
  J.head.add(mk(new THREE.SphereGeometry(.105, 18, 14), MAT.void, [0, .03, 0], [0, 0, 0], [.95, 1.15, 1]));
  for (const s of [-1, 1]) J.head.add(mk(new THREE.SphereGeometry(.012, 8, 6), J.eyeMat, [s * .035, .03, .1], [0, 0, 0], [1.6, .7, 1], false));
  // fiapos de sombra soltos
  const fi = new THREE.PlaneGeometry(.06, .5, 1, 6); fi.translate(0, -.25, 0);
  for (let i = 0; i < 5; i++) J.torso.add(down(mk(fi, sombra, [R(-.15, .15), 1.0, -.12 + R(-.03, .03)], [.1, R(-.5, .5), R(-.2, .2)])));
  J.finish(); return J;
}
export function modeloFeitor() {
  const J = buildRig({ bare: true, weapon: 'facao', detail: 1, scale: 1.2, eye: 0xff5a10, eyeK: 4.4 });
  const pele = tint(MAT.peleSeca, 0x6a5a4e);
  bracosPele(J, pele, 1.1); maos(J, MAT.leatherDark, { k: 1.1 }); pescoco(J, pele, .056); pes(J, 'bota', MAT.leatherDark);
  calca(J, MAT.panoPreto); camisa(J, MAT.algodao, { mangas: 'longa', larg: 1.08 });
  // sobretudo comprido, ombreira de ferro e corrente
  J.torso.add(down(mk(deform(lathe([[.33, .3], [.27, .6], [.235, .9], [.225, 1.1], [.24, 1.28], [.245, 1.34], [.21, 1.43], [.15, 1.5]], 44, .5, Math.PI * 2 - 1.0), v => { v.z *= .82; }), MAT.panoPreto)));
  const pg = new THREE.Group(); pg.position.set(.25 * M, .45, 0); pg.rotation.z = -.42 * M; J.torso.add(pg);
  pg.add(mk(new THREE.SphereGeometry(.17, 20, 10, 0, Math.PI * 2, 0, Math.PI * .55), MAT.rust, [0, 0, 0], [1, .75, .95]));
  for (let i = 0; i < 9; i++) J.torso.add(down(mk(new THREE.TorusGeometry(.016, .005, 5, 10), MAT.rust, [-.15 + i * .036, 1.35 - Math.sin(i / 8 * Math.PI) * .12, .2], [0, i % 2 ? Math.PI / 2 : 0, 0])));
  rosto(J, pele, { olhosBrilho: true, bigode: true }); chapeu(J, 'feitor'); ferrugem(J, 14);
  J.finish(); return J;
}

// ============================================================
//  OS ENCANTADOS ASSOMBRADOS (chefes)
// ============================================================
export function modeloCorpoSeco() {
  const J = buildRig({ bare: true, weapon: 'garras', detail: 1, scale: 1.6, eye: 0xff6a10, eyeK: 6 });
  const pele = MAT.peleSeca;
  bracosPele(J, pele, .72); maos(J, pele, { k: 1.1, unhas: .07 }); pernasPele(J, pele, .7); pes(J, 'descalco', null, pele); pescoco(J, pele, .04);
  // tronco seco: costelas aparecendo
  J.torso.add(down(mk(deform(lathe([[.12, .92], [.13, 1.02], [.155, 1.16], [.175, 1.28], [.18, 1.35], [.15, 1.43], [.09, 1.5], [0, 1.51]], 32), v => { v.z *= .7; }), pele)));
  for (let i = 0; i < 6; i++) J.torso.add(down(mk(new THREE.TorusGeometry(.16 - Math.abs(i - 2.5) * .008, .01, 5, 24, Math.PI * 1.2), pele, [0, 1.12 + i * .045, .015], [Math.PI / 2, 0, Math.PI * -.1], [1, .75, 1])));
  // trapo de calça rasgada
  J.hips.add(down(mk(deform(lathe([[.19, .66], [.2, .82], [.19, .94], [.17, 1.0]], 24), v => { v.z *= .8; if (v.y < .7) v.y += .06 * Math.abs(nz(Math.atan2(v.x, v.z) * 6, 1)); }), tint(MAT.panoMarrom, 0x4a3a2c))));
  // rosto encovado, poucos fios de cabelo branco
  J.head.add(mk(new THREE.SphereGeometry(.098, 22, 16), pele, [0, .03, 0], [0, 0, 0], [.86, 1.15, .98]));
  J.head.add(mk(new THREE.SphereGeometry(.066, 16, 12), pele, [0, -.05, .025], [0, 0, 0], [.85, .9, 1]));
  for (const s of [-1, 1]) { J.head.add(mk(new THREE.SphereGeometry(.026, 10, 8), MAT.void, [s * .034, .025, .078], [0, 0, 0], [1.1, 1, .6], false)); J.head.add(mk(new THREE.SphereGeometry(.01, 8, 6), J.eyeMat, [s * .034, .025, .09], [0, 0, 0], 1, false)); }
  for (let i = 0; i < 8; i++) J.head.add(mk(taperTube(crv([[R(-.06, .06), .12, R(-.06, .02)], [R(-.1, .1), .0, -.09], [R(-.12, .12), -.2, -.1]]), 10, 4, t => lerp(.004, .002, t)), MAT.cabeloBranco));
  ferrugem(J, 22, 1.2);
  J.finish(); return J;
}
export function modeloPisadeira() {
  const J = buildRig({ bare: true, weapon: 'garras', detail: 1, scale: 1.5, eye: 0xff3a20, eyeK: 6, headZ: .06 });
  const pele = tint(MAT.peleClara, 0x8a8078);
  bracosPele(J, pele, .7); maos(J, pele, { k: 1.25, unhas: .14 }); pernasPele(J, pele, .7); pescoco(J, pele, .038);
  for (const [, , kn] of lados(J)) for (let i = 0; i < 3; i++) kn.add(mk(new THREE.ConeGeometry(.012, .16, 5), MAT.horn, [-.03 + i * .03, -.52, .14], [Math.PI / 2 - .2, 0, 0])); // pés de unha comprida
  saia(J, tint(MAT.algodao, 0x9a9282), { fim: .25, roda: .9 });
  camisa(J, tint(MAT.algodao, 0x9a9282), { mangas: 'longa', larg: .85 });
  rosto(J, pele, { olhosBrilho: true });
  cabelo(J, 'solto', MAT.cabeloBranco);
  for (let i = 0; i < 10; i++) J.head.add(mk(taperTube(crv([[R(-.08, .08), .1, R(-.02, .06)], [R(-.12, .12), -.05, .05], [R(-.16, .16), -.4, R(-.05, .08)]]), 10, 4, t => lerp(.008, .003, t)), MAT.cabeloBranco)); // fios caindo no rosto
  ferrugem(J, 14);
  J.finish(); return J;
}
export function modeloLobisomem() {
  const J = buildRig({ bare: true, weapon: 'garras', detail: 1, scale: 1.75, eye: 0xffc020, eyeK: 6 });
  const pelo = MAT.pelo;
  bracosPele(J, pelo, 1.2); maos(J, pelo, { k: 1.3, unhas: .09 }); pernasPele(J, pelo, 1.15); pescoco(J, pelo, .07);
  for (const [, , kn] of lados(J)) kn.add(mk(new THREE.SphereGeometry(.07, 12, 10), pelo, [0, -.5, .08], [0, 0, 0], [.9, .5, 1.9]));
  J.torso.add(down(mk(deform(lathe([[.2, .9], [.21, 1.02], [.25, 1.16], [.3, 1.3], [.31, 1.37], [.26, 1.46], [.16, 1.53], [0, 1.55]], 36), v => { v.z *= .78; v.multiplyScalar(1 + .04 * nz(v.x * 30, v.y * 30)); }), pelo)));
  tufos(J.torso, pelo, 70, 1.3, 1.52, .28);
  calca(J, tint(MAT.panoAzul, 0x3a4050), { curta: true });
  // rabo
  J.hips.add(mk(taperTube(crv([[0, -.05, -.17], [0, -.15, -.35], [0, -.4, -.45], [0, -.6, -.4]]), 16, 8, t => lerp(.05, .015, t)), pelo));
  // cabeça de lobo: focinho, orelhas, dentes
  const h = J.head;
  h.add(mk(new THREE.SphereGeometry(.11, 20, 14), pelo, [0, .03, 0], [0, 0, 0], [1, .95, 1.05]));
  h.add(mk(deform(new THREE.CylinderGeometry(.04, .07, .17, 12), v => { if (v.y > 0 && v.z < 0) v.z *= .6; }), pelo, [0, -.01, .13], [Math.PI / 2 + .12, 0, 0]));
  h.add(mk(new THREE.SphereGeometry(.024, 10, 8), MAT.void, [0, .0, .215], [0, 0, 0], [1.2, .9, 1], false));
  for (const s of [-1, 1]) { h.add(mk(new THREE.ConeGeometry(.04, .12, 6), pelo, [s * .065, .13, -.01], [-.15, 0, s * -.3])); h.add(mk(new THREE.ConeGeometry(.007, .03, 4), MAT.bone, [s * .025, -.045, .17], [Math.PI, 0, 0])); }
  for (const s of [-1, 1]) h.add(mk(new THREE.SphereGeometry(.013, 8, 6), J.eyeMat, [s * .045, .05, .09], [0, 0, 0], [1.3, .8, 1], false));
  ferrugem(J, 16, 1.1);
  J.finish(); return J;
}
export function modeloMatinta() {
  const J = buildRig({ bare: true, weapon: 'cajadoPenas', detail: 1, scale: 1.45, eye: 0xc070ff, eyeK: 6, orb: true, orbColor: 0xc070ff, orbR: .06 });
  const pele = tint(MAT.peleClara, 0x8a7a70);
  bracosPele(J, pele, .8); maos(J, pele, { unhas: .05 }); pescoco(J, pele, .04); pernasPele(J, pele, .75); pes(J, 'descalco', null, pele);
  saia(J, MAT.panoPreto, { fim: .1, roda: 1.1 }); camisa(J, MAT.panoPreto, { mangas: 'longa', larg: .95 });
  // xale preto que cobre a cabeça e os ombros, com penas de coruja
  J.torso.add(down(mk(deform(lathe([[.3, 1.0], [.28, 1.2], [.26, 1.34], [.22, 1.44], [.15, 1.5]], 44), v => { v.z *= .85; if (v.y < 1.05) v.y += .05 * Math.abs(nz(Math.atan2(v.x, v.z) * 7, 4)); }), MAT.panoPreto)));
  const ps = Math.PI / 2 + .8, pl = Math.PI * 2 - 1.6, tl = Math.PI * .8;
  J.head.add(mk(new THREE.SphereGeometry(.15, 30, 20, ps, pl, 0, tl), MAT.panoPreto, [0, -.02, -.015], [.2, 0, 0], [1, 1.15, 1.2]));
  rosto(J, pele, { olhosBrilho: true });
  J.head.add(mk(new THREE.ConeGeometry(.02, .07, 8), pele, [0, -.005, .115], [Math.PI / 2 + .6, 0, 0])); // nariz adunco
  const pena = new THREE.SphereGeometry(1, 8, 6); pena.translate(0, -1, 0); pena.scale(.024, .14, .006);
  const fm = new THREE.InstancedMesh(pena, MAT.feather, 40), mt = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < 40; i++) { const a = -2.6 + i / 39 * 5.2; q.setFromEuler(new THREE.Euler(-.5 + R(-.1, .1), a, R(-.1, .1), 'YXZ')); mt.compose(V(Math.sin(a) * .27, 1.4 - Y0, Math.cos(a) * .27 * .85), q, V(1, R(.8, 1.2), 1)); fm.setMatrixAt(i, mt); }
  J.torso.add(fm);
  ferrugem(J, 12);
  J.finish(); return J;
}
export function modeloMapinguari() {
  const J = buildRig({ bare: true, weapon: 'garras', detail: 1, scale: 2.5, eye: 0xff8a20, eyeK: 7 });
  const pelo = tint(MAT.pelo, 0x6a3a22);
  bracosPele(J, pelo, 1.45); maos(J, pelo, { k: 1.4, unhas: .1 }); pernasPele(J, pelo, 1.4); pescoco(J, pelo, .09);
  for (const [, , kn] of lados(J)) kn.add(mk(new THREE.SphereGeometry(.08, 12, 10), pelo, [0, -.5, -.06], [0, 0, 0], [1, .5, 1.8])); // pés virados para trás
  J.torso.add(down(mk(deform(lathe([[.24, .84], [.27, 1.0], [.31, 1.16], [.33, 1.3], [.31, 1.42], [.22, 1.52], [0, 1.56]], 40), v => { v.z *= .85; v.multiplyScalar(1 + .05 * nz(v.x * 20, v.y * 20)); }), pelo)));
  J.hips.add(down(mk(lathe([[.25, .72], [.27, .86], [.24, 1.0]], 32), pelo)));
  tufos(J.torso, pelo, 90, .95, 1.5, .31); tufos(J.hips, pelo, 40, .7, .9, .27);
  // a boca na barriga, com os dentes e o brilho lá dentro
  J.torso.add(down(mk(new THREE.SphereGeometry(.1, 20, 14), MAT.void, [0, 1.12, .24], [0, 0, 0], [1.2, .7, .4], false)));
  J.torso.add(down(mk(new THREE.SphereGeometry(.07, 14, 10), glow(0xff5a10, 2.5), [0, 1.12, .22], [0, 0, 0], [1.2, .55, .3], false)));
  for (let i = 0; i < 9; i++) { const a = -1 + i / 8 * 2; for (const s of [-1, 1]) J.torso.add(down(mk(new THREE.ConeGeometry(.012, .045, 4), MAT.bone, [Math.sin(a) * .11, 1.12 + s * .055, .27 + Math.cos(a) * .02], [s > 0 ? Math.PI : 0, 0, 0]))); }
  // cabeça: um olho só, no meio da testa
  const h = J.head;
  h.add(mk(deform(new THREE.SphereGeometry(.13, 22, 16), v => v.multiplyScalar(1 + .06 * nz(v.x * 40, v.y * 40))), pelo, [0, .02, 0], [0, 0, 0], [1, .95, 1]));
  h.add(mk(new THREE.SphereGeometry(.04, 14, 10), MAT.void, [0, .04, .105], [0, 0, 0], [1.2, 1, .5], false));
  h.add(mk(new THREE.SphereGeometry(.022, 12, 8), J.eyeMat, [0, .04, .12], [0, 0, 0], [1.2, 1, .6], false));
  ferrugem(J, 24, 1.4);
  J.finish(); return J;
}

// menino perdido (o curumim Zezinho): pequeno, de bermuda e camiseta, descalço
export function modeloMenino() {
  const J = buildRig({ bare: true, weapon: 'nada', detail: 1, scale: .62, eye: 0xffffff });
  const pele = MAT.peleEscura;
  pernasPele(J, pele, .95); bracosPele(J, pele, .95); maos(J, pele); pescoco(J, pele, .05); pes(J, 'descalco', null, pele);
  calca(J, MAT.panoAzul, { curta: true }); camisa(J, MAT.panoAmarelo, { mangas: 'curta', larg: .95 });
  rosto(J, pele, {}); cabelo(J, 'cacheado', MAT.cabelo);
  J.head.scale.setScalar(1.25);
  J.finish(); return J;
}
// moradores da Mata (quem pede ajuda nas missões)
export function modeloMorador(o0 = {}) {
  // as receitas das fases dão os panos pelo nome (MAT ainda não existe quando elas são lidas)
  const o = Object.fromEntries(Object.entries(o0).map(([k, v]) => [k, ['pele', 'saia', 'calca', 'camisa'].includes(k) && typeof v === 'string' ? MAT[v] : v]));
  const J = buildRig({ bare: true, weapon: 'nada', detail: 1, scale: o.escala || 1, eye: 0xffffff });
  const pele = o.pele || MAT.pele;
  bracosPele(J, pele); maos(J, pele); pescoco(J, pele); pes(J, 'alpargata', null, pele);
  if (o.saia) { pernasPele(J, pele, .85); saia(J, o.saia, { fim: .14 }); } else calca(J, o.calca || MAT.panoMarrom);
  camisa(J, o.camisa || MAT.algodao, { mangas: o.mangas || 'longa' });
  rosto(J, pele, { bigode: o.bigode, corSobrancelha: o.cabelo === 'branco' ? MAT.cabeloBranco : MAT.cabelo });
  cabelo(J, o.penteado || 'curto', o.cabelo === 'branco' ? MAT.cabeloBranco : MAT.cabelo);
  if (o.chapeu) chapeu(J, o.chapeu);
  J.finish(); return J;
}

export const ENCANTADOS = { corpoSeco: modeloCorpoSeco, pisadeira: modeloPisadeira, lobisomem: modeloLobisomem, matinta: modeloMatinta, mapinguari: modeloMapinguari };
