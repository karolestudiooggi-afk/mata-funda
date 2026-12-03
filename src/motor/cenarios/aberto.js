// Mapa aberto: uma região grande e redonda (raio de ~60 m) com relevo, estradas de terra ligando
// lugares (curral, vila, capela, engenho, açude, palafitas, clareiras) e a mata fechando a borda.
// Devolve também o desenho do minimapa e funções de altura, distância às estradas etc.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MAT, R, V, WIND, deform, fbm, heightField, isMobile, lathe, lerp, mk, normalTex, sstep } from '../util.js';
import { scene } from '../cena.js';
import { COLLIDERS, GROUND, addCol, castle, fireMat, fogCards, giant, mountains, particles, world } from '../mundo.js';
import { boxGeo, crows, merged, place, skyDome } from './pecas.js';
import { arvoreGigante, bandeirinhas, bordaCana, bordaMata, casa, cerca, cupinzeiro, palafita, plantar, roda, vagalumes } from './brasil.js';
import { chaoMat } from './gerador.js';

const geoOf = gs => mergeGeometries(gs.map(g => g.index ? g.toNonIndexed() : g));

export function gerarAberto(R0) {
  const M = R0.mapa, B = R0.bioma || {}, RA = M.raio || 60, REL = M.relevo ?? 2;
  const P = Object.fromEntries(M.pois.map(p => [p.id, Object.assign({ r: 5 }, p)]));
  const out = { aberto: true, raio: RA, pois: P, acc: [], agua: null, lagos: [], estradas: [], solidos: [], area: { t: 'circ', x: 0, z: 0, r: RA } };
  const S0 = g => { if (g) out.solidos.push(g); return g; };
  skyDome(); mountains({ cores: B.montanhas || [0x0b0d12, 0x1a1e27, 0x10131a] });
  if (B.castelo) castle(B.castelo); if (B.gigante) giant(B.gigante);

  // ---------- estradas (curvas suaves entre os lugares) ----------
  for (const [a, b, curva = 1] of (M.estradas || [])) {
    const A = P[a], Bp = P[b], mx = (A.x + Bp.x) / 2, mz = (A.z + Bp.z) / 2, L = Math.hypot(Bp.x - A.x, Bp.z - A.z), nx = -(Bp.z - A.z) / L, nz = (Bp.x - A.x) / L, k = R(-.18, .18) * L * curva;
    const c = new THREE.CatmullRomCurve3([V(A.x, 0, A.z), V(mx + nx * k * .6 + R(-2, 2) * curva, 0, mz + nz * k * .6), V(Bp.x, 0, Bp.z)]);
    out.estradas.push({ c, pts: c.getSpacedPoints(Math.ceil(L / 1.5)) });
  }
  const distEstrada = (x, z) => { let d = 1e9; for (const e of out.estradas) for (const p of e.pts) { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) d = q; } return Math.sqrt(d); };
  out.distEstrada = distEstrada;
  // grade de distâncias às estradas (para o relevo e os adereços não pesarem)
  const GR = 2, GN = Math.ceil((RA + 30) * 2 / GR), grade = new Float32Array(GN * GN);
  for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) grade[j * GN + i] = distEstrada(-RA - 30 + i * GR, -RA - 30 + j * GR);
  const dE = (x, z) => { const i = Math.round((x + RA + 30) / GR), j = Math.round((z + RA + 30) / GR); return i < 0 || j < 0 || i >= GN || j >= GN ? 99 : grade[j * GN + i]; };
  out.dE = dE;

  // ---------- relevo ----------
  for (const p of Object.values(P)) if (p.tipo === 'acude' || p.tipo === 'lagoa') out.lagos.push(p);
  const bruto = (x, z) => fbm(x * .028, z * .028, 4.4, 4) * REL + fbm(x * .09, z * .09, 1.3, 2) * REL * .18;
  const altura = (x, z) => {
    let h = bruto(x, z);
    const dc = Math.hypot(x, z) - RA; if (dc > 0) h += dc * .55 + dc * dc * .02;            // morros fechando a borda
    for (const p of Object.values(P)) { const d = Math.hypot(x - p.x, z - p.z), rr = (p.r || 5) + 3; if (d < rr + 4) h = lerp(h, bruto(p.x, p.z) * .5, sstep(rr + 4, rr, d)); }
    const de = dE(x, z); if (de < 5) h = lerp(h, h * .6, sstep(5, 1.5, de));
    for (const l of out.lagos) { const d = Math.hypot(x - l.x, z - l.z) / l.r; if (d < 1.15) h -= sstep(1.15, .55, d) * 1.6; }
    return h;
  };
  // o chão onde se anda (para os personagens): igual ao relevo, mas a água vira piso raso
  out.y = altura; out.yt = altura; GROUND.fn = altura;
  const S = isMobile ? 130 : 190, tam = (RA + 40) * 2, g = new THREE.PlaneGeometry(tam, tam, S, S); g.rotateX(-Math.PI / 2);
  deform(g, v => { v.y = altura(v.x, v.z); }); g.computeVertexNormals();
  const chao = new THREE.Mesh(g, chaoMat(B.chao || 'roca', tam / 5)); chao.receiveShadow = true; scene.add(chao);
  // estradas como fitas de terra batida
  const fitaMat = chaoMat(B.caminho || 'terraBatida', 2); fitaMat.polygonOffset = true; fitaMat.polygonOffsetFactor = -2; fitaMat.polygonOffsetUnits = -2;
  for (const e of out.estradas) {
    const pts = e.c.getSpacedPoints(Math.ceil(e.c.getLength() / .8)), pos = [], idx = [], uv = [];
    pts.forEach((p, i) => { const t = e.c.getTangentAt(Math.min(1, i / (pts.length - 1))), nx = -t.z, nz = t.x, w = 1.5; for (const s of [-1, 0, 1]) { const x = p.x + nx * w * s, z = p.z + nz * w * s; pos.push(x, altura(x, z) + .05, z); uv.push(s * .5 + .5, i * .4); } if (i) { const a = (i - 1) * 3; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); } });
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.setIndex(idx); fg.computeVertexNormals();
    const fm = new THREE.Mesh(fg, fitaMat); fm.receiveShadow = true; scene.add(fm);
  }
  // água dos açudes e lagoas
  for (const l of out.lagos) {
    const wy = altura(l.x, l.z + l.r * .2) * 0 + bruto(l.x, l.z) * .5 - .45; l.agua = wy;
    const w = new THREE.Mesh(new THREE.CircleGeometry(l.r * 1.05, 48), new THREE.MeshStandardMaterial({ color: B.corAgua || 0x2a4a48, roughness: .1, metalness: .1, transparent: true, opacity: .82, envMapIntensity: 1.5 }));
    w.rotation.x = -Math.PI / 2; w.position.set(l.x, wy, l.z); w.renderOrder = 1; scene.add(w);
    addCol(l.x, l.z, l.r * .78);
    if (l === out.lagos[0]) for (let i = 0; i < l.r * 3; i++) { const a = R(0, 6.28), rr = l.r * R(.3, .85); out.acc.push(['vitoria', l.x + Math.cos(a) * rr, l.z + Math.sin(a) * rr, R(.5, 1.1), R(0, 6.3)]); }
    for (let i = 0; i < l.r * 10; i++) { const a = R(0, 6.28), rr = l.r * R(.95, 1.25); out.acc.push(['capim', l.x + Math.cos(a) * rr, l.z + Math.sin(a) * rr, R(1.4, 2.2), R(0, 6.3)]); }
  }
  out.aguaEm = (x, z) => { for (const l of out.lagos) if (Math.hypot(x - l.x, z - l.z) < l.r * .95) return l.agua; return null; };

  // ---------- lugares ----------
  const ocupado = []; // círculos onde não se planta nada
  for (const p of Object.values(P)) {
    const y = altura(p.x, p.z), ry = p.ry ?? Math.atan2(-p.x, -p.z); p.ry = ry; p.y = y;
    ocupado.push([p.x, p.z, (p.r || 5) + 1.5]);
    if (p.tipo === 'curral') {
      const n = 18, gs = [];
      for (let i = 0; i < n; i++) { const a0 = ry + .35 + i / n * (Math.PI * 2 - .7), a1 = ry + .35 + (i + 1) / n * (Math.PI * 2 - .7); gs.push(...cerca(p.x + Math.sin(a0) * p.r, p.z + Math.cos(a0) * p.r, p.x + Math.sin(a1) * p.r, p.z + Math.cos(a1) * p.r, altura)); }
      merged(gs, MAT.wood, true);
      scene.add(mk(boxGeo(2, .4, .6), MAT.wood, [p.x - Math.cos(ry) * 2, y + .2, p.z + Math.sin(ry) * 2]));            // cocho
      for (let i = 0; i < 3; i++) scene.add(mk(new THREE.CylinderGeometry(.45, .45, .7, 10), MAT.palhaSeca, [p.x + Math.cos(ry) * 2 + i * .2, y + .35, p.z - Math.sin(ry) * 2 + i * .9], [Math.PI / 2, i, 0]));
    } else if (p.tipo === 'casa') {
      S0(casa(p.x, y, p.z, ry, { caiada: p.caiada ?? R(0, 1) < .5, luz: true, varanda: p.varanda ?? true }));
    } else if (p.tipo === 'vila') {
      // rua com casas dos dois lados, a capela no fim e a praça com o palco no meio
      const L = p.comp || 40, c = Math.cos(ry), s = Math.sin(ry);
      for (let i = 0; i < (p.casas || 6); i++) for (const lado of [-1, 1]) {
        const t = -L / 2 + 5 + i * (L - 10) / Math.max(1, (p.casas || 6) - 1), off = 7.5 * lado, x = p.x + s * t + c * off, z = p.z + c * t - s * off;
        if (Math.abs(t) < 7) continue; // espaço da praça
        S0(casa(x, altura(x, z), z, ry + (lado > 0 ? -Math.PI / 2 : Math.PI / 2), { caiada: R(0, 1) < .6, luz: R(0, 1) < .7, varanda: R(0, 1) < .5, w: R(4.2, 5.4) }));
        ocupado.push([x, z, 4]);
      }
      for (const k of [-2, -1, 1, 2]) { const t = k * L / 5; bandeirinhas(p.x + s * t + c * -6, p.z + c * t - s * -6, p.x + s * t + c * 6, p.z + c * t - s * 6, altura, 4.6); }
    } else if (p.tipo === 'capela') {
      const g0 = S0(casa(p.x, y, p.z, ry, { caiada: true, luz: true, w: 5, d: 7, h: 3.4 }));
      const tx = p.x - Math.sin(ry) * 1.8, tz = p.z - Math.cos(ry) * 1.8;
      scene.add(mk(boxGeo(1.6, 7, 1.6), MAT.cal, [tx, y + 3.5, tz])); scene.add(mk(new THREE.ConeGeometry(1.2, 1.4, 4), MAT.telha, [tx, y + 7.7, tz], [0, Math.PI / 4, 0]));
      scene.add(mk(lathe([[0, 0], [.3, .05], [.36, .4], [.2, .7], [0, .72]], 16, 0), MAT.brass, [tx, y + 5.4, tz]));
      scene.add(mk(boxGeo(.12, .8, .12), MAT.wood, [tx, y + 8.8, tz])); scene.add(mk(boxGeo(.5, .12, .12), MAT.wood, [tx, y + 8.9, tz]));
      void g0;
    } else if (p.tipo === 'palco') {
      // coreto da praça, onde o trio vai tocar
      scene.add(mk(new THREE.CylinderGeometry(3, 3.2, .7, 8), MAT.cal, [p.x, y + .35, p.z]));
      for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; scene.add(mk(new THREE.CylinderGeometry(.08, .08, 2.8, 6), MAT.wood, [p.x + Math.cos(a) * 2.7, y + 2.1, p.z + Math.sin(a) * 2.7])); }
      scene.add(mk(new THREE.ConeGeometry(3.4, 1.6, 8), MAT.telha, [p.x, y + 4.3, p.z]));
      addCol(p.x, p.z, 3.1);
      out.palco = { x: p.x, z: p.z, y: y + .7 };
    } else if (p.tipo === 'engenho') {
      S0(casa(p.x + Math.cos(ry) * 5, y, p.z - Math.sin(ry) * 5, ry, { w: 8, d: 6, h: 3.4, caiada: false, luz: true, varanda: true }));
      roda(p.x - Math.cos(ry) * 6, y, p.z + Math.sin(ry) * 6, ry);
      for (let i = 0; i < 3; i++) scene.add(mk(new THREE.CylinderGeometry(.5, .5, 1.6, 14), MAT.wood, [p.x - .9 + i * .9, y + .8, p.z]));  // moenda
      scene.add(mk(boxGeo(3.4, .3, 1.6), MAT.wood, [p.x, y + 1.7, p.z])); addCol(p.x, p.z, 1.6);
    } else if (p.tipo === 'palafitas') {
      for (let i = 0; i < (p.n || 3); i++) { const a = ry + (i - 1) * .7, x = p.x + Math.sin(a) * p.r * .6, z = p.z + Math.cos(a) * p.r * .6; S0(palafita(x, altura(x, z), z, a + Math.PI, (out.lagos[0] && out.lagos[0].agua) ?? 0)); addCol(x, z, 2.2); }
    } else if (p.tipo === 'arena') {
      out.arena = { t: 'circ', x: p.x, z: p.z, r: p.r };
      const pa = new THREE.CircleGeometry(p.r + .6, 48); pa.rotateX(-Math.PI / 2);
      const pm = mk(pa, chaoMat(B.chaoArena || 'terraBatida', p.r * .5), [p.x, y + .03, p.z]); pm.castShadow = false; scene.add(pm);
      // borda viva com uma abertura virada para a estrada de chegada
      const ab = p.abertura ?? Math.atan2(-p.x, -p.z), ring = [];
      for (let i = 0; i < 26; i++) { const a0 = i / 26 * 6.283, a1 = (i + 1) / 26 * 6.283, am = (a0 + a1) / 2; if (Math.cos(am - ab) > .88) continue; ring.push([p.x + Math.sin(a0) * (p.r + 1), p.z + Math.cos(a0) * (p.r + 1), p.x + Math.sin(a1) * (p.r + 1), p.z + Math.cos(a1) * (p.r + 1)]); }
      const tipo = B.bordaArena || 'mata';
      if (tipo === 'mata') bordaMata(ring, out.acc, 1); else if (tipo === 'cana') bordaCana(ring, out.acc);
      else merged(ring.flatMap(([x0, z0, x1, z1]) => tipo === 'cerca' ? cerca(x0, z0, x1, z1, altura) : [place(boxGeo(.5, 1.4, Math.hypot(x1 - x0, z1 - z0) + .1), [(x0 + x1) / 2, altura((x0 + x1) / 2, (z0 + z1) / 2) + .7, (z0 + z1) / 2], [0, Math.atan2(x1 - x0, z1 - z0), 0])]), tipo === 'cerca' ? MAT.wood : MAT.barro, true);
      for (const [x0, z0, x1, z1] of ring) addCol((x0 + x1) / 2 + Math.sin(Math.atan2((x0 + x1) / 2 - p.x, (z0 + z1) / 2 - p.z)) * .8, (z0 + z1) / 2 + Math.cos(Math.atan2((x0 + x1) / 2 - p.x, (z0 + z1) / 2 - p.z)) * .8, 1.25);
      const luz = new THREE.PointLight(B.luzArena || 0xffd0a0, 10, p.r * 2.2, 1.5); luz.position.set(p.x, y + 9, p.z); scene.add(luz);
      if (p.arvore === 'gigante') arvoreGigante(p.x - Math.sin(ab) * (p.r - 2), y, p.z - Math.cos(ab) * (p.r - 2), 1.1);
      else if (p.arvore) out.acc.push(['arvoreViva', p.x - Math.sin(ab) * (p.r - 2.5), p.z - Math.cos(ab) * (p.r - 2.5), 2.2, 0, 0]);
    } else if (p.tipo === 'canavial') {
      // bloco retangular de cana (as estradas passam entre os blocos)
      const w = p.w || 10, d = p.d || 10;
      for (let i = 0; i < w * d * 1.1; i++) { const x = p.x + R(-w / 2, w / 2), z = p.z + R(-d / 2, d / 2); if (dE(x, z) < 2.4) continue; out.acc.push(['cana', x, z, R(.85, 1.25), R(0, 6.3)]); }
      for (let x = -w / 2 + 1.5; x < w / 2; x += 3) for (let z = -d / 2 + 1.5; z < d / 2; z += 3) if (dE(p.x + x, p.z + z) > 3) addCol(p.x + x, p.z + z, 1.4);
      ocupado.pop(); ocupado.push([p.x, p.z, Math.max(w, d) * .5]);
    } else if (p.tipo === 'gigante') { arvoreGigante(p.x, y, p.z, p.s || 1); }
    else if (p.tipo === 'lajedo') {
      // lajedo do sertão: pedras grandes e rasteiras, com mandacaru nas frestas
      for (let i = 0; i < (p.n || 9); i++) { const a = R(0, 6.28), rr = R(0, p.r * .9), x = p.x + Math.sin(a) * rr, z = p.z + Math.cos(a) * rr, s = R(.8, 1.9); out.acc.push(['pedraG', x, z, s]); addCol(x, z, s * .7); }
      for (let i = 0; i < 4; i++) { const a = R(0, 6.28), rr = R(p.r * .4, p.r), x = p.x + Math.sin(a) * rr, z = p.z + Math.cos(a) * rr; out.acc.push(['mandacaru', x, z, R(.8, 1.2), Math.floor(R(0, 3)), R(0, 6.3)]); addCol(x, z, .4); }
    } else if (p.tipo === 'cruzeiro') {
      // cruz de madeira das encruzilhadas, com fitas e pedras na base
      scene.add(mk(boxGeo(.22, 3.4, .22), MAT.wood, [p.x, y + 1.7, p.z], [0, ry, 0])); scene.add(mk(boxGeo(1.5, .2, .22), MAT.wood, [p.x, y + 2.6, p.z], [0, ry, 0]));
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; scene.add(mk(new THREE.DodecahedronGeometry(R(.18, .3), 0), MAT.stone, [p.x + Math.cos(a) * .45, y + .1, p.z + Math.sin(a) * .45])); }
      const fitas = [MAT.panoVermelho, MAT.panoAzul, MAT.panoAmarelo, MAT.panoVerde];
      for (let i = 0; i < 4; i++) scene.add(mk(boxGeo(.05, .9, .02), fitas[i], [p.x + Math.cos(ry) * (-.6 + i * .4), y + 2.15, p.z - Math.sin(ry) * (-.6 + i * .4)], [0, ry, R(-.2, .2)]));
      addCol(p.x, p.z, .5);
    } else if (p.tipo === 'poco') {
      scene.add(mk(new THREE.CylinderGeometry(.9, 1, .9, 14, 1, true), MAT.stone, [p.x, y + .45, p.z])); scene.add(mk(new THREE.CircleGeometry(.85, 14), MAT.void, [p.x, y + .5, p.z], [-Math.PI / 2, 0, 0]));
      for (const s of [-1, 1]) scene.add(mk(boxGeo(.12, 1.8, .12), MAT.wood, [p.x + s * .85, y + 1.3, p.z])); scene.add(mk(new THREE.CylinderGeometry(.08, .08, 1.9, 6), MAT.wood, [p.x, y + 2.05, p.z], [0, 0, Math.PI / 2]));
      addCol(p.x, p.z, 1.05);
    } else if (p.tipo === 'casaFarinha') {
      // casa de farinha: só o telhado de palha sobre esteios, o forno e a roda de ralar
      const c = Math.cos(ry), sn = Math.sin(ry);
      for (const [a, b] of [[-2.4, -1.8], [2.4, -1.8], [-2.4, 1.8], [2.4, 1.8]]) scene.add(mk(new THREE.CylinderGeometry(.1, .12, 2.6, 6), MAT.wood, [p.x + c * a + sn * b, y + 1.3, p.z - sn * a + c * b]));
      scene.add(mk(boxGeo(6, .25, 4.6), MAT.palhaSeca, [p.x, y + 2.75, p.z], [0, ry, 0]));
      scene.add(mk(boxGeo(2.4, .7, 1.4), MAT.barro, [p.x + c * .6, y + .35, p.z - sn * .6], [0, ry, 0])); scene.add(mk(new THREE.CylinderGeometry(.95, .95, .08, 20), MAT.steelDark || MAT.stone, [p.x + c * .6, y + .74, p.z - sn * .6]));
      addCol(p.x + c * .6, p.z - sn * .6, 1.2);
    }
    else if (p.tipo === 'roda') roda(p.x, y, p.z, ry);
  }

  // ---------- adereços espalhados ----------
  const livre = (x, z, big) => {
    if (Math.hypot(x, z) > RA + (big ? 6 : 2)) return false;
    if (dE(x, z) < (big ? 3.5 : 2.2)) return false;
    if (ocupado.some(([ox, oz, r]) => Math.hypot(x - ox, z - oz) < r + (big ? 1.5 : 0))) return false;
    if (out.aguaEm(x, z) != null) return false;
    if (big && COLLIDERS.some(c => Math.hypot(x - c.x, z - c.z) < c.r + 1)) return false;
    return true;
  };
  out.livre = livre;
  const GR2 = new Set(['arvoreViva', 'palmeira', 'mandacaru', 'cupinzeiro', 'arvoreGigante', 'casa']);
  for (const [tipo, n] of (B.props || [])) {
    let k = 0, t = 0;
    while (k < n && t++ < n * 30) {
      const a = R(0, 6.28), rr = Math.sqrt(R(0, 1)) * (RA + 4), x = Math.sin(a) * rr, z = Math.cos(a) * rr;
      if (!livre(x, z, GR2.has(tipo))) continue;
      const y = altura(x, z), s = R(.85, 1.3);
      if (tipo === 'arvoreViva') { out.acc.push(['arvoreViva', x, z, s, Math.floor(R(0, 4)), R(0, 6.3)]); addCol(x, z, .35); }
      else if (tipo === 'arbusto') out.acc.push(['arbusto', x, z, s, Math.floor(R(0, 3)), R(0, 6.3)]);
      else if (tipo === 'palmeira') { out.acc.push(['palmeira', x, z, s, Math.floor(R(0, 3)), R(0, 6.3)]); addCol(x, z, .3); }
      else if (tipo === 'mandacaru') { out.acc.push(['mandacaru', x, z, s, Math.floor(R(0, 3)), R(0, 6.3)]); addCol(x, z, .4); }
      else if (tipo === 'cupinzeiro') cupinzeiro(x, y, z);
      else if (tipo === 'arvoreGigante') arvoreGigante(x, y, z, R(.9, 1.15));
      else if (tipo === 'casa') casa(x, y, z, Math.atan2(-x, -z), { caiada: R(0, 1) < .5, luz: R(0, 1) < .5 });
      else if (tipo === 'pedra') { out.acc.push(['pedraG', x, z, R(.5, 1.4)]); addCol(x, z, .7); }
      else if (tipo === 'milharal') { for (let i = 0; i < 34; i++) out.acc.push(['milho', x + R(-2.2, 2.2), z + R(-2.2, 2.2), R(.85, 1.15), R(0, 6.3)]); addCol(x, z, 1.6); ocupado.push([x, z, 3]); }
      else if (tipo === 'fogueira') { for (let i = 0; i < 4; i++) scene.add(mk(new THREE.CylinderGeometry(.06, .07, .9, 6), MAT.wood, [x, y + .08, z], [Math.PI / 2, i * .8, 0])); const f = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fireMat(x + z)); f.position.set(x, y + .45, z); f.scale.setScalar(.6); f.renderOrder = 5; scene.add(f); addCol(x, z, .45); }
      k++;
    }
  }
  // capim e flores por toda parte
  for (const [tipo, n] of (B.chao_ || [])) for (let i = 0; i < n; i++) { const a = R(0, 6.28), rr = Math.sqrt(R(0, 1)) * (RA + 3), x = Math.sin(a) * rr, z = Math.cos(a) * rr; if (dE(x, z) < 1.6 || out.aguaEm(x, z) != null) continue; out.acc.push([tipo, x, z, R(.7, 1.3), R(0, 6.3)]); }
  // a mata fechando o mundo
  const borda = []; for (let i = 0; i < 64; i++) { const a0 = i / 64 * 6.283, a1 = (i + 1) / 64 * 6.283; borda.push([Math.sin(a0) * (RA + 2.5), Math.cos(a0) * (RA + 2.5), Math.sin(a1) * (RA + 2.5), Math.cos(a1) * (RA + 2.5)]); }
  if (B.borda === 'cana') bordaCana(borda, out.acc); else bordaMata(borda, out.acc, B.densBorda || 1.1);
  const borda2 = []; for (let i = 0; i < 48; i++) { const a0 = i / 48 * 6.283 + .05, a1 = (i + 1) / 48 * 6.283 + .05; borda2.push([Math.sin(a0) * (RA + 9), Math.cos(a0) * (RA + 9), Math.sin(a1) * (RA + 9), Math.cos(a1) * (RA + 9)]); }
  bordaMata(borda2, out.acc, .7);
  // pedras grandes em lote
  const pedras = out.acc.filter(a => a[0] === 'pedraG');
  if (pedras.length) { const rock = new THREE.IcosahedronGeometry(1, 2); deform(rock, v => v.multiplyScalar(1 + fbm(v.x * 1.3, v.y * 1.3, v.z * 1.3, 3) * .5)); const im = new THREE.InstancedMesh(rock, MAT.stone, pedras.length), mt = new THREE.Matrix4(), q = new THREE.Quaternion(); pedras.forEach(([, x, z, s], i) => { mt.compose(V(x, altura(x, z) - .15, z), q.setFromEuler(new THREE.Euler(R(0, 3), R(0, 3), R(0, 3))), V(s, s * .7, s)); im.setMatrixAt(i, mt); }); im.castShadow = im.receiveShadow = true; scene.add(im); }
  plantar(out.acc, altura, { agua: out.lagos[0] ? out.lagos[0].agua : 0, capimMat: B.capimCor ? (() => { const m = MAT.capim.clone(); m.color.setHex(B.capimCor); return m; })() : null });

  // ---------- atmosfera ----------
  const box = [-RA, RA, -RA, RA];
  fogCards({ box, y0: .3, y1: 1.4, n: isMobile ? 12 : 26, k: 1.0, color: B.nevoaCards || 0x3a3a44 });
  if (B.brasas) particles({ box });
  if (B.vagalumes) vagalumes(box, isMobile ? 260 : 700, B.vagalumes === true ? undefined : B.vagalumes);
  if (B.corvos && out.arena) crows(out.arena.x, out.arena.z, 7, 13);

  // ---------- minimapa (desenhado uma vez) ----------
  const MN = 200, cv = document.createElement('canvas'); cv.width = cv.height = MN; const gx = cv.getContext('2d');
  const esc = MN / (RA * 2 + 8), toPx = (x, z) => [MN / 2 + x * esc, MN / 2 + z * esc];
  const cBase = new THREE.Color(B.corMapa || 0x8a7a50);
  for (let j = 0; j < MN; j += 2) for (let i = 0; i < MN; i += 2) {
    const x = (i - MN / 2) / esc, z = (j - MN / 2) / esc; if (Math.hypot(x, z) > RA + 3) continue;
    const h = altura(x, z), k = .75 + h * .06; gx.fillStyle = `rgb(${cBase.r * 255 * k | 0},${cBase.g * 255 * k | 0},${cBase.b * 255 * k | 0})`; gx.fillRect(i, j, 2, 2);
  }
  gx.strokeStyle = 'rgba(230,200,150,.9)'; gx.lineWidth = 3; gx.lineCap = 'round';
  for (const e of out.estradas) { gx.beginPath(); e.pts.forEach((p, i) => { const [a, b] = toPx(p.x, p.z); if (i) gx.lineTo(a, b); else gx.moveTo(a, b); }); gx.stroke(); }
  for (const l of out.lagos) { const [a, b] = toPx(l.x, l.z); gx.fillStyle = '#3a6a8a'; gx.beginPath(); gx.arc(a, b, l.r * esc, 0, 7); gx.fill(); }
  for (const p of Object.values(P)) { const [a, b] = toPx(p.x, p.z); if (p.tipo === 'arena') { gx.strokeStyle = 'rgba(200,60,40,.9)'; gx.lineWidth = 2; gx.beginPath(); gx.arc(a, b, p.r * esc, 0, 7); gx.stroke(); } else if (['casa', 'vila', 'capela', 'engenho', 'palafitas', 'curral', 'palco', 'casaFarinha', 'cruzeiro', 'poco'].includes(p.tipo)) { gx.fillStyle = p.tipo === 'curral' ? '#a8804a' : '#c8784a'; gx.fillRect(a - 3, b - 3, 6, 6); } else if (p.tipo === 'canavial') { gx.fillStyle = 'rgba(120,160,70,.8)'; gx.fillRect(a - (p.w || 10) * esc / 2, b - (p.d || 10) * esc / 2, (p.w || 10) * esc, (p.d || 10) * esc); } }
  gx.strokeStyle = 'rgba(30,20,10,.8)'; gx.lineWidth = 3; gx.beginPath(); gx.arc(MN / 2, MN / 2, RA * esc + 2, 0, 7); gx.stroke();
  out.minimapa = { cv, toPx, esc, MN };
  return out;
}
