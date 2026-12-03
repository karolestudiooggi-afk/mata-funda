// Site de Mata Funda: a roda dos quatro Guardiões em volta da fogueira, a mata ao fundo
// e a câmera que acompanha a rolagem da página.
import * as THREE from 'three';
import { MAT, UP, V, WIND, buildMaterials, isMobile, lerp, reduceMotion, sstep, tick } from '../motor/util.js';
import { scene } from '../motor/cena.js';
import { GROUND, MOON_DIR, SKY_U, brazier, mountains, skyPalette, world } from '../motor/mundo.js';
import { skyDome } from '../motor/cenarios/pecas.js';
import { chaoMat } from '../motor/cenarios/gerador.js';
import { arvoreGigante, bandeirinhas, bordaMata, casa, plantar, vagalumes } from '../motor/cenarios/brasil.js';
import { rimCharacters } from '../motor/personagens.js';
import { criarAmbiente, criarPos, criarRenderer } from '../motor/render.js';
import { HEROIS } from '../jogo/herois.js';
import { POSE, applyPose } from '../jogo/rig.js';
import { modeloMapinguari } from '../jogo/vestes.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const step = (i, txt) => { const el = $('#ld-step'); if (el) el.textContent = txt; const b = $('#ld-bar'); if (b) b.style.width = (i / 5 * 100) + '%'; };

const canvas = $('#scene');
let PR = Math.min(devicePixelRatio || 1, isMobile ? 1.25 : 1.6);
let renderer;
try { renderer = criarRenderer(canvas, { exposure: 1.55, maxPR: PR }); }
catch (e) { window.__ostFail && window.__ostFail(); throw e; }

scene.background = new THREE.Color(0x1a1018);
scene.fog = new THREE.FogExp2(0x3a2a30, .018);
const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, .05, 1500);
camera.position.set(0, 1.6, 9);

step(1, 'Tecendo a chita e o barro…'); await tick();
buildMaterials(); rimCharacters();

