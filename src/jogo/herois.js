// Os quatro Guardiões jogáveis: modelo (vestido no guarda-roupa de vestes.js), ficha da tela de escolha
// e o jeito de lutar de cada um.
import { POSE } from './rig.js';
import { modeloBento, modeloJaci, modeloTico, modeloZefa } from './vestes.js';

// ---------------- golpes ----------------
const YS = {
  s1: { dur: .62, a: POSE.slash1a, b: POSE.slash1b, t1: .17, t2: .31, hit: [.19, .3], dmg: 22, cost: 14, lunge: [.12, .3, 3.0], range: 2.35, arc: 2.4 },
  s2: { dur: .7, a: POSE.slash2a, b: POSE.slash2b, t1: .22, t2: .35, hit: [.24, .34], dmg: 26, cost: 16, lunge: [.18, .34, 2.8], range: 2.45, arc: 1.5 },
  hv: { dur: 1.05, a: POSE.heavyA, b: POSE.heavyB, t1: .5, t2: .63, hit: [.52, .62], dmg: 48, cost: 30, lunge: [.45, .62, 4.0], range: 2.7, arc: 1.6, heavy: true },
};
const HR = {
  s1: { dur: .86, a: POSE.slash1a, b: POSE.slash1b, t1: .3, t2: .45, hit: [.32, .44], dmg: 30, cost: 19, lunge: [.24, .42, 2.6], range: 2.65, arc: 2.3, breaker: true },
  s2: { dur: .9, a: POSE.slash2a, b: POSE.slash2b, t1: .32, t2: .47, hit: [.34, .46], dmg: 34, cost: 21, lunge: [.28, .45, 2.6], range: 2.75, arc: 1.6, breaker: true },
  hv: { dur: 1.36, a: POSE.heavyA, b: POSE.heavyB, t1: .72, t2: .86, hit: [.74, .85], dmg: 68, cost: 36, lunge: [.66, .84, 3.4], range: 2.9, arc: 1.6, heavy: true, armor: [0, .86], aoe: { t: .78, fwd: 2.0, r: 2.2, dmg: 26, fx: 'slam' } },
};
const OD = {
  s1: { dur: .5, a: POSE.slash1a, b: POSE.slash1b, t1: .13, t2: .25, hit: [.15, .24], dmg: 14, cost: 9, lunge: [.1, .24, 2.6], range: 2.35, arc: 2.3 },
  s2: { dur: .52, a: POSE.slash1b, b: POSE.slash1a, t1: .14, t2: .26, hit: [.16, .25], dmg: 15, cost: 10, lunge: [.1, .25, 2.6], range: 2.35, arc: 2.3 },
  s3: { dur: .66, a: POSE.oThrA, b: POSE.oThrB, t1: .2, t2: .32, hit: [.22, .32], dmg: 22, cost: 12, lunge: [.18, .32, 4.2], range: 2.6, arc: 1.1 },
  hv: { dur: 1.1, a: POSE.heavyA, b: POSE.heavyB, t1: .5, t2: .63, hit: [.52, .62], dmg: 24, cost: 28, lunge: [.45, .6, 2.0], range: 2.4, arc: 1.6, heavy: true, aoe: { t: .56, fwd: .4, r: 2.9, dmg: 30, fx: 'vento' } },
};
const MV = {
  s1: { dur: .56, a: POSE.mCastA, b: POSE.mCastB, t1: .18, t2: .28, cost: 10, lunge: [0, 0, 0], proj: { t: .22, dmg: 14, speed: 17, homing: 3.4 } },
  s2: { dur: .58, a: POSE.mCast2A, b: POSE.mCast2B, t1: .18, t2: .28, cost: 10, lunge: [0, 0, 0], proj: { t: .22, dmg: 15, speed: 17, homing: 3.4 } },
  hv: { dur: 1.0, a: POSE.mHvA, b: POSE.mHvB, t1: .45, t2: .58, cost: 30, lunge: [0, 0, 0], mark: { t: .5, r: 2.4, dmg: 44, delay: .6, range: 10 } },
};

