// HUD: barras, frascos, objetivo, aviso de interação, barra do chefe e marcador de mira.
import { V } from '../motor/util.js';
import { G, $ } from './estado.js';
import { nearUse } from './jogadora.js';
import { ESPECIAIS } from './especiais.js';
import { PLANTA } from './plantas.js';

let H = null, hpLag = 1, bLag = 1, lastObj = '';
const EB = new Map();
export function initHUD() {
  H = { eb: $('#ebars'), hp: $('#hp'), hpl: $('#hp-lag'), st: $('#st'), fl: $('#fl'), boss: $('#boss'), bhp: $('#bhp'), bhpl: $('#bhp-lag'), prompt: $('#prompt'), lock: $('#lock'), use: $('#t-use'), obj: $('#obj'), esp: $('#esp'), espN: $('#esp-n'), espF: $('#esp-f'), tEsp: $('#t-esp'), mapa: $('#minimapa'), mapaN: document.querySelector('#mapa .mapa-n') };
  if (!(G.fase && G.fase.mapa && G.fase.mapa.minimapa)) $('#mapa').hidden = true;
}
const _v = V();
// barra de vida sobre cada inimigo que está lutando (ou já levou dano)
function barra(e) {
  let b = EB.get(e);
  if (!b) {
    const el = document.createElement('div'); el.className = 'ebar';
    el.innerHTML = '<span class="nm"></span><div class="b"><i class="lag"></i><i class="f"></i></div>';
    el.querySelector('.nm').textContent = e.def.nome || ''; if (!e.def.nome) el.querySelector('.nm').remove();
    H.eb.append(el); b = { el, f: el.querySelector('.f'), lag: el.querySelector('.lag'), l: 1, on: false }; EB.set(e, b);
  }
  return b;
}
function updateBars(dt, camera) {
  const pl = G.pl, W = innerWidth, Hh = innerHeight;
  for (const e of G.enemies) {
    const show = !e.dead && !e.gone && !e.hidden && e.J.root.visible && Math.hypot(e.pos.x - pl.pos.x, e.pos.z - pl.pos.z) < 22 &&
      (G.lockT === e || e.hp < e.maxHp || !['idle', 'submerged', 'return'].includes(e.state));
    let b = EB.get(e);
    if (!show) { if (b && b.on) { b.on = false; b.el.style.opacity = '0'; } continue; }
    b = barra(e);
    const v = _v.set(e.pos.x, e.pos.y + 2.12 * e.J.scale + (e.airY || 0), e.pos.z).project(camera);
    if (v.z > 1 || Math.abs(v.x) > 1.1 || Math.abs(v.y) > 1.1) { if (b.on) { b.on = false; b.el.style.opacity = '0'; } continue; }
    const k = Math.max(0, e.hp / e.maxHp); b.l = Math.max(k, b.l - dt * .5);
    b.f.style.transform = `scaleX(${k})`; b.lag.style.transform = `scaleX(${b.l})`;
    b.el.style.transform = `translate(${(v.x * .5 + .5) * W}px,${(-v.y * .5 + .5) * Hh}px)`;
    b.el.classList.toggle('lock', G.lockT === e);
    const nm = b.el.querySelector('.nm'); if (nm) nm.style.visibility = (G.lockT === e || Math.hypot(e.pos.x - pl.pos.x, e.pos.z - pl.pos.z) < 6) ? 'visible' : 'hidden';
    if (!b.on) { b.on = true; b.el.style.opacity = '1'; }
  }
}
export function updateHUD(dt, camera) {
  const pl = G.pl, b = G.boss;
  const hpk = Math.max(0, pl.hp / pl.maxHp); hpLag = Math.max(hpk, hpLag - dt * .35);
  H.hp.style.transform = `scaleX(${hpk})`; H.hpl.style.transform = `scaleX(${hpLag})`; H.st.style.transform = `scaleX(${Math.max(0, pl.stam / pl.maxStam)})`;
  H.fl.textContent = pl.flasks;
  if (b) {
    const bk = Math.max(0, b.hp / b.maxHp); bLag = Math.max(bk, bLag - dt * .25);
    H.bhp.style.transform = `scaleX(${bk})`; H.bhpl.style.transform = `scaleX(${bLag})`;
    H.boss.classList.toggle('on', b.active && !b.dead && b.state !== 'idle' && G.now - (b.shownAt || 0) > 1.5 && Math.hypot(b.pos.x - pl.pos.x, b.pos.z - pl.pos.z) < 40);
  }
  const obj = G.fase.objective(); if (obj !== lastObj) { lastObj = obj; H.obj.textContent = obj; }
  const u = G.game === 'play' && !pl.dead && pl.state === 'move' ? nearUse() : null;
  const txt = u ? u.label() : '';
  H.prompt.textContent = txt ? (G.isTouch ? txt : (G.pad ? 'A · ' : 'E · ') + txt) : ''; H.prompt.classList.toggle('on', !!txt);
  H.use.textContent = u ? u.short() : 'Usar'; H.use.classList.toggle('on', !!txt);
  updateBars(dt, camera);
  // especial: barra enche enquanto recarrega
  const E = ESPECIAIS[G.heroi.id];
  if (E) { if (H.espN.textContent !== E.nome) H.espN.textContent = E.nome; const k = Math.max(0, Math.min(1, 1 - (pl.espCd || 0) / E.cd)); H.espF.style.setProperty('--k', k.toFixed(3)); H.esp.classList.toggle('pronto', k >= 1); H.tEsp.classList.toggle('pronto', k >= 1); }
  minimapa(camera);
  const t = G.lockT;
  if (t && !t.dead && !t.hidden) {
    const v = _v.set(t.pos.x, t.pos.y + 1.3 * t.J.scale + (t.airY || 0), t.pos.z).project(camera);
    H.lock.style.left = ((v.x * .5 + .5) * innerWidth) + 'px'; H.lock.style.top = ((-v.y * .5 + .5) * innerHeight) + 'px'; H.lock.classList.toggle('on', v.z < 1);
  } else H.lock.classList.remove('on');
}

