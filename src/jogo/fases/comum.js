// Peças comuns às fases: braseiros que se acendem, NPCs que falam e o chefe que espera.
import { V } from '../../motor/util.js';
import { scene } from '../../motor/cena.js';
import { addCol, groundY, world } from '../../motor/mundo.js';
import { applyPose } from '../rig.js';
import { G } from '../estado.js';
import { SFX } from '../audio.js';
import { showBanner, sparks, talk } from '../efeitos.js';
import { HEROIS, ORDEM } from '../herois.js';

// braseiro que a jogadora pode acender (ou usar para descansar)
export function usavelBraseiro(b, onLight, nome = ['o braseiro', 'no braseiro']) {
  return {
    x: b.x, z: b.z, r: 2.1, b,
    label: () => b.lit ? `Descansar ${nome[1]}` : `Acender ${nome[0]}`,
    short: () => b.lit ? 'Descansar' : 'Acender',
    act() {
      const pl = G.pl;
      if (!b.lit) { b.set(true); SFX.ignite(); sparks(V(b.x, groundY(b.x, b.z) + 1.3, b.z), 40, 2.5, 0, 1.6); onLight(b); }
      else { showBanner('Você descansa', 'Vida e garrafadas restauradas', false, 2); SFX.heal(); }
      pl.hp = pl.maxHp; pl.flasks = pl.maxFlasks; pl.check.copy(pl.pos); pl.checkYaw = pl.yaw;
    },
  };
}

// ---------- NPCs ----------
// Os outros Guardiões esperam pelo caminho. Quem você escolheu para jogar não aparece como NPC:
// no lugar dele fica outro Guardião que ainda não está na fase.
let NPCS = [];
const quem = id => {
  if (!(G.heroi && G.heroi.id === id)) return id;
  return ORDEM.find(x => x !== G.heroi.id && !NPCS.some(n => n.id === x)) || id;
};
const LOCO0 = { thL: 0, thR: 0, knL: .08, knR: .08, bob: 0, lean: 0, sway: 0 };
function npcModelo(id) {
  const h = HEROIS[id], J = h.build(), pose = h.poses.show || h.poses.guard;
  J.tell.visible = false;
  return { group: J.root, update(t) { applyPose(J, pose, { ...LOCO0, bob: Math.sin(t * 1.6 + id.length) * .008, sway: Math.sin(t * 1.3 + id.length) * .02 }, t); } };
}

function vestir(n) {
  const id = quem(n.id);
  if (n.shownId === id) return;
  if (n.ch) scene.remove(n.ch.group);
  n.ch = npcModelo(id); n.shownId = id; n.name = HEROIS[id].npc;
  n.ch.group.position.set(n.x, groundY(n.x, n.z), n.z); n.ch.group.rotation.y = n.ry; scene.add(n.ch.group);
}
// [{ id, x, z, ry, lines }]
export function criarNPCs(list) {
  NPCS = list.map(n => Object.assign(n, { i: 0, shown: false, ch: null, shownId: null }));
  for (const n of NPCS) { addCol(n.x, n.z, .55); vestir(n); }
  return NPCS;
}
export function refazerNPCs() { for (const n of NPCS) vestir(n); }
export function updateNPCs(npcs, t) {
  const pl = G.pl;
  for (const n of npcs) {
    n.ch.update(t);
    if (G.game !== 'play' || !pl) continue;
    const d = Math.hypot(n.x - pl.pos.x, n.z - pl.pos.z);
    if (d < 3.4 && !n.shown) { n.shown = true; talk(n.name, n.lines[n.i % n.lines.length].replace('{voc}', G.heroi.vocativo)); n.i++; }
    if (d > 5) n.shown = false;
  }
}
// fala de abertura: se quem fala é o próprio Guardião escolhido, fala outro Guardião
export function fala(id, texto, atraso = 2200) { setTimeout(() => talk(HEROIS[quem(id)].npc, texto.replace('{voc}', G.heroi.vocativo)), atraso); }

// depois de uma queda o chefe volta ao centro e espera você se aproximar
export function chefeEspera(aggro = 11) {
  const b = G.boss; if (!b || !b.active || b.dead) return;
  b.state = 'idle'; b.aggro = aggro; b.st = 0;
}
