// A habilidade especial de cada Guardião (tecla C, Y no controle, botão "Especial" no toque).
// Cada uma muda o jeito de lutar: Jaci empurra com a pororoca, Bento laça e puxa, Tico vira redemoinho
// e Dona Zefa defuma o chão para se curar e atrasar quem entra na fumaça.
import * as THREE from 'three';
import { V, lerp } from '../motor/util.js';
import { scene } from '../motor/cena.js';
import { groundY } from '../motor/mundo.js';
import { G, angDiff, dist, enemiesAlive, facing } from './estado.js';
import { SFX } from './audio.js';
import { feathers, fireBandMat, groundMark, shake, shockRing, showBanner, sparks } from './efeitos.js';
import { POSE, mixPose } from './rig.js';
import { atordoar, hitEnemy } from './inimigos.js';

const FX = [];
const alvoNaFrente = (p, alcance, arco) => {
  const lt = G.lockT && !G.lockT.hidden && !G.lockT.dead && dist(p, G.lockT) < alcance ? G.lockT : null; if (lt) return lt;
  let best = null, bd = 1e9;
  for (const e of enemiesAlive()) { if (e.hidden) continue; const d = dist(p, e), a = Math.abs(angDiff(p.yaw, facing(p, e))); if (d > alcance || a > arco) continue; const s = d + a * 4; if (s < bd) { bd = s; best = e; } }
  return best;
};

// ---------------- Pororoca (Jaci) ----------------
// a pá do remo bate na terra e uma onda corre para a frente, empurrando todo mundo
function onda(x, z, yaw) {
  const g = new THREE.RingGeometry(.6, 1.6, 40, 1, -.75, 1.5); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, fireBandMat('frio')); m.material.side = THREE.DoubleSide; m.renderOrder = 6;
  m.position.set(x, groundY(x, z) + .15, z); m.rotation.y = yaw - Math.PI / 2; scene.add(m);
  FX.push({ t: 0, life: .7, tick(f, dt) { const k = f.t / f.life; m.scale.set(1 + k * 4.2, 1 + k * 2.4, 1 + k * 4.2); m.material.uniforms.uA.value = 1 - k; const r = 1.6 + k * 6.6; if (Math.random() < .9) { const a = yaw + (Math.random() - .5) * 1.4; sparks(V(x + Math.sin(a) * r, groundY(x, z) + .3, z + Math.cos(a) * r), 3, 2.2, 1, 1.6); } }, fim() { scene.remove(m); g.dispose(); } });
}
const pororoca = {
  nome: 'Pororoca', cd: 9, dur: .95,
  update(p, dt, PO) {
    const t = p.st;
    if (!p.espFeito && t > .42) {
      p.espFeito = true; onda(p.pos.x, p.pos.z, p.yaw); SFX.splash(); SFX.slam(); shake(.45);
      shockRing(V(p.pos.x + Math.sin(p.yaw) * 1.4, p.pos.y, p.pos.z + Math.cos(p.yaw) * 1.4), { color: [.3, .7, 1], k: 3, grow: 10, life: .55 });
      for (const e of enemiesAlive()) {
        if (e.hidden) continue; const d = dist(p, e); if (d > 8 || Math.abs(angDiff(p.yaw, facing(p, e))) > .85) continue;
        hitEnemy(e, { dmg: 24, heavy: true, breaker: true });
        const kb = V(e.pos.x - p.pos.x, 0, e.pos.z - p.pos.z).normalize().multiplyScalar((10 - d) * 3.4);
        atordoar(e, 1.3, kb);
      }
    }
    return t < .42 ? mixPose(PO.guard, POSE.heavyA, Math.min(1, t / .3), p.pose) : mixPose(POSE.heavyB, PO.guard, Math.min(1, (t - .42) / .5), p.pose);
  },
};

// ---------------- Laçada (Bento) ----------------
// o laço de couro voa até o alvo: bicho pequeno vem arrastado; Encantado fica atordoado
function corda(p, e, dur) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x8a6a40, roughness: .9 });
  const geo = new THREE.CylinderGeometry(.025, .025, 1, 5, 1, true); geo.translate(0, .5, 0); geo.rotateX(Math.PI / 2);
  const m = new THREE.Mesh(geo, mat); scene.add(m);
  const laco = new THREE.Mesh(new THREE.TorusGeometry(.45, .03, 5, 18), mat); laco.rotation.x = Math.PI / 2; scene.add(laco);
  const a = V(), b = V();
  FX.push({ t: 0, life: dur, tick(f) {
    const k = Math.min(1, f.t / .22);
    a.set(p.pos.x + Math.sin(p.yaw) * .4, p.pos.y + 1.3, p.pos.z + Math.cos(p.yaw) * .4);
    if (e) b.set(e.pos.x, e.pos.y + 1.1 * e.J.scale, e.pos.z); else b.set(p.pos.x + Math.sin(p.yaw) * 11, p.pos.y + 1.1, p.pos.z + Math.cos(p.yaw) * 11);
    b.lerpVectors(a, b, Math.max(.05, k)); m.position.copy(a); if (a.distanceToSquared(b) > 1e-4) m.lookAt(b); m.scale.set(1, 1, Math.max(.05, a.distanceTo(b))); laco.position.copy(b); // escala zero estraga a matriz (e a tela fica preta)
    laco.scale.setScalar(e && k >= 1 ? .55 * (e.J.scale || 1) : 1);
  }, fim() { scene.remove(m, laco); geo.dispose(); } });
}
const lacada = {
  nome: 'Laçada', cd: 8, dur: .85,
  update(p, dt, PO) {
    const t = p.st;
    if (!p.espFeito && t > .28) {
      p.espFeito = true; const e = alvoNaFrente(p, 13, .7); SFX.swing(true);
      corda(p, e, .75);
      if (e) setTimeout(() => {
        if (e.dead || e.gone) return; SFX.hit();
        if (e.boss) { hitEnemy(e, { dmg: 16, heavy: true, breaker: true }); atordoar(e, 1.1); showBanner('Laçado!', '', false, 1); }
        else { hitEnemy(e, { dmg: 10, heavy: true, breaker: true }); const d = dist(p, e), kb = V(p.pos.x - e.pos.x, 0, p.pos.z - e.pos.z).normalize().multiplyScalar(Math.max(0, d - 1.7) * 6); atordoar(e, 1.5, kb); }
      }, 220);
      else p.espCd = lacada.cd * .4; // errou: o laço volta logo
    }
    return t < .28 ? mixPose(PO.guard, POSE.oThrA, Math.min(1, t / .22), p.pose) : mixPose(POSE.oThrB, PO.guard, Math.min(1, (t - .28) / .55), p.pose);
  },
};

