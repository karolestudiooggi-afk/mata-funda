// Coisas das missões: cabritos que seguem você, o menino perdido, os instrumentos do trio de forró,
// moradores, zonas marcadas no chão e o feixe de luz que aponta o objetivo.
import * as THREE from 'three';
import { MAT, R, V, glow, lerp, mk } from '../motor/util.js';
import { scene } from '../motor/cena.js';
import { groundY, world } from '../motor/mundo.js';
import { G, angDiff, locoFor, turnTo } from './estado.js';
import { moveEnt } from './fisica.js';
import { applyPose, POSE } from './rig.js';
import { modeloMenino, modeloMorador } from './vestes.js';

// ---------------- cabrito ----------------
const pelagens = [[0xe8e0d0, 0x6a4a30], [0x5a3a24, 0xe8e0d0], [0x2a2420, 0xd8c8a8], [0xc8a070, 0x3a2a1a]];
export function modeloCabrito(i = 0) {
  const [c1, c2] = pelagens[i % pelagens.length];
  const m1 = new THREE.MeshStandardMaterial({ color: c1, roughness: .95, flatShading: true }), m2 = new THREE.MeshStandardMaterial({ color: c2, roughness: .95, flatShading: true });
  const root = new THREE.Group(), corpo = new THREE.Group(); corpo.position.y = .52; root.add(corpo);
  corpo.add(mk(new THREE.SphereGeometry(.24, 12, 8), m1, [0, 0, 0], [0, 0, 0], [1, .9, 1.6]));
  corpo.add(mk(new THREE.SphereGeometry(.16, 10, 8), m2, [.08, .05, -.12], [0, 0, 0], [1, .8, 1.2]));       // malhado
  const cab = new THREE.Group(); cab.position.set(0, .2, .36); corpo.add(cab);
  cab.add(mk(new THREE.SphereGeometry(.11, 10, 8), m1, [0, 0, .06], [0, 0, 0], [.9, 1, 1.5]));
  cab.add(mk(new THREE.ConeGeometry(.03, .16, 5), MAT.horn, [-.05, .13, 0], [-.6, 0, .2])); cab.add(mk(new THREE.ConeGeometry(.03, .16, 5), MAT.horn, [.05, .13, 0], [-.6, 0, -.2]));
  for (const s of [-1, 1]) cab.add(mk(new THREE.SphereGeometry(.05, 6, 4), m2, [s * .1, .02, .02], [0, 0, s * .8], [1.6, .4, .7]));
  cab.add(mk(new THREE.ConeGeometry(.025, .09, 5), m2, [0, -.12, .15], [Math.PI, 0, 0]));                    // barbicha
  for (const s of [-1, 1]) cab.add(mk(new THREE.SphereGeometry(.014, 6, 4), MAT.olho, [s * .06, .03, .17]));
  corpo.add(mk(new THREE.ConeGeometry(.04, .14, 5), m1, [0, .12, -.38], [-1, 0, 0]));                           // rabinho
  const pernas = [];
  for (const [x, z] of [[-.1, .22], [.1, .22], [-.1, -.22], [.1, -.22]]) { const p = new THREE.Group(); p.position.set(x, .42, z); root.add(p); p.add(mk(new THREE.CylinderGeometry(.035, .028, .42, 6), m1, [0, -.21, 0])); p.add(mk(new THREE.CylinderGeometry(.03, .03, .05, 6), MAT.horn, [0, -.42, 0])); pernas.push(p); }
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { root, corpo, cab, pernas, anda(t, v) { const a = Math.min(1, v / 2); pernas.forEach((p, k) => { p.rotation.x = Math.sin(t * 11 + (k === 0 || k === 3 ? 0 : Math.PI)) * .55 * a; }); corpo.position.y = .52 + Math.abs(Math.sin(t * 11)) * .03 * a; cab.rotation.x = a > .1 ? .1 : Math.sin(t * .8) * .25 + .15; } };
}