// ---------- a clareira ----------
step(2, 'Plantando a Mata Funda…'); await tick();
GROUND.fn = (x, z) => Math.max(0, Math.hypot(x, z + 4) - 9) * .04 * (1 + Math.sin(x * .2) * .5);
skyDome();
skyPalette({ lo: [.62, .3, .16], hi: [.06, .07, .18], glow: [1, .5, .2], cloudD: [.2, .12, .14], cloudL: [.9, .5, .32], moon: [1, .84, .6], moonR: .13 });
mountains({ cores: [0x3a2430, 0x5a3036, 0x4a2a32] });
{
  const g = new THREE.PlaneGeometry(160, 160, 120, 120); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, GROUND.fn(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const chao = new THREE.Mesh(g, chaoMat('roca', 30)); chao.receiveShadow = true; scene.add(chao);
  const terreiro = new THREE.Mesh(new THREE.CircleGeometry(6.5, 48).rotateX(-Math.PI / 2), chaoMat('terraBatida', 4)); terreiro.position.y = .015; terreiro.receiveShadow = true; scene.add(terreiro);
}
const fogueira = brazier(0, 0, 0, true, true, 'site');
const acc = [];
// mata em volta, deixando aberta a vista do horizonte
const ring = []; for (let i = 0; i < 28; i++) { const a0 = i / 28 * 6.283, a1 = (i + 1) / 28 * 6.283, am = (a0 + a1) / 2; if (Math.cos(am) < -.55) continue; ring.push([Math.sin(a0) * 15, Math.cos(a0) * 15 - 4, Math.sin(a1) * 15, Math.cos(a1) * 15 - 4]); }
bordaMata(ring, acc, 1.2);
for (let i = 0; i < 20; i++) { const a = Math.PI + (i / 19 - .5) * 1.8 - .25, r = 24 + (i % 3) * 7; acc.push(['palmeira', Math.sin(a) * r, Math.cos(a) * r - 4, 1, i % 3, i]); }
for (let i = 0; i < 70; i++) { const x = (i % 10 - 4.5) * 1.1 + 9, z = -16 - Math.floor(i / 10) * 1.1; acc.push(['milho', x + Math.random() * .4, z, .9 + Math.random() * .3, Math.random() * 6]); }
for (let i = 0; i < 380; i++) { const a = Math.random() * 6.28, r = 3 + Math.random() * 20; acc.push(['capim', Math.sin(a) * r, Math.cos(a) * r - 4, .8 + Math.random() * .6, Math.random() * 6]); }
for (let i = 0; i < 90; i++) { const a = Math.random() * 6.28, r = 6 + Math.random() * 10; acc.push(['flor', Math.sin(a) * r, Math.cos(a) * r - 4, 1]); }
casa(-9.5, GROUND.fn(-9.5, -15), -15, .5, { caiada: true, luz: true, varanda: true });
casa(-14, GROUND.fn(-14, -9), -9, 1.1, { luz: true });
arvoreGigante(13, GROUND.fn(13, -24), -24, 1.1);
bandeirinhas(-6, -6, 6, -6, GROUND.fn, 3.6); bandeirinhas(-6.5, -6, -6.5, 4.5, GROUND.fn, 3.4); bandeirinhas(6.5, -6, 6.5, 4.5, GROUND.fn, 3.4);
plantar(acc, GROUND.fn, { capimMat: (() => { const m = MAT.capim.clone(); m.color.setHex(0x8a9a48); return m; })() });
vagalumes([-14, 14, -20, 10], isMobile ? 160 : 320, [1, .9, .45]);

// ---------- os Guardiões e o Encantado no horizonte ----------
step(3, 'Chamando os Guardiões…'); await tick();
const GU = {};
const LUGAR = { jaci: [-2.5, .9, .45], bento: [-.95, -.6, .12], tico: [.95, -.55, -.12], zefa: [2.5, .9, -.45] };
for (const id of ['jaci', 'bento', 'tico', 'zefa']) {
  const h = HEROIS[id], J = h.build(), [x, z, ry] = LUGAR[id];
  J.root.position.set(x, GROUND.fn(x, z), z + 2.4); J.root.rotation.y = ry; J.tell.visible = false; scene.add(J.root);
  GU[id] = { J, pose: h.poses.show || h.poses.guard, group: J.root, seed: x };
}
const mapi = modeloMapinguari(); mapi.root.scale.setScalar(6.5); mapi.root.position.set(40, -4, -62); mapi.root.rotation.y = -.55; mapi.tell.visible = false; scene.add(mapi.root);
applyPose(mapi, POSE.bIdle || POSE.guard, { thL: 0, thR: 0, knL: .08, knR: .08, bob: 0, lean: .05, sway: 0 }, 0);

// ---------- luz ----------
criarAmbiente(renderer, scene);
const hemi = new THREE.HemisphereLight(0xb09a84, 0x3a2a1a, 2.0); scene.add(hemi);
const sol = new THREE.DirectionalLight(0xffb070, 4.2);
sol.position.copy(V(-.6, .42, -.6).normalize().multiplyScalar(40)); sol.target.position.set(0, 0, 0);
sol.castShadow = true; sol.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 14, bottom: -14, near: 5, far: 90 });
sol.shadow.bias = -.0008; sol.shadow.normalBias = .05; scene.add(sol, sol.target);
const fill = new THREE.DirectionalLight(0xa8a0c8, 1.2); fill.position.set(4, 3, 10); scene.add(fill);
void MOON_DIR;

// ---------- pós ----------
const { composer, bloom, final: FINAL, resize: posResize } = criarPos(renderer, scene, camera);
FINAL.uniforms.uVig.value = .8; FINAL.uniforms.uLift.value = 1;

// ---------- tomadas da câmera ----------
const portrait = () => innerWidth / innerHeight < .8;
const SH = {};
function focusShot(c, { dist = 3.2, ang = .3, look = 1.2, shift = -.24, fov = 30 } = {}) {
  const P = c.group.position, a = c.group.rotation.y + ang, pt = portrait(), d = pt ? dist * 1.6 : dist;
  const p = V(P.x + Math.sin(a) * d, P.y + look - .05, P.z + Math.cos(a) * d), t = V(P.x, P.y + look - (pt ? .7 : 0), P.z);
  if (!pt) { const f = V().subVectors(t, p).normalize(), r = V().crossVectors(f, UP).normalize(); t.addScaledVector(r, shift * d); }
  return { p, t, fov: pt ? fov + 10 : fov };
}
function buildShots() {
  const pt = portrait(), s = (p, t, fov) => ({ p: V(...p), t: V(...t), fov });
  SH.hero = pt ? s([0, 1.6, 12], [0, .5, 0], 52) : s([1.2, 1.5, 9.4], [-1.3, 1.9, 0], 32);
  SH.world = pt ? s([0, 4, 14], [-6, 6, -60], 54) : s([2, 3.6, 12], [-8, 6, -60], 40);
  SH.chars = pt ? s([0, 2.4, 13], [0, 1, 1], 54) : s([0, 2.2, 10.5], [0, 1, 1.5], 36);
  SH.jaci = focusShot(GU.jaci, { look: 1.25 });
  SH.bento = focusShot(GU.bento, { look: 1.35, ang: .2, dist: 3.4 });
  SH.tico = focusShot(GU.tico, { look: 1.05, ang: .1, dist: 2.9 });
  SH.zefa = focusShot(GU.zefa, { look: 1.15, ang: -.3, dist: 3.1 });
  SH.encantados = pt ? s([-2, 2, 8], [38, 18, -62], 44) : s([-2, 1.8, 7.5], [27, 17, -62], 30);
  SH.play = pt ? s([3, .9, 6], [0, .9, 0], 46) : s([3.4, .8, 5.6], [.2, .9, 0], 34);
  SH.wish = pt ? s([0, 1.6, 12], [0, 4.5, -20], 50) : s([0, 1.6, 10.5], [-3, 4.2, -20], 36);
  SH.sky = pt ? s([0, 2, 9], [0, 20, -60], 52) : s([0, 2, 9], [-5, 19, -60], 40);
}
buildShots();

