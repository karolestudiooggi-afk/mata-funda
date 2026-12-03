// O bornal do Guardião: os chás feitos com as plantas colhidas e os presentes das missões
// (berrante, lambedor, vagalume). E os poderes permanentes que cada planta do caderno dá.
import { V } from '../motor/util.js';
import { G, $, enemiesAlive, dist } from './estado.js';
import { SFX } from './audio.js';
import { shockRing, showBanner, sparks, feathers } from './efeitos.js';
import { PLANTA, caderno, desenharPlanta } from './plantas.js';
import { atordoar, hitEnemy } from './inimigos.js';

// ---------------- poderes para sempre (somados do caderno) ----------------
export function aplicarPoderes() {
  const b = { vida: 0, folego: 0, regen: 0, cura: 0, garrafas: 0, dano: 0, espinhos: 0, defesa: 0, rolar: 0, correr: 0, bloqueio: 0, vel: 0, especial: 0, regenVida: 0, leve: 0 };
  for (const id of caderno()) { const P = PLANTA[id]; if (P && P.poder) for (const [k, v] of Object.entries(P.poder.b)) b[k] += v; }
  const ant = G.bonus || { vida: 0, folego: 0, garrafas: 0 }; G.bonus = b;
  const p = G.pl; if (!p || !G.heroi) return b;
  // vida, fôlego e garrafadas a mais entram na hora
  const h = G.heroi, mh = h.hp + b.vida, ms = h.stam + b.folego, mf = h.flasks + (G.assist ? 2 : 0) + b.garrafas;
  p.hp += mh - p.maxHp; p.maxHp = mh; p.maxStam = ms; p.stam = Math.min(ms, p.stam + (b.folego - (ant.folego || 0)));
  p.flasks = Math.max(0, p.flasks + (mf - p.maxFlasks)); p.maxFlasks = mf;
  return b;
}
export const bonus = () => G.bonus || aplicarPoderes();

// ---------------- efeitos com tempo (buffs) ----------------
const BUFF = {};
export const temBuff = k => (BUFF[k] || 0) > G.now;
const darBuff = (k, t) => { BUFF[k] = Math.max(BUFF[k] || 0, G.now) + t; };
export function limparBuffs() { for (const k in BUFF) delete BUFF[k]; G.pl && (G.pl.escudo = 0); }
// multiplicadores lidos pelo combate
export const mulDano = () => (1 + bonus().dano) * (temBuff('forca') ? 1.35 : 1);
export const mulDefesa = () => (1 - bonus().defesa) * (temBuff('casca') ? .5 : 1);
export const mulVel = () => (1 + bonus().vel) * (temBuff('pressa') ? 1.3 : 1);
export const mulFolego = () => (1 + bonus().regen) * (temBuff('folego2') ? 2 : 1);
export const semGastoFolego = () => temBuff('folego');
export const benzido = () => temBuff('benzido');

// ---------------- os itens ----------------
// chás: um por planta colhida na fase. Presentes: dados pela gente das missões.
export const PRESENTES = {
  berrante: { nome: 'Berrante do Seu Tonho', txt: 'Atordoa quem estiver a 14 m e deixa o Encantado vulnerável.', doses: 3, cor: '#c89a5a' },
  lambedor: { nome: 'Lambedor de Dona Socorro', txt: 'Cura 40 e por 12 s o assobio da Matinta (orbes e penas de fogo) não te machuca.', doses: 2, cor: '#8a4a1a' },
  vagalume: { nome: 'Vagalume do Zezinho', txt: 'A luz ofusca o olho do Mapinguari a 14 m: ele fica atordoado e vulnerável.', doses: 3, cor: '#d8ff6a' },
};
let bornal = [], sel = 0;
export function limparBornal() { bornal = []; sel = 0; desenharBornal(); }
export function ganharCha(id) {
  const P = PLANTA[id]; if (!P) return;
  const it = bornal.find(b => b.id === id); if (it) it.n++; else bornal.push({ id, tipo: 'cha', n: 1 });
  desenharBornal(); piscar(id);
}
export function ganharPresente(id) {
  const D = PRESENTES[id]; const it = bornal.find(b => b.id === id); if (it) it.n += D.doses; else bornal.unshift({ id, tipo: 'presente', n: D.doses });
  sel = bornal.findIndex(b => b.id === id); desenharBornal(); piscar(id);
  showBanner(D.nome, `${D.txt} (${G.isTouch ? 'toque no ícone' : G.pad ? '▲ no direcional' : 'tecla T'})`, false, 4.2); SFX.heal();
}
export const nomeItem = it => it.tipo === 'cha' ? PLANTA[it.id].cha.nome : PRESENTES[it.id].nome;
export const temItem = id => bornal.some(b => b.id === id && b.n > 0);
export function trocarItem(d = 1) { if (!bornal.length) return; sel = (sel + d + bornal.length) % bornal.length; desenharBornal(); SFX.tick(); }