// ---------------- Redemoinho de Agosto (Tico) ----------------
// vira um redemoinho de poeira por três segundos: anda rápido, não é tocado e machuca quem encosta
const redemoinho = {
  nome: 'Redemoinho de Agosto', cd: 15, dur: 3.2, livre: true,
  inicio(p) {
    const g = new THREE.CylinderGeometry(1.25, .35, 3.4, 24, 1, true); g.translate(0, 1.7, 0);
    const m = new THREE.Mesh(g, fireBandMat('vento')); m.renderOrder = 6; scene.add(m); p.espMesh = m; p.espTick = 0;
    SFX.vanish(); sparks(V(p.pos.x, p.pos.y + .5, p.pos.z), 30, 3.5, 1, 1.5);
    FX.push({ t: 0, life: redemoinho.dur, tick(f) { m.position.copy(p.pos); m.rotation.y -= .5; m.material.uniforms.uA.value = Math.min(.42, f.t * 2, (redemoinho.dur - f.t) * 1.5); if (Math.random() < .5) feathers(V(p.pos.x + (Math.random() - .5) * 2, p.pos.y + Math.random() * 2.6, p.pos.z + (Math.random() - .5) * 2), 1, 2.2, .9); }, fim() { scene.remove(m); g.dispose(); } });
  },
  update(p, dt, PO, dir, mag, mover) {
    p.inv = true; p.espTick -= dt;
    mover(dir.x * mag * G.heroi.run * 1.45 * dt, dir.z * mag * G.heroi.run * 1.45 * dt);
    p.yaw += dt * 16;
    if (p.espTick <= 0) {
      p.espTick = .28;
      for (const e of enemiesAlive()) { if (e.hidden) continue; const d = dist(p, e); if (d > 2.3 + e.r) continue; hitEnemy(e, { dmg: 8, breaker: true }); if (!e.boss) atordoar(e, .35, V(p.pos.x - e.pos.x, 0, p.pos.z - e.pos.z).normalize().multiplyScalar(2)); }
    }
    return PO.run || PO.guard;
  },
  fim(p) { p.J.root.visible = true; },
};

// ---------------- Defumação (Dona Zefa) ----------------
// acende um maço de arruda e alecrim: a fumaça cura quem é do bem e atrasa quem é da Ferrugem
function defumacao(x, z) {
  const y = groundY(x, z), R0 = 3.6, dur = 7;
  groundMark(x, y, z, R0, dur, [.6, 1, .45]);
  const g = new THREE.CylinderGeometry(R0 * .95, R0, 2.2, 32, 1, true); g.translate(0, 1.1, 0);
  const m = new THREE.Mesh(g, fireBandMat('fumaca')); m.position.set(x, y, z); m.renderOrder = 6; scene.add(m);
  let tk = 0;
  FX.push({ t: 0, life: dur, tick(f, dt) {
    m.material.uniforms.uA.value = Math.min(.32, f.t * 1.2, (dur - f.t) * .5);
    if (Math.random() < .6) sparks(V(x + (Math.random() - .5) * R0 * 1.6, y + .2, z + (Math.random() - .5) * R0 * 1.6), 1, .6, 1, 1.1);
    const pl = G.pl; if (!pl.dead && Math.hypot(pl.pos.x - x, pl.pos.z - z) < R0) pl.hp = Math.min(pl.maxHp, pl.hp + dt * 7);
    tk -= dt; const bate = tk <= 0; if (bate) tk = 1;
    for (const e of enemiesAlive()) { if (e.hidden || Math.hypot(e.pos.x - x, e.pos.z - z) > R0 + e.r) continue; e.lento = .3; e.lentoK = e.boss ? .72 : .45; if (bate) hitEnemy(e, { dmg: 7 }); }
  }, fim() { scene.remove(m); g.dispose(); } });
}
const defuma = {
  nome: 'Defumação', cd: 16, dur: .8,
  update(p, dt, PO) {
    if (!p.espFeito && p.st > .4) { p.espFeito = true; defumacao(p.pos.x, p.pos.z); SFX.heal(); SFX.cast(); }
    return mixPose(PO.guard, POSE.heal, Math.sin(Math.min(1, p.st / p.esp.dur) * Math.PI), p.pose);
  },
};

export const ESPECIAIS = { jaci: pororoca, bento: lacada, tico: redemoinho, zefa: defuma };

export function updateEspeciais(dt) {
  for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i]; f.t += dt; f.tick(f, dt); if (f.t >= f.life) { f.fim(); FX.splice(i, 1); } }
}
export function limparEspeciais() { for (const f of FX) f.fim(); FX.length = 0; }
void lerp;