// ---------- abertura ----------
const INTRO = [
  { d: 5.2, p0: [16, 2.5, 6], p1: [11, 2.2, 3], t0: [-8, 5, -60], t1: [-14, 7, -60], fov: 34, cap: 'Onde a estrada de terra acaba, começa a Mata Funda.' },
  { d: 5.0, p0: [-3, 1.2, -10], p1: [-1, 1.6, -6], t0: [34, 14, -62], t1: [38, 18, -62], fov: 30, cap: 'A Ferrugem chegou pelo rio, e os Encantados esqueceram quem são.' },
  { d: 4.8, p0: [.8, .7, 3.2], p1: [.4, .9, 2.4], t0: [0, .6, 0], t1: [0, .8, 0], fov: 32, cap: 'Mas a fogueira ainda está acesa.', ignite: true },
  { d: 3.6, p0: [0, 1.4, 5], hero: true, fov: 32, cap: '' },
];
const INTRO_LEN = INTRO.reduce((s, x) => s + x.d, 0);
let introT = -1, introDone = false, titleShown = false, fogo = 1;
const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const capEl = $('#caption');
function setCaption(txt) {
  if (capEl.dataset.txt === txt) return; capEl.dataset.txt = txt;
  capEl.classList.remove('on'); clearTimeout(capEl._t);
  if (txt) capEl._t = setTimeout(() => { capEl.textContent = txt; capEl.classList.add('on'); }, 250);
}
function introCam(t) {
  let acc0 = 0;
  for (let i = 0; i < INTRO.length; i++) {
    const s = INTRO[i];
    if (t < acc0 + s.d || i === INTRO.length - 1) {
      const lt = Math.min(1, (t - acc0) / s.d), e = ease(lt);
      if (s.hero) {
        camera.position.lerpVectors(V(...s.p0), SH.hero.p, e); look.lerpVectors(V(0, 1.4, 0), SH.hero.t, e); camera.fov = lerp(s.fov, SH.hero.fov, e);
        if (lt > .18 && !titleShown) showTitle();
      } else { camera.position.lerpVectors(V(...s.p0), V(...s.p1), e); look.lerpVectors(V(...s.t0), V(...s.t1), e); camera.fov = s.fov; }
      const inT = t - acc0, outT = acc0 + s.d - t;
      fade = i === 0 ? Math.min(1, inT / 1.8) : Math.min(1, inT / .35); if (!s.hero) fade = Math.min(fade, outT / .3);
      setCaption(s.cap && lt > .1 && lt < .9 ? s.cap : '');
      if (s.ignite) { fogo = sstep(.25, .6, lt); if (lt > .3 && !s._f) { s._f = true; whoosh(); } }
      return;
    }
    acc0 += s.d;
  }
}
function showTitle() { titleShown = true; document.body.classList.add('titled'); }
function endIntro() { if (introDone) return; introDone = true; introT = -1; fade = 1; fogo = 1; setCaption(''); document.body.classList.remove('intro'); showTitle(); INTRO.forEach(s => { s._f = false; }); }
function startIntro() { INTRO.forEach(s => { s._f = false; }); introDone = false; introT = 0; titleShown = false; fade = 0; fogo = 0; document.body.classList.add('intro'); document.body.classList.remove('titled'); }

