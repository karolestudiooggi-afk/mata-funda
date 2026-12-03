// Fase de mapa aberto com missão: a receita diz o mapa, quem mora nele e a sequência de etapas.
// Etapas: falar · resgatar (cabritos que seguem você até o curral) · buscar (itens espalhados) ·
// entregar · ondas (defender um lugar) · colher (plantas do caderno) · encontrar e escoltar (o menino) · chefe.
import { R as rnd, V, isMobile } from '../../motor/util.js';
import { groundY } from '../../motor/mundo.js';
import { gerarAberto } from '../../motor/cenarios/aberto.js';
import { vagalumes } from '../../motor/cenarios/brasil.js';
import { G } from '../estado.js';
import { SFX, forro } from '../audio.js';
import { showBanner, sparks, talk } from '../efeitos.js';
import { clampShapes } from '../fisica.js';
import { aplicarPoderes, ganharCha, ganharPresente, limparBornal } from '../remedios.js';
import { LUTAS } from './lutas.js';
import { ativarChefe, spawnEnemy } from '../inimigos.js';
import { registrarChefe } from '../chefes.js';
import { vitoria } from '../fluxo.js';
import { HEROIS } from '../herois.js';
import { plantaNoMapa } from '../plantas.js';
import { feixe, instrumento, morador, seguidor, zona } from '../objetos.js';
import { criarNPCs, fala, updateNPCs } from './comum.js';

const NOME_ITEM = { sanfona: 'a sanfona', zabumba: 'a zabumba', triangulo: 'o triângulo' };