// ---------- mapa no canto: gira com a câmera, você no centro ----------
let mmT = 0;
function minimapa(camera) {
  const F = G.fase, MM = F.mapa && F.mapa.minimapa; if (!MM || !H.mapa) return;
  if (G.now - mmT < .05) return; mmT = G.now;
  const g = H.mapa.getContext('2d'), N = H.mapa.width, pl = G.pl, k = N / 2 / 40 / MM.esc; // mostra 40 m em volta
  const [px, pz] = MM.toPx(pl.pos.x, pl.pos.z);
  const fw = camera.getWorldDirection(_v), th = -Math.PI / 2 - Math.atan2(fw.z, fw.x);
  g.save(); g.fillStyle = '#2a2418'; g.fillRect(0, 0, N, N);
  g.translate(N / 2, N / 2); g.rotate(th); g.scale(k, k); g.translate(-px, -pz); g.imageSmoothingEnabled = true; g.drawImage(MM.cv, 0, 0); g.restore();
  const tela = (x, z) => { const [a, b] = MM.toPx(x, z), dx = (a - px) * k, dy = (b - pz) * k, c = Math.cos(th), s = Math.sin(th); return [N / 2 + dx * c - dy * s, N / 2 + dx * s + dy * c]; };
  const ponto = (x, z, cor, r = 4, borda = true) => { let [a, b] = tela(x, z); const dx = a - N / 2, dy = b - N / 2, d = Math.hypot(dx, dy), m = N / 2 - 8; if (d > m) { if (!borda) return; a = N / 2 + dx / d * m; b = N / 2 + dy / d * m; } g.fillStyle = cor; g.strokeStyle = 'rgba(20,12,4,.9)'; g.lineWidth = 2; g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); g.stroke(); };
  for (const [x, z, t] of (F.marcas ? F.marcas() : [])) {
    if (t === 'planta') ponto(x, z, '#bfe86a', 3, false);
    else if (t === 'cabrito') ponto(x, z, '#f4ecd8', 3.5);
    else if (t === 'item') ponto(x, z, '#e8a030', 4);
    else if (t === 'inimigo') ponto(x, z, '#c8343b', 2.5, false);
    else if (t === 'chefe') ponto(x, z, '#ff5a2a', 6.5);
  }
  const a = F.alvo && F.alvo();
  if (a) { let [x, y] = tela(a[0], a[1]); const dx = x - N / 2, dy = y - N / 2, d = Math.hypot(dx, dy), m = N / 2 - 10; if (d > m) { x = N / 2 + dx / d * m; y = N / 2 + dy / d * m; }
    g.save(); g.translate(x, y); g.fillStyle = '#f2b630'; g.strokeStyle = '#2a1c12'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 3.5 : 8, an = i / 10 * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); } g.closePath(); g.fill(); g.stroke(); g.restore(); }
  // você: seta no centro, apontando para onde o Guardião olha
  const ry = th + Math.atan2(Math.cos(pl.yaw), Math.sin(pl.yaw));
  g.save(); g.translate(N / 2, N / 2); g.rotate(ry); g.fillStyle = '#fff'; g.strokeStyle = '#1a1008'; g.lineWidth = 2; g.beginPath(); g.moveTo(9, 0); g.lineTo(-6, -6); g.lineTo(-3, 0); g.lineTo(-6, 6); g.closePath(); g.fill(); g.stroke(); g.restore();
  // o N acompanha o giro
  if (H.mapaN) { H.mapaN.style.left = (50 + Math.sin(th) * 41).toFixed(1) + '%'; H.mapaN.style.top = (50 - Math.cos(th) * 41).toFixed(1) + '%'; }
}
void PLANTA;