// ---------- rolagem → câmera ----------
let anchors = [];
function measure() {
  anchors = $$('[data-shot]').map(el => { const r = el.getBoundingClientRect(), top = r.top + scrollY; return { y: Math.max(0, top + r.height / 2 - innerHeight / 2), shot: el.dataset.shot }; }).sort((a, b) => a.y - b.y);
  if (anchors.length) anchors[0].y = 0;
}
const goal = { p: V(), t: V(), fov: 30 };
function scrollShot() {
  const y = scrollY; if (!anchors.length) return SH.hero;
  let i = 0; while (i < anchors.length - 1 && y >= anchors[i + 1].y) i++;
  const A = SH[anchors[i].shot], Bn = anchors[i + 1];
  if (!Bn) { goal.p.copy(A.p); goal.t.copy(A.t); goal.fov = A.fov; return goal; }
  const B = SH[Bn.shot], k = sstep(.12, .88, (y - anchors[i].y) / (Bn.y - anchors[i].y));
  goal.p.lerpVectors(A.p, B.p, k); goal.t.lerpVectors(A.t, B.t, k); goal.fov = lerp(A.fov, B.fov, k); return goal;
}

// ---------- som da noite: grilos, sapos, vento e um bumbo distante ----------
let AC = null, master = null, soundOn = false;
function initAudio() {
  AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0; master.connect(AC.destination);
  const buf = AC.createBuffer(1, AC.sampleRate * 4, AC.sampleRate), d = buf.getChannelData(0); let last = 0;
  for (let i = 0; i < d.length; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
  const src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; const wg = AC.createGain(); wg.gain.value = .35; src.connect(lp).connect(wg).connect(master); src.start();
  AC._noise = buf;
  // grilos: tons agudos em pulsos rápidos
  const grilo = (f, ph) => { const o = AC.createOscillator(); o.frequency.value = f; const g = AC.createGain(); g.gain.value = 0; o.connect(g).connect(master); o.start(); return { g, ph }; };
  const grilos = [grilo(4200, 0), grilo(4650, 1.7), grilo(3900, 3.1)];
  const sapo = () => { if (!soundOn) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = 'square'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(120, t + .12); const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + .16); o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + .2); };
  const bumbo = () => { if (!soundOn) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(48, t + .25); g.gain.setValueAtTime(.22, t); g.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(g).connect(master); o.start(t); o.stop(t + .55); };
  let beat = 0;
  setInterval(() => { if (!AC || !soundOn) return; const t = AC.currentTime; for (const c of grilos) { for (let k = 0; k < 3; k++) { c.g.gain.setValueAtTime(.012, t + c.ph * .1 + k * .07); c.g.gain.setValueAtTime(0, t + c.ph * .1 + k * .07 + .035); } } if (Math.random() < .35) sapo(); }, 900);
  setInterval(() => { beat++; if (beat % 4 === 0 || beat % 4 === 3) bumbo(); }, 430);
}
function whoosh() {
  if (!AC || !soundOn) return;
  const s = AC.createBufferSource(); s.buffer = AC._noise; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = .7;
  const g = AC.createGain(), t = AC.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.2, t + .15); g.gain.exponentialRampToValueAtTime(.001, t + 1.6);
  s.connect(f).connect(g).connect(master); s.start(); s.stop(t + 1.8);
}
function setSound(on) {
  try { if (!AC) initAudio(); soundOn = on; AC.resume(); master.gain.cancelScheduledValues(AC.currentTime); master.gain.linearRampToValueAtTime(soundOn ? .5 : 0, AC.currentTime + 1.2); }
  catch (err) { soundOn = false; }
  const b = $('#sound'); b.setAttribute('aria-pressed', soundOn); b.querySelector('span').textContent = soundOn ? 'Som ligado' : 'Som desligado';
}
$('#sound').addEventListener('click', () => setSound(!soundOn));

