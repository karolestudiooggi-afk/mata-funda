// O fim de cada fase: o Encantado anda solto pelo mapa aberto, cada um do seu jeito,
// e o que você fez na missão vira arma contra ele. Nada de arena fechada.
import * as THREE from 'three';
import { R as rnd, V } from '../../motor/util.js';
import { scene } from '../../motor/cena.js';
import { groundY } from '../../motor/mundo.js';
import { G, dist } from '../estado.js';
import { SFX } from '../audio.js';
import { feathers, shockRing, showBanner, sparks } from '../efeitos.js';
import { atordoar, setE } from '../inimigos.js';
import { zona } from '../objetos.js';

const longe = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export const LUTAS = {
  // Fase 1: o Corpo-Seco marcha para o curral atrás dos cabritos. Perto do curral os cabritos
  // berram todos juntos e ele se encolhe; o berrante do Seu Tonho faz o mesmo em qualquer lugar.
  curral({ C }) {
    const cur = C.pois.curral; let berroT = 3, z0 = null;
    return {
      inicio(b) { b.rumo = V(cur.x, 0, cur.z); b.rumoD = 15; z0 = zona(cur.x, cur.z, cur.r + 4, [1, .85, .5]); },
      tick(dt, b, t) {
        z0.tick(t);
        if (longe(b.pos, cur) < cur.r + 5 && b.airY < .5) {
          berroT -= dt;
          if (berroT <= 0) { berroT = 9; SFX.berro(); if (atordoar(b, 2.4, null, true)) { b.vulneravel = G.now + 4.5; showBanner('Os cabritos berram!', 'O Corpo-Seco se encolhe: bata agora', false, 2.2); } for (let i = 0; i < 5; i++) sparks(V(cur.x + rnd(-3, 3), groundY(cur.x, cur.z) + 1.2, cur.z + rnd(-3, 3)), 6, 1.5, 1, 1.2); }
        } else berroT = Math.min(berroT, 2.5);
      },
      texto: () => 'Liberte o Corpo-Seco · perto do curral os cabritos berram e ele se encolhe',
      fim() { z0.ativa = false; z0.tick(0); },
    };
  },

  // Fase 2: a Pisadeira pula de telhado em telhado atrás de você. O forró do coreto não deixa
  // ela em paz: quando ela pisa perto da praça, fica tonta.
  forro({ C }) {
    const pc = C.palco, casas = C.solidos.filter(g => g.userData.alto); let pulo = 6, forroT = 0, ultimo = null, z0 = null;
    return {
      inicio(b) { b.rumo = null; if (pc) z0 = zona(pc.x, pc.z, 11, [1, .8, .4]); },
      tick(dt, b, t) {
        if (z0) z0.tick(t);
        pulo -= dt; forroT -= dt; const p = G.pl;
        if (b.state === 'chase' && pulo <= 0 && b.airY < .3) {
          const op = casas.filter(g => g !== ultimo && longe(g.position, p.pos) > 5 && longe(g.position, p.pos) < 21 && longe(g.position, b.pos) > 4);
          const g = op[Math.floor(Math.random() * op.length)];
          if (g) { ultimo = g; pulo = rnd(7, 11); setE(b, 'telhado', { tl: { from: b.pos.clone(), to: V(g.position.x, 0, g.position.z), h0: b.airY, h: g.position.y + g.userData.alto - groundY(g.position.x, g.position.z), espera: rnd(1.2, 2) } }); }
          else pulo = 2.5;
        }
        if (pc && G.forro && forroT <= 0 && b.airY < .5 && longe(b.pos, pc) < 11) {
          forroT = 8; if (atordoar(b, 2.6, null, true)) { b.vulneravel = G.now + 4.5; showBanner('O forró atordoa a Pisadeira!', 'Ela não aguenta festa: bata agora', false, 2.2); SFX.shriek(); feathers(V(b.pos.x, b.pos.y + 1.5, b.pos.z), 30, 3); }
        }
      },
      texto: () => 'Liberte a Pisadeira · traga ela para perto do coreto: o forró deixa ela tonta',
      fim() { if (z0) { z0.ativa = false; z0.tick(0); } },
    };
  },

  // Fase 3: o Lobisomem caça você no canavial e some no meio da cana. Seu Damião acende a fornalha:
  // na luz do engenho ele não consegue sumir e apanha mais.
  fornalha({ C }) {
    const en = C.pois.engenho, R0 = 11; let aviso = false, luz = null, z0 = null;
    return {
      inicio(b) {
        b.rumo = null;
        luz = new THREE.PointLight(0xff9a40, 26, R0 * 2.4, 1.4); luz.position.set(en.x, groundY(en.x, en.z) + 4, en.z); scene.add(luz);
        z0 = zona(en.x, en.z, R0, [1, .55, .2]);
        showBanner('Seu Damião acende a fornalha', 'Na luz do engenho o Lobisomem fica fraco', false, 3);
      },
      tick(dt, b, t) {
        z0.tick(t); luz.intensity = 22 + Math.sin(t * 9) * 3 + Math.sin(t * 23) * 2;
        const dentro = longe(b.pos, en) < R0; b.naLuz = dentro;
        if (dentro) { b.vulneravel = G.now + .4; if (Math.random() < dt * 8) sparks(V(b.pos.x, b.pos.y + 1.4 * b.J.scale, b.pos.z), 2, 1.6, 0, 1.2); if (!aviso) { aviso = true; showBanner('A luz queima o Lobisomem', 'Aqui ele não some e apanha mais', false, 2.4); } }
      },
      texto: () => 'Liberte o Lobisomem · leve ele para a luz da fornalha do engenho',
      fim() { z0.ativa = false; z0.tick(0); if (luz) luz.intensity = 8; },
    };
  },

  // Fase 4: a Matinta Perera não vem atrás de você: assobia de um canto do mapa. Cada vez que apanha
  // bastante, some e vai assobiar em outro canto. O lambedor de Dona Socorro protege do assobio.
  assobio({ C }) {
    const cantos = ['arena', 'palafitas', 'sumauma', 'cruz'].map(k => C.pois[k]).filter(Boolean);
    let marco = .75, assobioT = 1.5, aprox = V(), aproxT = 0;
    return {
      inicio(b) { b.rumo = V(b.arena.x, 0, b.arena.z); b.rumoD = 12; },
      tick(dt, b) {
        b.rumo.set(b.arena.x, 0, b.arena.z);
        if (b.hp < b.maxHp * marco && marco > .2 && ['chase', 'recover', 'stagger'].includes(b.state)) {
          marco -= .25; const p = G.pl;
          const op = cantos.filter(c => longe(c, p.pos) > 24 && longe(c, b.pos) > 12); const c = op[Math.floor(Math.random() * op.length)] || cantos[0];
          b.arena.set(c.x, 0, c.z); setE(b, 'vanish'); showBanner('A Matinta sumiu', 'Siga o assobio', true, 2.4);
        }
        assobioT -= dt; const d = dist(b, G.pl);
        if (assobioT <= 0 && d > 12) { assobioT = 4.5; SFX.assobio(); }
        // no mapa ela aparece só mais ou menos onde está
        aproxT -= dt; if (aproxT <= 0) { aproxT = 3; aprox.set(b.pos.x + rnd(-5, 5), 0, b.pos.z + rnd(-5, 5)); }
      },
      aprox: () => aprox,
      respawn() { marco = .75; },
      texto: () => (G.boss && dist(G.boss, G.pl) > 14) ? 'Siga o assobio da Matinta Perera' : 'Liberte a Matinta · o lambedor (T) protege do assobio',
      fim() { },
    };
  },

  // Fase 5: o Mapinguari atravessa a mata rumo à casa de Dona Cotinha. O vagalume do Zezinho
  // ofusca o olho único dele.
  vagalume({ C }) {
    const casa = C.pois.cotinha; let aviso = false;
    return {
      inicio(b) { b.rumo = V(casa.x, 0, casa.z); b.rumoD = 16; },
      tick(dt, b) {
        if (!aviso && longe(b.pos, casa) < 14) { aviso = true; showBanner('O Mapinguari chegou perto da casa', 'Segure ele antes que derrube tudo', true, 2.6); SFX.roar(); shockRing(V(b.pos.x, b.pos.y, b.pos.z), { k: 2, grow: 10, life: .6 }); }
      },
      texto: () => 'Liberte o Mapinguari antes que ele chegue à casa de Dona Cotinha',
      fim() { },
    };
  },
};