// ---------------- quem segue o Guardião (cabritos e o menino) ----------------
// estado: 'perdido' (parado, berrando) → 'seguindo' → 'salvo' (dentro da zona)
export function seguidor(tipo, x, z, i = 0) {
  const s = { tipo, i, pos: V(x, groundY(x, z), z), r: tipo === 'menino' ? .3 : .35, yaw: R(0, 6), estado: 'perdido', v: 0, phase: R(0, 6), home: V(x, 0, z), t: R(0, 5) };
  if (tipo === 'menino') { s.J = modeloMenino(); s.J.tell.visible = false; s.root = s.J.root; }
  else { s.M = modeloCabrito(i); s.root = s.M.root; }
  scene.add(s.root);
  s.tick = (dt, t, fila) => {
    const pl = G.pl;
    let alvo = null;
    if (s.estado === 'seguindo') { const k = fila.indexOf(s); const d0 = 1.6 + k * .9; const dx = s.pos.x - pl.pos.x, dz = s.pos.z - pl.pos.z, d = Math.hypot(dx, dz) || 1; if (d > d0) alvo = V(pl.pos.x + dx / d * d0, 0, pl.pos.z + dz / d * d0); }
    else if (s.estado === 'salvo' && s.curral) { const c = s.curral; if (Math.hypot(s.pos.x - s.vaga.x, s.pos.z - s.vaga.z) > .4) alvo = s.vaga; void c; }
    if (s.estado === 'seguindo' && s.tipo === 'cabrito' && Math.hypot(s.pos.x - pl.pos.x, s.pos.z - pl.pos.z) > 11) { s.pos.set(pl.pos.x - Math.sin(pl.yaw) * 2, 0, pl.pos.z - Math.cos(pl.yaw) * 2); alvo = null; }
    if (alvo) {
      const dx = alvo.x - s.pos.x, dz = alvo.z - s.pos.z, d = Math.hypot(dx, dz), vmax = s.estado === 'seguindo' ? (d > 6 ? 6.2 : 4.2) : 1.6;
      s.v = lerp(s.v, Math.min(vmax, d * 2.2), Math.min(1, dt * 4));
      moveEnt(s, dx / d * s.v * dt, dz / d * s.v * dt); s.yaw = turnTo(s.yaw, Math.atan2(dx, dz), dt * 8);
    } else s.v = lerp(s.v, 0, Math.min(1, dt * 5));
    s.pos.y = groundY(s.pos.x, s.pos.z);
    s.root.position.copy(s.pos); s.root.rotation.y = s.yaw;
    if (s.M) s.M.anda(t + s.t, s.v);
    else { const sn = s.v / 2.7; const pose = s.estado === 'perdido' ? POSE.hurt : POSE.guard; applyPose(s.J, pose, locoFor(s, dt, sn), t); }
  };
  return s;
}

// ---------------- moradores (quem dá as missões) ----------------
export function morador(o, x, z, ry) {
  const J = modeloMorador(o); J.tell.visible = false; J.root.position.set(x, groundY(x, z), z); J.root.rotation.y = ry; scene.add(J.root);
  const loco = { thL: 0, thR: 0, knL: .08, knR: .08, bob: 0, lean: 0, sway: 0 };
  // quem toca no coreto dança no ritmo do baião
  return { J, x, z, nome: o.nome, danca: !!o.danca, tick(t) { const k = this.danca ? 1 : 0; applyPose(J, POSE.guard, { ...loco, bob: Math.abs(Math.sin(t * (1.5 + k * 4.7) + x)) * (.008 + k * .04), sway: Math.sin(t * (1.1 + k * 2.3) + z) * (.02 + k * .09), lean: k * .06 }, t); } };
}