// ---------- UI ----------
$('#skip').addEventListener('click', endIntro);
$$('[data-trailer]').forEach(b => b.addEventListener('click', () => { scrollTo({ top: 0, behavior: 'instant' }); startIntro(); }));
['wheel', 'touchmove'].forEach(ev => addEventListener(ev, () => { if (introT >= 0 && introT > 1.2) endIntro(); }, { passive: true }));
addEventListener('keydown', e => { if (introT >= 0 && ['Escape', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) endIntro(); });
let mx = 0, my = 0; addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
let gate = false;
function enter(withSound) { if (!gate) return; gate = false; const g = $('#gate'); g.classList.remove('on'); setTimeout(() => g.hidden = true, 1200); if (withSound) setSound(true); startIntro(); }
$('#enter-sound').addEventListener('click', () => enter(true));
$('#enter-mute').addEventListener('click', () => enter(false));

// ---------- laço ----------
const clock = new THREE.Clock(), look = V(0, 1.6, 0), camLook = V(0, 1.6, 0);
let fade = 0, frames = 0, acc2 = 0;
function resize() { posResize(PR); buildShots(); measure(); }
addEventListener('resize', resize);
new ResizeObserver(() => measure()).observe(document.body);
const LOCO = { thL: 0, thR: 0, knL: .08, knR: .08, bob: 0, lean: 0, sway: 0 };

function frame() {
  const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  WIND.uTime.value = t; SKY_U.uTime.value = t;
  if (window.__dbg && __dbg.cam) { camera.position.copy(__dbg.cam.p); camLook.copy(__dbg.cam.t); camera.fov = __dbg.cam.fov || 32; }
  else if (gate) { const a = t * .05; camera.position.set(Math.sin(a) * 2.4, 1.6 + Math.sin(t * .2) * .1, 10 + Math.cos(a) * .6); camLook.set(0, 2.4, -8); camera.fov = 34; fade = Math.min(.6, fade + dt * .4); }
  else if (introT >= 0 && !introDone) { introT += dt; introCam(introT); camLook.copy(look); if (introT >= INTRO_LEN) endIntro(); }
  else {
    const g = scrollShot(), k = 1 - Math.exp(-dt * 2.6);
    camera.position.lerp(g.p, k); camLook.lerp(g.t, k); camera.fov = lerp(camera.fov, g.fov, k);
    if (fade < 1) fade = Math.min(1, fade + dt * 1.5);
    if (!reduceMotion) { const f = V().subVectors(camLook, camera.position).normalize(), r = V().crossVectors(f, UP).normalize(); camera.position.addScaledVector(r, mx * .006).addScaledVector(UP, -my * .004); }
  }
  const hand = reduceMotion ? 0 : 1;
  camera.position.x += Math.sin(t * .7) * .0025 * hand; camera.position.y += Math.sin(t * .9 + 1) * .002 * hand;
  camera.lookAt(camLook); camera.updateProjectionMatrix();
  // fogueira, Guardiões respirando, o olho do Mapinguari
  fogueira.k = lerp(fogueira.k, fogo, Math.min(1, dt * 2)); fogueira.apply();
  for (const f of world.fires) f.L.intensity = f.base * 1.6 * (f.b ? f.b.k : 1) * (.82 + .12 * Math.sin(t * 11 + f.seed) + .08 * Math.sin(t * 23.7 + f.seed * 2));
  for (const k in GU) { const c = GU[k]; applyPose(c.J, c.pose, { ...LOCO, bob: Math.sin(t * 1.6 + c.seed) * .008, sway: Math.sin(t * 1.2 + c.seed) * .02 }, t); }
  mapi.eyeMat.color.copy(mapi.eyeBase).multiplyScalar(5 + Math.sin(t * .8) * 1.5);
  for (const c of world.fogCards) { const u = c.userData; c.position.x = u.base.x + Math.sin(t * u.sp + u.base.z) * 1.6; c.rotation.y = Math.atan2(camera.position.x - c.position.x, camera.position.z - c.position.z); }
  for (const u of world.update) u(t);
  FINAL.uniforms.uTime.value = t; FINAL.uniforms.uFade.value = fade;
  composer.render(dt);
  frames++; acc2 += dt;
  if (acc2 > 2.5) { const fps = frames / acc2; frames = 0; acc2 = 0; if (fps < 38 && PR > .75) { PR = Math.max(.75, PR - .2); resize(); } }
  requestAnimationFrame(frame);
}

step(4, 'Acendendo a fogueira…'); await tick();
renderer.compile(scene, camera);
measure();
if (location.search.includes('dbg')) window.__dbg = { THREE, scene, camera, SH, GU, MAT, world, cam: null, V, bloom, composer };
step(5, 'Pronto.'); window.__ostOK = true;
const ld = $('#loader'); ld.classList.add('done'); setTimeout(() => ld.remove(), 1200);
if (reduceMotion || scrollY > innerHeight * .4 || location.hash) { endIntro(); camera.position.copy(scrollShot().p); camLook.copy(goal.t); }
else {
  const qt = +new URLSearchParams(location.search).get('t');
  if (qt) { startIntro(); introT = qt; }
  else { gate = true; fade = 0; fogo = .4; const g = $('#gate'); g.hidden = false; requestAnimationFrame(() => g.classList.add('on')); $('#enter-sound').focus({ preventScroll: true }); }
}
requestAnimationFrame(frame);