// ---------------- fichas ----------------
export const HEROIS = {
  jaci: {
    id: 'jaci', nome: 'Jaci Tauá', curto: 'Jaci', titulo: 'A Filha do Rio', vocativo: 'Jaci', npc: 'Jaci',
    frase: 'Cresceu numa canoa e conversa com o rio como quem conversa com a avó.',
    arma: "Remo-lança de pau-d'arco", estilo: 'Defesa e empurrão — aparar na hora certa e jogar a onda', dificuldade: 'Fácil',
    atributos: [['Vida', 3], ['Força', 3], ['Agilidade', 3], ['Defesa', 5], ['Alcance', 4]],
    golpes: [['Especial · Pororoca', 'Bate o remo na terra e uma onda corre para a frente, empurrando e derrubando todo mundo.'], ['Correnteza', 'Defenda no instante do golpe: o ataque volta e o inimigo cambaleia.'], ['Golpe leve', 'Dois cortes largos com a pá do remo.'], ['Golpe forte', 'Pancada de cima que quebra escudos.']],
    build: modeloJaci, hp: 100, stam: 100, regen: 36, walk: 2.7, run: 5.4, block: .85, heal: 45, healT: .55, flasks: 3,
    roll: { v: 7.2, back: 5, T: .62, inv: [.04, .42] }, poses: { guard: POSE.guard, run: POSE.run, block: POSE.block, show: POSE.ysShow },
    combo: ['s1', 's2'], atk: YS, luz: [0xffc890, 2.2], aparo: true,
  },
  bento: {
    id: 'bento', nome: 'Bento Aroeira', curto: 'Bento', titulo: 'O Vaqueiro', vocativo: 'Seu Bento', npc: 'Bento',
    frase: 'Vaqueiro do sertão, de gibão e chapéu de couro. Fala pouco e nunca recua.',
    arma: 'Facão de lavoura', estilo: 'Pesado e de perto — laça, puxa e derruba', dificuldade: 'Média',
    atributos: [['Vida', 5], ['Força', 5], ['Agilidade', 1], ['Defesa', 3], ['Alcance', 3]],
    golpes: [['Especial · Laçada', 'Joga o laço de couro: assombrado pequeno vem arrastado até o facão; Encantado fica atordoado.'], ['Pancada do Sertão', 'O chão treme e derruba quem estiver perto. Ninguém interrompe esse golpe.'], ['Gibão de Couro', 'Muito mais vida, e cada assombrado vencido devolve um pouco.'], ['Golpe leve', 'Facãozadas que já quebram escudos.']],
    build: modeloBento, hp: 140, stam: 92, regen: 31, walk: 2.45, run: 4.9, block: 1.1, heal: 50, healT: .6, flasks: 3,
    roll: { v: 6.1, back: 4.3, T: .7, inv: [.06, .42] }, poses: { guard: POSE.hGuard, run: POSE.hRun, block: POSE.block, show: POSE.hGuard },
    combo: ['s1', 's2'], atk: HR, luz: [0xffb070, 2.2], vidaPorAbate: 8,
  },
  tico: {
    id: 'tico', nome: 'Tico Redemoinho', curto: 'Tico', titulo: 'O Moleque do Vento', vocativo: 'Tico', npc: 'Tico',
    frase: 'Fez um pacto com o redemoinho de agosto. Nunca está onde você olhou.',
    arma: 'Bastão de pau-ferro', estilo: 'Rápido e escorregadio — entra e sai, vira redemoinho', dificuldade: 'Média',
    atributos: [['Vida', 2], ['Força', 2], ['Agilidade', 5], ['Defesa', 2], ['Alcance', 3]],
    golpes: [['Especial · Redemoinho de Agosto', 'Vira um redemoinho de poeira por três segundos: corre mais, nada o acerta e quem encosta apanha.'], ['Rabo de Arraia', 'Giro de capoeira com o bastão que derruba quem está em volta.'], ['Cambalhota dupla', 'Aperte esquivar de novo no meio do rolamento para emendar outro.'], ['Golpe leve', 'Três bastonadas; a última é uma estocada.']],
    build: modeloTico, hp: 90, stam: 110, regen: 42, walk: 2.85, run: 5.6, block: 1.35, heal: 62, healT: .4, flasks: 4,
    roll: { v: 7.6, back: 5.2, T: .6, inv: [.04, .44] }, poses: { guard: POSE.oGuard, run: POSE.oRun, block: POSE.block },
    combo: ['s1', 's2', 's3'], atk: OD, luz: [0xd8ffb0, 2.4], duplo: true,
  },
  zefa: {
    id: 'zefa', nome: 'Dona Zefa', curto: 'Zefa', titulo: 'A Benzedeira', vocativo: 'Dona Zefa', npc: 'Dona Zefa',
    frase: 'Já curou meia vila de quebranto. Diz que não briga — só benze com força.',
    arma: 'Ramo de arruda e terço', estilo: 'De longe — frágil, mas cura na fumaça', dificuldade: 'Média',
    atributos: [['Vida', 1], ['Força', 3], ['Agilidade', 4], ['Defesa', 1], ['Alcance', 5]],
    golpes: [['Especial · Defumação', 'Acende arruda e alecrim: a fumaça cura Dona Zefa e deixa os assombrados lentos e tossindo.'], ['Reza Forte', 'Marca o chão onde está o alvo; logo depois, a reza estoura.'], ['Passo de Vento', 'Some e reaparece alguns metros à frente.'], ['Golpe leve', 'Bênçãos de luz verde que perseguem o inimigo.']],
    build: modeloZefa, hp: 80, stam: 100, regen: 40, walk: 2.8, run: 5.5, block: 1.6, heal: 45, healT: .55, flasks: 3,
    roll: { v: 0, back: 0, T: .38, inv: [0, .34], blink: 4.4 }, poses: { guard: POSE.mGuard, run: POSE.mRun, block: POSE.mBlock },
    combo: ['s1', 's2'], atk: MV, luz: [0xe0ffb0, 2.4], frio: true, corBolt: 0xd8ff8a, corMarca: [.75, 1, .45],
  },
};
export const ORDEM = ['jaci', 'bento', 'tico', 'zefa'];