// usar o item escolhido (ou o do índice dado, no toque)
export function usarItem(i = sel) {
  const p = G.pl, it = bornal[i]; if (!it || p.dead || G.game !== 'play') { SFX.tick(); return false; }
  const ok = it.tipo === 'cha' ? tomarCha(PLANTA[it.id].cha) : usarPresente(it.id);
  if (!ok) { SFX.tick(); return false; }
  it.n--; if (it.n <= 0) { bornal.splice(i, 1); sel = Math.min(sel, Math.max(0, bornal.length - 1)); }
  desenharBornal(); return true;
}

function emVolta(r) { const p = G.pl; return enemiesAlive().filter(e => !e.hidden && dist(p, e) < r + e.r); }
function tomarCha(C) {
  const p = G.pl, h = V(p.pos.x, p.pos.y + 1.2, p.pos.z);
  SFX.heal(); sparks(h, 22, 1.6, 1, 1.4);
  switch (C.ef) {
    case 'cura': p.hp = Math.min(p.maxHp, p.hp + C.v); if (C.casca) darBuff('casca', C.casca); break;
    case 'regen': p.regenCha = { v: C.v / C.t, ate: G.now + C.t }; break;
    case 'folego': p.stam = p.maxStam; darBuff('folego', C.t); break;
    case 'folego2': darBuff('folego2', C.t); break;
    case 'casca': darBuff('casca', C.t); break;
    case 'forca': darBuff('forca', C.t); break;
    case 'quebra': darBuff('quebra', C.t); break;
    case 'fogo': darBuff('fogo', C.t); break;
    case 'pressa': darBuff('pressa', C.t); break;
    case 'garrafa': if (p.flasks >= p.maxFlasks + 1) return false; p.flasks++; break;
    case 'especial': p.espCd = 0; break;
    case 'escudo': p.escudo = Math.max(p.escudo || 0, C.v); break;
    case 'calma': for (const e of emVolta(C.r)) { e.lento = C.t; e.lentoK = e.boss ? .7 : .45; } shockRing(V(p.pos.x, p.pos.y, p.pos.z), { color: [.7, .6, 1], k: 2.4, grow: C.r * 1.4, life: .7 }); break;
    case 'sono': for (const e of emVolta(C.r)) atordoar(e, e.boss ? 1.6 : 3.5); shockRing(V(p.pos.x, p.pos.y, p.pos.z), { color: [1, .5, .3], k: 2.4, grow: C.r * 1.5, life: .6 }); break;
    case 'lufada': for (const e of emVolta(C.r)) { hitEnemy(e, { dmg: 10, heavy: true, breaker: true }); atordoar(e, 1.4, V(e.pos.x - p.pos.x, 0, e.pos.z - p.pos.z).normalize().multiplyScalar(12)); } feathers(h, 30, 4, .9); shockRing(V(p.pos.x, p.pos.y, p.pos.z), { color: [1, .85, .3], k: 3, grow: 9, life: .5 }); break;
  }
  showBanner(C.nome, C.txt, false, 2.2);
  return true;
}
function usarPresente(id) {
  const p = G.pl, b = G.boss;
  if (id === 'lambedor') { p.hp = Math.min(p.maxHp, p.hp + 40); darBuff('benzido', 12); SFX.heal(); sparks(V(p.pos.x, p.pos.y + 1.2, p.pos.z), 30, 2, 1, 1.4); showBanner('Lambedor de Dona Socorro', 'O assobio não te alcança por 12 s', false, 2.4); return true; }
  const r = 14;
  if (id === 'berrante') { SFX.roar(); shockRing(V(p.pos.x, p.pos.y, p.pos.z), { color: [1, .8, .45], k: 2.6, grow: r * 1.3, life: .8 }); }
  if (id === 'vagalume') { SFX.cast(); for (let i = 0; i < 4; i++) sparks(V(p.pos.x, p.pos.y + 1.6, p.pos.z), 20, 5, 1, 2); shockRing(V(p.pos.x, p.pos.y, p.pos.z), { color: [.8, 1, .4], k: 3.2, grow: r * 1.3, life: .7 }); }
  let pegou = false;
  for (const e of emVolta(r)) { if (e.boss) { if (atordoar(e, id === 'vagalume' ? 3 : 2.5, null, true)) { e.vulneravel = G.now + 4.5; pegou = true; } } else atordoar(e, 2.5); }
  showBanner(PRESENTES[id].nome, pegou ? `${b.def.name} está atordoado e vulnerável!` : 'Chegue mais perto do Encantado', !pegou, 2);
  return true;
}