// ---------------- instrumentos do trio de forró ----------------
export function instrumento(tipo, x, z) {
  const g = new THREE.Group(), y = groundY(x, z); g.position.set(x, y + .55, z); scene.add(g);
  if (tipo === 'sanfona') {
    const verm = new THREE.MeshStandardMaterial({ color: 0xa82a24, roughness: .5 }), fole = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: .7 });
    g.add(mk(new THREE.BoxGeometry(.12, .42, .3), verm, [-.2, 0, 0])); g.add(mk(new THREE.BoxGeometry(.12, .42, .3), verm, [.2, 0, 0]));
    for (let i = 0; i < 6; i++) g.add(mk(new THREE.BoxGeometry(.04, .4 - (i % 2) * .03, .28 - (i % 2) * .03), fole, [-.12 + i * .048, 0, 0]));
    for (let i = 0; i < 8; i++) g.add(mk(new THREE.BoxGeometry(.03, .02, .06), i % 2 ? MAT.panoPreto : MAT.algodao, [-.27, -.16 + i * .045, .05]));
  } else if (tipo === 'zabumba') {
    g.add(mk(new THREE.CylinderGeometry(.3, .3, .26, 20), new THREE.MeshStandardMaterial({ color: 0x2a5aa0, roughness: .6 }), [0, 0, 0], [Math.PI / 2, 0, 0]));
    for (const s of [-1, 1]) g.add(mk(new THREE.CylinderGeometry(.305, .305, .015, 20), MAT.algodao, [0, 0, s * .135], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; g.add(mk(new THREE.CylinderGeometry(.008, .008, .28, 4), MAT.brass, [Math.cos(a) * .3, Math.sin(a) * .3, 0], [Math.PI / 2, 0, 0])); }
    g.add(mk(new THREE.CylinderGeometry(.015, .015, .4, 5), MAT.wood, [.3, .3, .2], [.4, 0, .8]));
  } else {
    const aco = MAT.blade; for (let k = 0; k < 3; k++) { const a = k / 3 * 6.28 + Math.PI / 2, a2 = (k + 1) / 3 * 6.28 + Math.PI / 2, p0 = V(Math.cos(a) * .2, Math.sin(a) * .2, 0), p1 = V(Math.cos(a2) * .2, Math.sin(a2) * .2, 0), m = p0.clone().lerp(p1, .5), L = p0.distanceTo(p1); const c = mk(new THREE.CylinderGeometry(.012, .012, L * .92, 6), aco, m.toArray()); c.quaternion.setFromUnitVectors(V(0, 1, 0), p1.clone().sub(p0).normalize()); g.add(c); }
    g.add(mk(new THREE.CylinderGeometry(.008, .008, .3, 5), aco, [.15, -.2, .05], [0, 0, 1]));
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const base = g.position.y;
  return { tipo, x, z, g, pego: false, tick(t) { if (!this.pego) { g.rotation.y = t * 1.2; g.position.y = base + Math.sin(t * 2) * .08; } } };
}

// ---------------- zona marcada no chão ----------------
export function zona(x, z, r, cor = [1, .8, .35]) {
  const y = groundY(x, z), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(...cor).multiplyScalar(1.6), transparent: true, opacity: .55, depthWrite: false, side: THREE.DoubleSide });
  const anel = new THREE.Mesh(new THREE.RingGeometry(r - .18, r, 64), m); anel.rotation.x = -Math.PI / 2; anel.position.set(x, y + .05, z); anel.renderOrder = 3; scene.add(anel);
  const z0 = { x, z, r, anel, ativa: true, tick(t) { anel.visible = z0.ativa; m.opacity = .35 + .25 * Math.sin(t * 2.5); } };
  return z0;
}

// ---------------- feixe que aponta o objetivo ----------------
export function feixe() {
  const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(1, .82, .4) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uT; uniform vec3 uC; varying vec2 vUv; void main(){ float a = (1. - vUv.y) * (.55 + .45*sin(vUv.y*30. - uT*4.)) * smoothstep(0.,.25,vUv.x)*smoothstep(1.,.75,vUv.x); gl_FragColor = vec4(uC * a * .75, 1.); }` });
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(.35, .6, 40, 12, 1, true), m); mesh.renderOrder = 6; scene.add(mesh);
  const f = { mesh, alvo: null, por(x, z) { f.alvo = x == null ? null : [x, z]; }, tick(t) { m.uniforms.uT.value = t; mesh.visible = !!f.alvo; if (f.alvo) { const [x, z] = f.alvo; mesh.position.set(x, groundY(x, z) + 20, z); const d = G.pl ? Math.hypot(G.pl.pos.x - x, G.pl.pos.z - z) : 99; mesh.material.opacity = 1; m.uniforms.uC.value.setRGB(1, .82, .4).multiplyScalar(Math.min(1, Math.max(.15, (d - 3) / 12))); } } };
  return f;
}
void angDiff; void glow; void world;