export function criarFaseAberta(R) {
  let C = null, npcs = [], moradores = [], plantas = [], cabritos = [], itens = [], zonas = [], menino = null, fx = null;
  let luta = null, presoT = 0, presoP = V(), etapaI = -1, E = null, fight = false, ondaI = -1, ondaVivos = [], ondaEm = 0, surgiu = false;
  const NV = R.nevoa || [.018, .008, .03];
  const chefe = registrarChefe(R.chefe.id, R.chefe);
  const pos = ref => {
    if (Array.isArray(ref)) return ref;
    const p = C.pois[ref.em || ref]; if (!p) throw new Error('lugar desconhecido: ' + (ref.em || ref));
    const o = ref.off || [0, 0], f = ref.frente || 0, ry = p.ry ?? Math.atan2(-p.x, -p.z);
    return [p.x + o[0] + Math.sin(ry) * f, p.z + o[1] + Math.cos(ry) * f];
  };

  // ---------- etapas ----------
  function proxima() {
    etapaI++; E = R.missao[etapaI]; if (!E) return;
    E.feito = false; E.n = 0;
    if (E.tipo === 'resgatar') { E.total = cabritos.length; }
    if (E.tipo === 'buscar') { E.total = itens.length; }
    if (E.tipo === 'colher') { E.total = E.plantas.length; E.n = plantas.filter(q => E.plantas.includes(q.id) && q.colhida).length; if (E.n >= E.total) setTimeout(concluir, 1200); }
    if (E.tipo === 'ondas') { ondaI = -1; E.total = E.ondas.length; const [x, z] = pos(E.em); E.cx = x; E.cz = z; E.z0 = zona(x, z, E.r || 9, [1, .55, .3]); zonas.push(E.z0); ondaEm = G.now + 2.5; }
    if (E.tipo === 'chefe') {
      // o Encantado acorda no covil e sai andando pelo mapa: sem arena, sem porteira
      const b = G.boss; b.J.root.visible = true; surgiu = true; sparks(V(b.pos.x, b.pos.y + 1.5, b.pos.z), 50, 3, 0, 1.5);
      fight = true; ativarChefe(b); luta = LUTAS[R.luta] ? LUTAS[R.luta]({ C }) : null; if (luta) luta.inicio(b);
    }
    if (E.banner) showBanner(E.banner[0], E.banner[1] || '', E.tipo === 'chefe', 3);
    if (E.fala) fala(E.fala[0], E.fala[1], 600);
  }
  function concluir() {
    if (!E || E.feito) return; E.feito = true;
    const ef = E.efeito, pl = G.pl; SFX.heal();
    // cada etapa vencida vira o novo ponto de volta, e o fôlego e as garrafadas voltam
    if (!pl.dead) { pl.check.copy(pl.pos); pl.checkYaw = pl.yaw; pl.flasks = pl.maxFlasks; pl.hp = Math.min(pl.maxHp, pl.hp + pl.maxHp * .35); }
    if (E.fim) showBanner(E.fim[0], E.fim[1] || '', false, 2.8);
    if (E.presente) setTimeout(() => ganharPresente(E.presente), E.fim ? 3000 : 300);
    if (ef === 'forro') {
      forro(true); G.forro = true; const pc = C.palco;
      const trio = [{ nome: 'Sanfoneiro', camisa: 'chita', chapeu: 'couro', bigode: true, pele: 'peleClara', danca: true }, { nome: 'Zabumbeiro', camisa: 'panoAzul', chapeu: 'palha', pele: 'peleEscura', danca: true }, { nome: 'Triangueiro', camisa: 'panoVermelho', cabelo: 'branco', pele: 'pele', danca: true }];
      itens.forEach((it, k) => { it.pego = true; it.g.visible = true; const x = pc.x - 1.4 + k * 1.4, z = pc.z + .2; it.g.position.set(x + .35, pc.y + .9, z + .35); it.g.rotation.y = 0;
        const m = morador(trio[k] || {}, x, z, Math.atan2(G.pl.pos.x - x, G.pl.pos.z - z)); m.J.root.position.y = pc.y; moradores.push(m); });
      for (let i = 0; i < 40; i++) setTimeout(() => sparks(V(pc.x + rnd(-2, 2), pc.y + rnd(1, 3), pc.z + rnd(-2, 2)), 3, 1.5, 0, 1), i * 120);
    }
    if (ef === 'lambedor') { const z = moradores[0] || null; sparks(V(z ? z.x : G.pl.pos.x, groundY(G.pl.pos.x, G.pl.pos.z) + 1.4, z ? z.z : G.pl.pos.z), 40, 2, 1, 1.4); }
    setTimeout(proxima, 1800);
  }
  function proximaOnda() {
    if (!E || E.tipo !== 'ondas') return;
    ondaI++; if (ondaI >= E.ondas.length) { concluir(); E.z0.ativa = false; return; }
    showBanner(`Onda ${ondaI + 1} de ${E.ondas.length}`, E.subtitulo || 'Eles vêm do meio da cana', ondaI === E.ondas.length - 1, 2.4); SFX.roar && SFX.roar();
    ondaVivos = E.ondas[ondaI].map((kind, i) => { const a = rnd(0, 6.28), r = (E.r || 9) + rnd(7, 12); let x = E.cx + Math.sin(a) * r, z = E.cz + Math.cos(a) * r; const d = Math.hypot(x, z); if (d > C.raio - 2) { x *= (C.raio - 2) / d; z *= (C.raio - 2) / d; } return spawnEnemy(kind, x, z, a + Math.PI, { ambush: i % 3 === 0, aggro: 99, leash: 99, summoned: true }); });
  }
  // para onde aponta o feixe agora
  function alvoAtual() {
    if (!E) return null;
    const pl = G.pl;
    if (E.tipo === 'falar') { const n = alvoNPC(E.com); return n ? [n.x, n.z] : null; }
    if (E.tipo === 'resgatar') { if (cabritos.some(c => c.estado === 'seguindo')) { const z0 = C.pois[E.zona]; return [z0.x, z0.z]; } const p = cabritos.filter(c => c.estado === 'perdido').sort((a, b) => Math.hypot(a.pos.x - pl.pos.x, a.pos.z - pl.pos.z) - Math.hypot(b.pos.x - pl.pos.x, b.pos.z - pl.pos.z))[0]; return p ? [p.pos.x, p.pos.z] : null; }
    if (E.tipo === 'buscar') { const it = itens.filter(i => !i.pego).sort((a, b) => Math.hypot(a.x - pl.pos.x, a.z - pl.pos.z) - Math.hypot(b.x - pl.pos.x, b.z - pl.pos.z))[0]; return it ? [it.x, it.z] : null; }
    if (E.tipo === 'entregar') { const [x, z] = pos(E.em); return [x, z]; }
    if (E.tipo === 'ondas') return [E.cx, E.cz];
    if (E.tipo === 'colher') { const p = plantas.filter(q => E.plantas.includes(q.id) && !q.colhida).sort((a, b) => Math.hypot(a.x - pl.pos.x, a.z - pl.pos.z) - Math.hypot(b.x - pl.pos.x, b.z - pl.pos.z))[0]; return p ? [p.x, p.z] : null; }
    if (E.tipo === 'encontrar') return menino ? [menino.pos.x, menino.pos.z] : null;
    if (E.tipo === 'escoltar') { const [x, z] = pos(E.zona); return [x, z]; }
    if (E.tipo === 'chefe') { const b = G.boss; if (luta && luta.aprox && Math.hypot(b.pos.x - pl.pos.x, b.pos.z - pl.pos.z) > 14) { const q = luta.aprox(); return [q.x, q.z]; } return [b.pos.x, b.pos.z]; }
    return null;
  }
  const alvoNPC = id => moradores.find(m => m.id === id) || npcs.find(n => n.id === id);

  const F = {
    id: R.id, titulo: `Fase ${R.id}`, nome: R.nome, desc: R.desc, dica: R.dica, fim: R.fim, vitoria: R.vitoria,
    ...R.visual, spawn: [0, 0, 0], introFrom: [0, 5, 0], aberta: true,
    build() {
      C = gerarAberto(R.cenario); F.mapa = C;
      const [sx, sz] = pos(R.inicio), ry = Math.atan2(-sx, -sz); F.spawn = [sx, sz, ry]; F.introFrom = [sx - Math.sin(ry) * 6, 5, sz - Math.cos(ry) * 6];
      // Guardiões que dão dicas pelo caminho
      npcs = criarNPCs((R.npcs || []).map(n => { const [x, z] = pos(n); return { ...n, x, z, ry: Math.atan2(sx - x, sz - z) }; }));
      // moradores: quem pede ajuda
      moradores = (R.moradores || []).map(m => { const [x, z] = pos(m); const o = morador(m.visual || {}, x, z, Math.atan2(sx - x, sz - z)); o.id = m.id; o.nome = m.nome; return o; });
      // inimigos espalhados em grupos
      for (const gp of (R.grupos || [])) {
        const [gx, gz] = pos(gp);
        gp.tipos.forEach((k, i) => {
          if (isMobile && i > 2) return;
          let amb = k[0] === '!'; const kind = amb ? k.slice(1) : k, a = rnd(0, 6.28), r = rnd(1, gp.raio || 4);
          spawnEnemy(kind, gx + Math.sin(a) * r, gz + Math.cos(a) * r, rnd(0, 6.28), amb ? { ambush: true, aggro: 4.6 } : { aggro: kind === 'queimador' ? 12 : 9 });
        });
      }
      // o Encantado espera escondido na clareira
      const A = C.arena; spawnEnemy(chefe, A.x, A.z, Math.atan2(sx - A.x, sz - A.z), { arena: [A.x, A.z], visible: false });
      // plantas do caderno
      plantas = (R.plantas || []).map(p => { const [x, z] = pos(p); return plantaNoMapa(p.id, x, z, id => { ganharCha(id); aplicarPoderes(); if (E && E.tipo === 'colher' && E.plantas.includes(id)) { E.n++; if (E.n >= E.total) concluir(); } }); });
      // objetos de cada etapa
      for (const e of R.missao) {
        if (e.tipo === 'resgatar') cabritos = e.onde.map((ref, i) => seguidor('cabrito', ...pos(ref), i));
        if (e.tipo === 'buscar') itens = e.itens.map(it => Object.assign(instrumento(it.tipo, ...pos(it)), { emboscada: it.emboscada }));
        if (e.tipo === 'encontrar') menino = seguidor('menino', ...pos(e.onde));
      }
      for (const e of R.missao) if (e.zona && (e.tipo === 'resgatar' || e.tipo === 'escoltar')) { const [x, z] = pos(e.zona); const zr = e.raio || (C.pois[e.zona] && C.pois[e.zona].r) || 5; e.z0 = zona(x, z, zr); e.z0.ativa = false; zonas.push(e.z0); }
      fx = feixe(); limparBornal();
      // o que dá para usar com E / A
      F.usaveis = [
        ...plantas.map(p => p.usavel),
        ...moradores.map(m => ({ x: m.x, z: m.z, r: 2.6, rapido: true, ok: () => E && E.tipo === 'falar' && E.com === m.id && !E.feito, label: () => `Conversar com ${m.nome}`, short: () => 'Falar', act() { falar(); } })),
        ...npcs.map(n => ({ x: n.x, z: n.z, r: 2.6, rapido: true, ok: () => E && E.tipo === 'falar' && E.com === n.id && !E.feito, label: () => `Conversar com ${HEROIS[n.shownId || n.id].npc}`, short: () => 'Falar', act() { falar(); } })),
        ...cabritos.map(c => ({ get x() { return c.pos.x; }, get z() { return c.pos.z; }, r: 2.4, rapido: true, ok: () => E && E.tipo === 'resgatar' && c.estado === 'perdido', label: () => 'Chamar o cabrito', short: () => 'Chamar', act() { c.estado = 'seguindo'; SFX.tick(); talk('Cabrito', 'Méééé!', 1.6); } })),
        ...itens.map(it => ({ x: it.x, z: it.z, r: 2.2, ok: () => E && E.tipo === 'buscar' && !it.pego, label: () => `Pegar ${NOME_ITEM[it.tipo]}`, short: () => 'Pegar', act() { pegarItem(it); } })),
        { get x() { return E && E.tipo === 'entregar' ? pos(E.em)[0] : 1e9; }, get z() { return E && E.tipo === 'entregar' ? pos(E.em)[1] : 1e9; }, r: 4.2, ok: () => E && E.tipo === 'entregar' && !E.feito, label: () => E.acao || 'Entregar', short: () => 'Entregar', act() { concluir(); } },
        { get x() { return menino ? menino.pos.x : 1e9; }, get z() { return menino ? menino.pos.z : 1e9; }, r: 2.6, rapido: true, ok: () => E && E.tipo === 'encontrar' && menino.estado === 'perdido', label: () => `Chamar ${R.menino || 'o menino'}`, short: () => 'Chamar', act() { menino.estado = 'seguindo'; talk(R.menino || 'Menino', R.falaMenino || 'Você veio me buscar! Eu sigo você.'); concluir(); } },
      ];
      if (R.build) R.build(C, F);
    },
    bounds(p, r) { clampShapes(p, r, [C.area]); },
    camClamp(p) { const d = Math.hypot(p.x, p.z), m = C.raio + 4; if (d > m) { p.x *= m / d; p.z *= m / d; } },
    objective() {
      const b = G.boss; if (b.dead) return R.textos.paz;
      if (!E) return '';
      if (E.tipo === 'chefe') { const d = Math.hypot(b.pos.x - G.pl.pos.x, b.pos.z - G.pl.pos.z); return (luta ? luta.texto() : `Liberte ${R.chefe.curto}`) + (d > 16 ? ` · ${Math.round(d)} m` : ''); }
      let t = E.texto;
      if (E.tipo === 'resgatar') t += ` · ${E.n}/${E.total}` + (cabritos.some(c => c.estado === 'seguindo') ? ` (${cabritos.filter(c => c.estado === 'seguindo').length} seguindo você)` : '');
      if (E.tipo === 'buscar' || E.tipo === 'colher') t += ` · ${E.n}/${E.total}`;
      if (E.tipo === 'ondas') t += ondaI >= 0 && ondaI < E.ondas.length ? ` · onda ${ondaI + 1}/${E.ondas.length} · faltam ${ondaVivos.filter(e => !e.dead).length}` : '';
      const a = alvoAtual(); if (a) t += ` · ${Math.round(Math.hypot(a[0] - G.pl.pos.x, a[1] - G.pl.pos.z))} m`;
      return t;
    },
    alvo: () => alvoAtual(),
    marcas() {
      const m = [], pl = G.pl;
      for (const p of plantas) if (!p.colhida && Math.hypot(p.x - pl.pos.x, p.z - pl.pos.z) < 22) m.push([p.x, p.z, 'planta']);
      if (E && E.tipo === 'resgatar') for (const c of cabritos) if (c.estado !== 'salvo') m.push([c.pos.x, c.pos.z, 'cabrito']);
      if (E && E.tipo === 'buscar') for (const it of itens) if (!it.pego) m.push([it.x, it.z, 'item']);
      if (E && E.tipo === 'colher') for (const p of plantas) if (E.plantas.includes(p.id) && !p.colhida) m.push([p.x, p.z, 'item']);
      for (const e of G.enemies) if (!e.dead && !e.gone && !e.hidden && e.state !== 'idle') m.push([e.pos.x, e.pos.z, 'inimigo']);
      const b = G.boss; if (E && E.tipo === 'chefe' && b.active && !b.dead && !b.hidden && !(luta && luta.aprox && Math.hypot(b.pos.x - pl.pos.x, b.pos.z - pl.pos.z) > 14)) m.push([b.pos.x, b.pos.z, 'chefe']);
      return m;
    },
    fog() { return Math.min(NV[2], Math.max(NV[1], NV[0] + G.pl.deaths * .0015 - (G.boss.dead ? .005 : 0))); },
    intro() { if (R.abertura) fala(R.abertura[0], R.abertura[1], 1600); proxima(); },
    update(dt, t) {
      updateNPCs(npcs, t); for (const m of moradores) m.tick(t);
      for (const p of plantas) p.tick(dt, t);
      for (const z of zonas) z.tick(t);
      for (const it of itens) it.tick(t);
      const fila = cabritos.filter(c => c.estado === 'seguindo').concat(menino && menino.estado === 'seguindo' ? [menino] : []);
      for (const c of cabritos) c.tick(dt, t, fila);
      if (menino) menino.tick(dt, t, fila);
      // o feixe aponta o objetivo; na luta, só quando o Encantado está longe
      { const a = !G.boss.dead && alvoAtual(), pp = G.pl.pos, longe = a && Math.hypot(a[0] - pp.x, a[1] - pp.z) > 22; fx.por(...(a && (!E || E.tipo !== 'chefe' || longe) ? a : [null, null])); } fx.tick(t);
      const pl = G.pl, b = G.boss; if (!pl || G.game !== 'play' || !E) return;
      // regras de cada etapa
      if (E.tipo === 'resgatar') {
        const z0 = C.pois[E.zona], dentro = c => Math.hypot(c.pos.x - z0.x, c.pos.z - z0.z) < z0.r - .6;
        E.z0.ativa = cabritos.some(c => c.estado === 'seguindo');
        for (const c of cabritos) if (c.estado === 'seguindo' && dentro(c)) { c.estado = 'salvo'; c.curral = z0; const a = rnd(0, 6.28), r = rnd(.5, z0.r - 1.4); c.vaga = V(z0.x + Math.sin(a) * r, 0, z0.z + Math.cos(a) * r); E.n++; showBanner('Cabrito no curral', `${E.n} de ${E.total}`, false, 1.6); if (E.n >= E.total) concluir(); }
      }
      if (E.tipo === 'ondas' && ondaEm && G.now >= ondaEm) { ondaEm = 0; proximaOnda(); }
      if (E.tipo === 'ondas' && ondaI >= 0 && ondaI < E.ondas.length && !E.feito) {
        // onda vencida: a próxima vem logo depois (tempo de jogo, então a pausa não conta)
        if (!ondaEm && ondaVivos.length && ondaVivos.every(e => e.dead || e.gone)) { ondaVivos = []; ondaEm = G.now + 2.2; }
        if (Math.hypot(pl.pos.x - E.cx, pl.pos.z - E.cz) > (E.r || 9) + 10 && (t % 4) < dt) showBanner('Volte para o engenho', 'A moenda está sem proteção', true, 1.6);
      }
      if (E.tipo === 'escoltar' && menino) {
        const [zx, zz] = pos(E.zona); E.z0.ativa = true;
        if (Math.hypot(menino.pos.x - pl.pos.x, menino.pos.z - pl.pos.z) > 14 && menino.estado === 'seguindo') { menino.estado = 'perdido'; showBanner(`${R.menino || 'O menino'} ficou para trás`, 'Volte para buscá-lo', true, 2); }
        if (menino.estado === 'perdido' && Math.hypot(menino.pos.x - pl.pos.x, menino.pos.z - pl.pos.z) < 2.4) menino.estado = 'seguindo';
        if (Math.hypot(menino.pos.x - zx, menino.pos.z - zz) < (E.z0.r || 5)) { menino.estado = 'salvo'; menino.vaga = V(zx, 0, zz + 1); menino.curral = true; E.z0.ativa = false; concluir(); }
      }
      if (E.tipo === 'chefe' && b.active && !b.dead) {
        if (luta) luta.tick(dt, b, t);
        // Encantado enroscado numa casa ou no canavial: dá um passo de lado
        presoT += dt;
        if (presoT > 2.5) { if (b.state === 'chase' && b.airY < .3 && presoP.distanceTo(b.pos) < .5 && Math.hypot(b.pos.x - pl.pos.x, b.pos.z - pl.pos.z) > 4) { const a = Math.atan2(pl.pos.x - b.pos.x, pl.pos.z - b.pos.z) + (Math.random() < .5 ? 1.5 : -1.5); b.pos.x += Math.sin(a) * 2.5; b.pos.z += Math.cos(a) * 2.5; } presoT = 0; presoP.copy(b.pos); }
      }
    },
    onBossPhase2(b) {
      const inv = R.chefe.invoca || [];
      inv.forEach((kind, i) => { const a = i / inv.length * Math.PI * 2 + .6, r = 5.5, p = V(b.pos.x + Math.sin(a) * r, 0, b.pos.z + Math.cos(a) * r); clampShapes(p, .5, [C.area]); spawnEnemy(kind, p.x, p.z, 0, { ambush: true, summoned: true, aggro: 99, leash: 99 }); });
    },
    onRespawn() { G.eclipseGoal = 0; if (G.boss.active && !G.boss.dead) { G.boss.cd = 3; if (luta && luta.respawn) luta.respawn(G.boss); } if (E && E.tipo === 'ondas' && !E.feito && ondaI >= 0) { ondaI = Math.max(-1, ondaI - 1); ondaVivos = []; ondaEm = G.now + 2; } },
    onBossDead(b) {
      fight = false; G.eclipseGoal = 0; fx.por(null); if (luta) luta.fim();
      if (b) vagalumes([b.pos.x - 4, b.pos.x + 4, b.pos.z - 4, b.pos.z + 4], 120, [1, .9, .45]);
      vitoria();
    },
    // para os testes automáticos e para quem quiser pular etapas no modo de depuração
    dbg: { etapa: () => E && { tipo: E.tipo, i: etapaI, n: E.n, total: E.total, feito: E.feito }, concluir: () => concluir(), cabritos: () => cabritos, itens: () => itens, plantas: () => plantas, menino: () => menino, ondaVivos: () => ondaVivos, pos: r => pos(r) },
  };
  function falar() {
    const falas = E.falas || [];
    falas.forEach(([quem, txt], i) => setTimeout(() => talk(quem, txt.replace('{voc}', G.heroi.vocativo)), i * 3400));
    setTimeout(concluir, Math.max(400, falas.length * 3400 - 1200));
  }
  function pegarItem(it) {
    it.pego = true; it.g.visible = false; E.n++; SFX.heal && SFX.heal(); sparks(V(it.x, groundY(it.x, it.z) + .8, it.z), 24, 2, 0, 1.2);
    showBanner(`${NOME_ITEM[it.tipo][0].toUpperCase()}${NOME_ITEM[it.tipo].slice(1)} na mão`, `${E.n} de ${E.total}`, false, 1.8);
    if (it.emboscada) { showBanner('Emboscada!', 'A Ferrugem guardava isso', true, 1.6); it.emboscada.forEach((k, i) => { const a = i * 2.1 + rnd(0, 1), r = rnd(4, 6.5); spawnEnemy(k, it.x + Math.sin(a) * r, it.z + Math.cos(a) * r, a + Math.PI, { ambush: true, aggro: 99, leash: 30, summoned: true }); }); }
    if (E.n >= E.total) concluir();
  }
  return F;
}