// ---------------- efeitos que rodam a cada quadro ----------------
let semDano = 0;
export function updateRemedios(dt) {
  const p = G.pl; if (!p || p.dead) return;
  if (p.regenCha && G.now < p.regenCha.ate) p.hp = Math.min(p.maxHp, p.hp + p.regenCha.v * dt);
  semDano += dt;
  const rv = bonus().regenVida; if (rv && semDano > 5 && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + rv * dt);
  // aura dos chás que estão valendo
  if (temBuff('fogo') && Math.random() < dt * 14) sparks(V(p.pos.x, p.pos.y + 1.1, p.pos.z), 1, 1, 0, 1);
  if (benzido() && Math.random() < dt * 10) sparks(V(p.pos.x, p.pos.y + 1.6, p.pos.z), 1, .8, 1, 1);
  const el = $('#buffs'); if (el) { const on = ['forca', 'casca', 'pressa', 'folego', 'folego2', 'quebra', 'fogo', 'benzido'].filter(temBuff).map(k => NOMEBUFF[k]); if (p.escudo > 0) on.push(`Escudo de cera ${Math.ceil(p.escudo)}`); const t = on.join(' · '); if (el.textContent !== t) el.textContent = t; }
}
export const levouDano = () => { semDano = 0; };
const NOMEBUFF = { forca: 'Força do caju', casca: 'Casca grossa', pressa: 'Pressa do jatobá', folego: 'Fôlego de juazeiro', folego2: 'Fôlego de chambá', quebra: 'Quebra-pedra', fogo: 'Golpes de alecrim', benzido: 'Benzido' };

// ---------------- o bornal na tela ----------------
const icones = {};
function icone(it) {
  const k = it.id; if (icones[k]) return icones[k];
  const cv = document.createElement('canvas');
  if (it.tipo === 'cha') desenharPlanta(cv, PLANTA[it.id]); else desenharPresente(cv, it.id);
  return (icones[k] = cv);
}
function desenharPresente(cv, id) {
  const W = 32, g = cv.getContext('2d'); cv.width = cv.height = W; g.imageSmoothingEnabled = false;
  g.fillStyle = '#efe2bf'; g.fillRect(0, 0, W, W);
  const px = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  if (id === 'berrante') { // chifre de boi com boquilha
    for (let i = 0; i < 18; i++) { const t = i / 17, x = 5 + i, y = 22 - Math.sin(t * Math.PI * .8) * 10, r = 1 + t * 3.5; px(x, y - r, '#2a1c12', 1, r * 2 + 2); px(x, y - r + 1, i % 3 ? '#c89a5a' : '#a87a40', 1, r * 2); }
    px(3, 20, '#2a1c12', 3, 4); px(4, 21, '#e8d0a0', 2, 2);
  } else if (id === 'lambedor') { // garrafa de xarope com rolha
    px(11, 9, '#2a1c12', 10, 19); px(12, 10, '#8a4a1a', 8, 17); px(13, 11, '#b06a2a', 2, 12); px(13, 5, '#2a1c12', 6, 5); px(14, 6, '#d8b888', 4, 3); px(12, 17, '#efe2bf', 8, 5); px(13, 18, '#3a6a2a', 6, 1); px(13, 20, '#3a6a2a', 4, 1);
  } else { // vagalume brilhando num vidrinho
    for (let r = 12; r > 0; r -= 2) { g.fillStyle = `rgba(216,255,106,${.08 + (12 - r) * .03})`; g.beginPath(); g.arc(16, 16, r, 0, 7); g.fill(); }
    px(14, 13, '#2a1c12', 4, 7); px(15, 14, '#f4ff9a', 2, 5); px(11, 12, '#2a1c12', 3, 2); px(18, 12, '#2a1c12', 3, 2);
  }
  g.fillStyle = '#5a3a22'; g.fillRect(0, 0, W, 1); g.fillRect(0, W - 1, W, 1); g.fillRect(0, 0, 1, W); g.fillRect(W - 1, 0, 1, W);
}
function piscar(id) { const el = document.querySelector(`#bornal [data-id="${id}"]`); if (el) { el.classList.remove('novo'); void el.offsetWidth; el.classList.add('novo'); } }
export function desenharBornal() {
  const box = $('#bornal'); if (!box) return;
  box.replaceChildren(); box.hidden = !bornal.length;
  bornal.forEach((it, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'bn' + (i === sel ? ' sel' : '') + (it.tipo === 'presente' ? ' pres' : ''); b.dataset.id = it.id;
    b.title = nomeItem(it); b.setAttribute('aria-label', `${nomeItem(it)}, ${it.n}`);
    const c = icone(it); const cc = c.cloneNode(); cc.getContext('2d').drawImage(c, 0, 0); b.append(cc);
    const n = document.createElement('span'); n.className = 'bn-n'; n.textContent = it.n; b.append(n);
    b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (G.isTouch) usarItem(i); else { sel = i; desenharBornal(); } });
    box.append(b);
  });
  const nm = $('#bornal-nome'); if (nm) { const it = bornal[sel]; nm.textContent = it ? `${G.isTouch ? '' : (G.pad ? '▲ ' : 'T · ')}${nomeItem(it)}${!G.isTouch && bornal.length > 1 ? (G.pad ? '  ◀▶ troca' : '  ·  V troca') : ''}` : ''; nm.hidden = !it; }
}
