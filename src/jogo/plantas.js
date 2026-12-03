// Caderno de Plantas: plantas nativas do Nordeste que o Guardião encontra pelo caminho.
// Cada uma tem uma ficha no estilo de farmacopeia, com desenho em pixel art feito por código.
// O texto resume o uso POPULAR registrado em fontes como Embrapa, UFC/Farmácias Vivas e estudos de etnobotânica;
// o jogo não ensina a fazer remédio e lembra sempre de procurar orientação profissional.
import * as THREE from 'three';
import { MAT, R, V, glow, mk } from '../motor/util.js';
import { scene } from '../motor/cena.js';
import { groundY } from '../motor/mundo.js';
import { G, $, pref } from './estado.js';
import { SFX } from './audio.js';
import { sparks } from './efeitos.js';

export const PLANTAS = [
  { id: 'juazeiro', nome: 'Juazeiro', ci: 'Sarcomphalus joazeiro', autor: '(Mart.) Hauenschild', sin: 'antes Ziziphus joazeiro', familia: 'Rhamnaceae', parte: 'Entrecasca e folhas',
    uso: 'A raspa da casca faz espuma (tem saponinas) e é usada para escovar os dentes e lavar o cabelo contra a caspa. O chá das cascas aparece em receitas caseiras para tosse e gripe.',
    cuidado: 'Tire a casca de um lado só do tronco: rodear a árvore com cortes pode matá-la.',
    sabia: 'Fica verde no meio da seca. O fruto, o juá, alimenta gente, bode e passarinho.',
    poder: { txt: 'Sombra do juazeiro: o fôlego volta 10% mais rápido.', b: { regen: .1 } }, cha: { nome: "Chá de juazeiro", txt: 'Fôlego cheio, e por 8 s correr e bater não gastam fôlego.', ...{ ef: 'folego', t: 8 } },
    px: { tipo: 'arvore', forma: 'larga', tronco: '#6a4a30', folhas: ['#2f6a2a', '#4f8a34', '#7aaa44'], fruto: '#e0b030' } },
  { id: 'mandacaru', nome: 'Mandacaru', ci: 'Cereus jamacaru', autor: 'DC.', familia: 'Cactaceae', parte: 'Caule, raiz e fruto',
    uso: 'No interior, é lembrado em receitas caseiras para problemas nos rins e para tosse. O fruto é comestível e, sem os espinhos, o caule vira comida do gado na seca.',
    cuidado: 'Espinhos firmes. Uso como remédio só com orientação: há poucos estudos em gente.',
    sabia: 'Quando o mandacaru floresce, o sertanejo diz que a chuva está chegando.',
    poder: { txt: 'Espinhos: quem te acerta de perto leva 5 de dano.', b: { espinhos: 5 } }, cha: { nome: "Seiva de mandacaru", txt: 'Por 10 s você recebe metade do dano.', ...{ ef: 'casca', t: 10 } },
    px: { tipo: 'cacto', cor: ['#2f6a3a', '#4a8a4a', '#7ab06a'], flor: '#f4f0e0', fruto: '#d0307a' } },
  { id: 'aroeira', nome: 'Aroeira-do-sertão', ci: 'Myracrodruon urundeuva', autor: 'Allemão', familia: 'Anacardiaceae', parte: 'Entrecasca',
    uso: 'Usada como cicatrizante e anti-inflamatória. No Ceará, deu origem ao elixir de aroeira das Farmácias Vivas.',
    cuidado: 'Espécie ameaçada de extinção pela retirada predatória da casca. Pesquisas mostram que os brotos podem substituir a casca.',
    sabia: 'O nome "aroeira" vem de "árvore da arara", onde a ave gosta de pousar.',
    poder: { txt: 'A garrafada cura 8 a mais.', b: { cura: 8 } }, cha: { nome: "Chá de aroeira", txt: 'Cura 40 de vida aos poucos, em 5 s.', ...{ ef: 'regen', v: 40, t: 5 } },
    px: { tipo: 'arvore', forma: 'alta', tronco: '#5a3a28', folhas: ['#3a5a24', '#5a7a2c', '#8a9a3a'] } },
  { id: 'mastruz', nome: 'Mastruz', ci: 'Dysphania ambrosioides', autor: '(L.) Mosyakin & Clemants', familia: 'Amaranthaceae', parte: 'Folhas',
    uso: 'Muito usado nos quintais como vermífugo caseiro (por causa do ascaridol) e em lambedores para gripe.',
    cuidado: 'Tóxico em excesso ou em uso repetido. Não é para grávidas, quem amamenta ou crianças. Só com orientação.',
    sabia: 'Tem cheiro forte que se sente de longe; também é chamado de erva-de-santa-maria.',
    poder: { txt: '+6 de vida.', b: { vida: 6 } }, cha: { nome: "Lambedor de mastruz", txt: 'Cura 35 de vida na hora.', ...{ ef: 'cura', v: 35 } },
    px: { tipo: 'erva', forma: 'serrilhada', folhas: ['#3a7a30', '#5a9a3a', '#8ac050'], flor: '#a8c860' } },
  { id: 'cidreira', nome: 'Erva-cidreira-de-arbusto', ci: 'Lippia alba', autor: '(Mill.) N.E.Br. ex Britton & P.Wilson', familia: 'Verbenaceae', parte: 'Folhas',
    uso: 'O chá das folhas é usado como calmante e para má digestão. É uma das plantas mais cultivadas nos hortos das Farmácias Vivas.',
    cuidado: 'Várias plantas diferentes são chamadas de "cidreira". Confirme qual é antes de usar.',
    sabia: 'As flores são pequenas e lilases, e a folha amassada cheira a limão.',
    poder: { txt: 'Defender gasta 12% menos fôlego.', b: { bloqueio: .12 } }, cha: { nome: "Chá de cidreira", txt: 'Os assombrados em volta ficam lentos por 6 s.', ...{ ef: 'calma', t: 6, r: 12 } },
    px: { tipo: 'erva', forma: 'arbusto', folhas: ['#3a6a2e', '#5a8a3a', '#80b050'], flor: '#b890e0' } },
  { id: 'cajueiro', nome: 'Cajueiro', ci: 'Anacardium occidentale', autor: 'L.', familia: 'Anacardiaceae', parte: 'Casca e caju',
    uso: 'O chá ou o gargarejo da casca é usado para inflamações na boca e na garganta. O caju é rico em vitamina C.',
    cuidado: 'A castanha crua tem um óleo que queima a pele. Só se come depois de torrada.',
    sabia: 'O caju é o pedúnculo. O fruto de verdade é a castanha, pendurada embaixo.',
    poder: { txt: '+5% de dano.', b: { dano: .05 } }, cha: { nome: "Suco de caju", txt: '+35% de dano por 10 s.', ...{ ef: 'forca', t: 10 } },
    px: { tipo: 'arvore', forma: 'caju', tronco: '#6a4830', folhas: ['#2f5e2a', '#4a7a30', '#6a9a3a'], fruto: '#e04030', fruto2: '#f0c030' } },
  { id: 'quebrapedra', nome: 'Quebra-pedra', ci: 'Phyllanthus niruri', autor: 'L.', familia: 'Phyllanthaceae', parte: 'Parte aérea',
    uso: 'O chá é um dos remédios caseiros mais conhecidos para pedras nos rins.',
    cuidado: 'Não use na gravidez nem por muito tempo sem acompanhamento.',
    sabia: 'As bolinhas verdes (os frutos) ficam escondidas embaixo das folhinhas.',
    poder: { txt: 'Rolar gasta 15% menos fôlego.', b: { rolar: .15 } }, cha: { nome: "Chá de quebra-pedra", txt: 'Por 10 s todo golpe quebra escudo e o dobro de postura.', ...{ ef: 'quebra', t: 10 } },
    px: { tipo: 'erva', forma: 'miuda', folhas: ['#3a7a34', '#5a9a44', '#90c060'], fruto: '#c8e070' } },
  { id: 'umbuzeiro', nome: 'Umbuzeiro', ci: 'Spondias tuberosa', autor: 'Arruda', familia: 'Anacardiaceae', parte: 'Fruto e raízes (xilopódios)',
    uso: 'O umbu é fonte de água, vitaminas e sais na seca. As "batatas" das raízes guardam muita água.',
    cuidado: 'Não arranque as batatas: é com elas que a árvore atravessa a seca.',
    sabia: 'Euclides da Cunha a chamou de "árvore sagrada do sertão". Em tupi, o nome quer dizer "árvore que dá de beber".',
    poder: { txt: '+1 garrafada.', b: { garrafas: 1 } }, cha: { nome: "Umbu da raiz", txt: 'Ganha uma garrafada na hora.', ...{ ef: 'garrafa' } },
    px: { tipo: 'arvore', forma: 'guarda', tronco: '#6a5a48', folhas: ['#3a6a30', '#5a8a3a', '#8aaa48'], fruto: '#c8d050' } },
  { id: 'mulungu', nome: 'Mulungu', ci: 'Erythrina velutina', autor: 'Willd.', familia: 'Fabaceae', parte: 'Casca',
    uso: 'O chá da casca é usado como calmante, para ansiedade e para dormir melhor.',
    cuidado: 'As sementes são tóxicas. Pode dar sono e baixar a pressão.',
    sabia: 'Na seca, perde as folhas e se cobre de flores vermelho-alaranjadas.',
    poder: { txt: 'O especial recarrega 12% mais rápido.', b: { especial: .12 } }, cha: { nome: "Chá de mulungu", txt: 'Quem estiver a 7 m cai no sono por 3,5 s.', ...{ ef: 'sono', r: 7 } },
    px: { tipo: 'arvore', forma: 'florida', tronco: '#7a6050', folhas: ['#c03a1a', '#e05a24', '#f88a3a'] } },
  { id: 'chamba', nome: 'Chambá', ci: 'Justicia pectoralis', autor: 'Jacq.', familia: 'Acanthaceae', parte: 'Folhas',
    uso: 'O lambedor (xarope caseiro) de chambá é usado para tosse e falta de ar. É um dos fitoterápicos das Farmácias Vivas do Ceará.',
    cuidado: 'Tem cumarina: evite junto de remédios que afinam o sangue.',
    sabia: 'Planta rasteira de folhas compridas, cultivada em hortos de plantas medicinais há gerações.',
    poder: { txt: 'Correr gasta 20% menos fôlego.', b: { correr: .2 } }, cha: { nome: "Xarope de chambá", txt: 'O fôlego volta em dobro por 12 s.', ...{ ef: 'folego2', t: 12 } },
    px: { tipo: 'erva', forma: 'larga', folhas: ['#2f6a2e', '#4a8a3a', '#70aa4a'], flor: '#d8b0e8' } },
  { id: 'cumaru', nome: 'Cumaru (umburana-de-cheiro)', ci: 'Amburana cearensis', autor: '(Allemão) A.C.Sm.', familia: 'Fabaceae', parte: 'Casca do caule e sementes',
    uso: 'O xarope de cumaru é usado para gripe, tosse e asma nas Farmácias Vivas.',
    cuidado: 'Rico em cumarina: evite com anticoagulantes. A espécie também está ameaçada na Caatinga.',
    sabia: 'As sementes cheiram a baunilha e perfumam roupa guardada.',
    poder: { txt: '+8 de fôlego.', b: { folego: 8 } }, cha: { nome: "Cheiro de cumaru", txt: 'O especial recarrega na hora.', ...{ ef: 'especial' } },
    px: { tipo: 'arvore', forma: 'alta', tronco: '#a86a48', folhas: ['#3a6a2a', '#5a8a34', '#88aa44'], fruto: '#8a5a30' } },
  { id: 'alecrim', nome: 'Alecrim-pimenta', ci: 'Lippia origanoides', autor: 'Kunth', sin: 'sin. Lippia sidoides Cham.', familia: 'Verbenaceae', parte: 'Folhas',
    uso: 'Antisséptico por causa do timol: vira gargarejo, sabonete e loção contra micoses e mau cheiro. É planta-símbolo das Farmácias Vivas.',
    cuidado: 'Uso externo. O óleo concentrado pode irritar a pele.',
    sabia: 'Também é chamado de alecrim-do-nordeste e estrepa-cavalo.',
    poder: { txt: 'Fogo e brasa no chão doem 40% menos.', b: { leve: .4 } }, cha: { nome: "Alecrim-pimenta", txt: 'Por 10 s seus golpes queimam: +8 de dano em cada um.', ...{ ef: 'fogo', t: 10 } },
    px: { tipo: 'erva', forma: 'arbusto', folhas: ['#4a6a34', '#6a8a40', '#9ab058'], flor: '#f4f0e0' } },
  { id: 'carnauba', nome: 'Carnaúba', ci: 'Copernicia prunifera', autor: '(Mill.) H.E.Moore', familia: 'Arecaceae', parte: 'Folhas (cera), raiz e fruto',
    uso: 'A raiz aparece em chás caseiros como depurativa. Das folhas sai a cera de carnaúba, usada em muita coisa do dia a dia.',
    cuidado: 'O uso como remédio é pouco estudado. Prefira conhecer pela cera e pela sombra.',
    sabia: 'É chamada de "árvore da vida" e é símbolo do Ceará: dela se aproveita quase tudo.',
    poder: { txt: '+6% de velocidade.', b: { vel: .06 } }, cha: { nome: "Cera de carnaúba", txt: 'Um escudo de cera segura 45 de dano.', ...{ ef: 'escudo', v: 45 } },
    px: { tipo: 'palmeira', tronco: '#7a6a5a', folhas: ['#3a6a4a', '#5a8a5a', '#8ab07a'] } },
  { id: 'jatoba', nome: 'Jatobá', ci: 'Hymenaea courbaril', autor: 'L.', familia: 'Fabaceae', parte: 'Casca, resina e fruto',
    uso: 'O chá e o xarope da casca são usados para tosse e bronquite. A farinha do fruto é alimento.',
    cuidado: 'Retire a casca com cuidado, sem anelar o tronco.',
    sabia: 'A resina do jatobá, guardada por milhões de anos, vira âmbar.',
    poder: { txt: '+8 de vida.', b: { vida: 8 } }, cha: { nome: "Vinho de jatobá", txt: '+30% de velocidade por 10 s.', ...{ ef: 'pressa', t: 10 } },
    px: { tipo: 'arvore', forma: 'larga', tronco: '#5a4030', folhas: ['#2a5a26', '#3e7a2e', '#62983a'], fruto: '#6a4020' } },
  { id: 'paudarco', nome: "Pau-d'arco-roxo (ipê-roxo)", ci: 'Handroanthus impetiginosus', autor: '(Mart. ex DC.) Mattos', familia: 'Bignoniaceae', parte: 'Entrecasca',
    uso: 'Usado como anti-inflamatório e cicatrizante. A casca tem lapachol, muito estudado pela ciência.',
    cuidado: 'Não use na gravidez. Em excesso, faz mal.',
    sabia: 'Floresce roxo no auge da seca, quando a árvore está sem folhas.',
    poder: { txt: 'Longe da luta, a vida volta devagar.', b: { regenVida: .7 } }, cha: { nome: "Chá de pau-d'arco", txt: 'Cura 25 e dá 5 s de casca grossa (metade do dano).', ...{ ef: 'cura', v: 25, casca: 5 } },
    px: { tipo: 'arvore', forma: 'florida', tronco: '#5a4a3a', folhas: ['#8a3aa8', '#b060c8', '#d890e8'] } },
  { id: 'catingueira', nome: 'Catingueira', ci: 'Cenostigma pyramidale', autor: '(Tul.) Gagnon & G.P.Lewis', familia: 'Fabaceae', parte: 'Folhas, flores e casca',
    uso: 'O chá é usado contra diarreia e gripe. Estudos recentes encontraram efeito antidiarreico nas folhas e na casca.',
    cuidado: 'Uso como remédio só com orientação.',
    sabia: 'O nome vem do cheiro forte ("catinga") das folhas. É endêmica da Caatinga, também chamada pau-de-rato.',
    poder: { txt: 'Você recebe 5% menos dano.', b: { defesa: .05 } }, cha: { nome: "Flor de catingueira", txt: 'Uma lufada empurra e derruba quem estiver a 5 m.', ...{ ef: 'lufada', r: 5 } },
    px: { tipo: 'arvore', forma: 'guarda', tronco: '#6a5a4a', folhas: ['#3a6a2a', '#5a8a30', '#8aaa3a'], fruto: '#f0c020' } },
];
export const PLANTA = Object.fromEntries(PLANTAS.map((p, i) => [p.id, Object.assign(p, { n: i + 1 })]));

// ---------------- caderno salvo no navegador ----------------
export const caderno = () => new Set(pref.get('caderno', []));
function guardar(id) { const c = caderno(); c.add(id); pref.set('caderno', [...c]); }

// ---------------- pixel art (32 × 32) ----------------
function semente(n) { let s = n * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
export function desenharPlanta(cv, P, apagada = false) {
  const W = 32, buf = new Array(W * W).fill(null), r = semente(P.n * 31 + 7);
  const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < W) buf[y * W + x] = c; };
  const disco = (cx, cy, rr, cores) => { for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) { const d = x * x + y * y; if (d <= rr * rr + rr * .6) { const luz = (x + y) < -rr * .5 ? 2 : ((x + y) > rr * .6 ? 0 : 1); set(cx + x, cy + y, cores[(luz + (((x + y) & 1) && r() < .2 ? 1 : 0)) % cores.length]); } } };
  const linha = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) set(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); };
  const X = P.px, F = X.folhas || X.cor;
  if (X.tipo === 'arvore') {
    const tr = X.tronco;
    const topo = X.forma === 'alta' ? 9 : 13;
    for (let y = topo; y < 27; y++) { set(15, y, tr); set(16, y, tr); if (y > 23) { set(14, y, tr); set(17, y, tr); } }
    linha(16, 17, 21, 12, tr); linha(15, 18, 10, 13, tr);
    if (X.forma === 'alta') { disco(16, 8, 4, F); disco(12, 11, 3, F); disco(20, 11, 3, F); disco(16, 13, 3, F); }
    else if (X.forma === 'guarda') { for (let x = 5; x <= 26; x++) for (let y = 7; y <= 12; y++) { const k = Math.abs(x - 15.5) / 11 + Math.abs(y - 9.5) / 4; if (k < 1.15) set(x, y, F[y < 9 ? 2 : (y < 11 ? 1 : 0)]); } disco(10, 10, 3, F); disco(21, 10, 3, F); }
    else if (X.forma === 'florida') { disco(16, 9, 5, F); disco(10, 11, 4, F); disco(22, 11, 4, F); for (let i = 0; i < 10; i++) set(8 + r() * 16, 5 + r() * 10, '#fff2e0'); }
    else { disco(16, 9, 6, F); disco(9, 12, 4, F); disco(23, 12, 4, F); }
    if (X.forma === 'caju') for (let i = 0; i < 6; i++) { const x = 8 + r() * 16 | 0, y = 12 + r() * 5 | 0; set(x, y, X.fruto); set(x, y + 1, X.fruto); set(x + 1, y, X.fruto2); set(x, y + 2, '#8a8a80'); }
    else if (X.fruto) for (let i = 0; i < 9; i++) set(7 + r() * 18, 6 + r() * 9, X.fruto);
  } else if (X.tipo === 'cacto') {
    const col = (x, y0, y1) => { for (let y = y0; y <= y1; y++) { set(x, y, F[0]); set(x + 1, y, F[1]); set(x + 2, y, F[2]); set(x + 3, y, F[1]); set(x + 4, y, F[0]); if ((y & 3) === 0) { set(x - 1, y, '#e8e0c0'); set(x + 5, y, '#e8e0c0'); } } };
    col(13, 5, 26); col(6, 10, 18); for (let x = 9; x <= 13; x++) for (let y = 17; y <= 19; y++) set(x, y, F[1]); col(21, 8, 16); for (let x = 18; x <= 21; x++) for (let y = 15; y <= 17; y++) set(x, y, F[1]);
    for (const [x, y] of [[15, 3], [16, 3], [14, 4], [17, 4], [15, 4], [16, 4]]) set(x, y, X.flor);
    for (const [x, y] of [[8, 9], [9, 9], [8, 8], [23, 7], [24, 7], [23, 6]]) set(x, y, X.fruto);
  } else if (X.tipo === 'palmeira') {
    for (let y = 11; y < 27; y++) { set(15, y, X.tronco); set(16, y, (y & 1) ? '#5a4a3a' : X.tronco); }
    for (let k = 0; k < 9; k++) { const a = Math.PI * (1.05 + k * .11), len = 8 + r() * 3; for (let i = 2; i <= len; i++) { const x = 16 + Math.cos(a) * i, y = 10 + Math.sin(a) * i * .7 + i * i * .03; set(x, y, F[i % 3]); set(x + .5, y + 1, F[(i + 1) % 3]); } }
  } else { // ervas
    const base = 26;
    if (X.forma === 'miuda') { for (let s = 0; s < 4; s++) { const x0 = 11 + s * 3; linha(x0, base, x0 + (s - 1.5) * 2, 12 + s, F[0]); for (let y = 12 + s; y < base - 2; y += 2) { set(x0 + (s - 1.5) * 2 * (base - y) / 14 - 1, y, F[2]); set(x0 + (s - 1.5) * 2 * (base - y) / 14 + 1, y, F[1]); set(x0 + (s - 1.5) * 2 * (base - y) / 14, y + 1, X.fruto); } } }
    else if (X.forma === 'larga') { for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .38, len = 10 + r() * 4; for (let i = 0; i < len; i++) { const w = Math.sin(i / len * Math.PI) * 1.6; const x = 16 + Math.cos(a) * i, y = base - 1 + Math.sin(a) * i; set(x, y, F[1]); set(x + w * .7, y, F[2]); set(x - w * .7, y, F[0]); } } for (let i = 0; i < 4; i++) set(10 + r() * 12, 8 + r() * 6, X.flor); }
    else if (X.forma === 'serrilhada') { for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * .42; for (let i = 0; i < 12; i++) { const x = 16 + Math.cos(a) * i, y = base - 1 + Math.sin(a) * i; set(x, y, F[1]); if (i % 2) { set(x + 1, y, F[2]); set(x - 1, y + 1, F[0]); } } } for (let i = 0; i < 10; i++) set(12 + r() * 8, 9 + r() * 6, X.flor); }
    else { // arbusto: galhos lenhosos e folhinhas
      for (let k = 0; k < 5; k++) linha(16, base, 9 + k * 3.5, 11 + (k % 2) * 3, '#6a5a3a');
      disco(12, 14, 4, F); disco(20, 14, 4, F); disco(16, 10, 4, F); disco(16, 17, 3, F);
      for (let i = 0; i < 12; i++) set(9 + r() * 14, 7 + r() * 11, X.flor);
    }
  }
  // contorno escuro (cara de pixel art) e o chão
  const out = buf.slice();
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (!buf[y * W + x]) { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = buf[(y + dy) * W + x + dx]; if (q && y + dy >= 0 && y + dy < W && x + dx >= 0 && x + dx < W) { out[y * W + x] = '#2a1c12'; break; } } }
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; cv.width = W; cv.height = W;
  g.fillStyle = '#efe2bf'; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 40; i++) { g.fillStyle = '#e2d2a6'; g.fillRect(r() * W | 0, r() * W | 0, 1, 1); }
  g.fillStyle = '#c49a5c'; g.fillRect(1, 27, 30, 4); g.fillStyle = '#9a7240'; for (let i = 0; i < 14; i++) g.fillRect(1 + r() * 29 | 0, 28 + r() * 3 | 0, 1, 1);
  for (let i = 0; i < W * W; i++) if (out[i]) { g.fillStyle = apagada ? (buf[i] ? '#9a8c70' : '#6a5e48') : out[i]; g.fillRect(i % W, (i / W) | 0, 1, 1); }
  g.fillStyle = '#5a3a22'; g.fillRect(0, 0, W, 1); g.fillRect(0, W - 1, W, 1); g.fillRect(0, 0, 1, W); g.fillRect(W - 1, 0, 1, W);
  g.fillStyle = '#efe2bf'; for (const [x, y] of [[0, 0], [W - 1, 0], [0, W - 1], [W - 1, W - 1]]) g.fillRect(x, y, 1, 1);
}

// ---------------- ficha (popup) ----------------
let fichaAberta = null;
export function abrirFicha(id, nova = true) {
  const P = PLANTA[id]; if (!P) return;
  const el = $('#planta'); if (!el) return;
  desenharPlanta(el.querySelector('canvas'), P);
  el.querySelector('.px-num').textContent = `Nº ${String(P.n).padStart(2, '0')} / ${PLANTAS.length}`;
  el.querySelector('.px-novo').hidden = !nova;
  el.querySelector('.px-nome').textContent = P.nome;
  el.querySelector('.px-ci').innerHTML = `<i></i> <span></span>`; el.querySelector('.px-ci i').textContent = P.ci; el.querySelector('.px-ci span').textContent = P.autor + (P.sin ? ` · ${P.sin}` : '');
  const campos = [['Família', P.familia], ['Parte usada', P.parte], ['Uso popular', P.uso], ['Cuidado', P.cuidado], ['Você sabia?', P.sabia]];
  const dl = el.querySelector('dl'); dl.replaceChildren();
  for (const [k, v] of campos) { const dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; if (k === 'Cuidado') { dt.className = dd.className = 'cuid'; } dl.append(dt, dd); }
  // o que a planta faz no jogo (poder para sempre + chá no bornal)
  const jg = el.querySelector('.px-jogo');
  if (jg) { jg.querySelector('.pj-poder').textContent = P.poder.txt; jg.querySelector('.pj-cha em').textContent = P.cha.nome + ': '; jg.querySelector('.pj-cha span').textContent = P.cha.txt; }
  el.hidden = false; requestAnimationFrame(() => el.classList.add('on'));
  fichaAberta = { prev: G.game };
  if (G.game === 'play') { G.game = 'planta'; if (document.pointerLockElement) document.exitPointerLock(); }
  el.querySelector('button').focus({ preventScroll: true });
  SFX.tick && SFX.tick();
}
export function fecharFicha() {
  if (!fichaAberta) return;
  const el = $('#planta'); el.classList.remove('on'); el.hidden = true;
  if (G.game === 'planta') { G.game = 'play'; if (G.relock) G.relock(); }
  fichaAberta = null; atualizarContador();
}
export const fichaAbertaAgora = () => !!fichaAberta;

// ---------------- caderno (tela com todas) ----------------
export function abrirCaderno() {
  const sec = $('#caderno'); if (!sec) return;
  const grid = sec.querySelector('.cad-grid'); grid.replaceChildren(); const c = caderno();
  for (const P of PLANTAS) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cad-item' + (c.has(P.id) ? '' : ' falta');
    const cv = document.createElement('canvas'); desenharPlanta(cv, P, !c.has(P.id)); b.append(cv);
    const s = document.createElement('span'); s.textContent = c.has(P.id) ? P.nome : `Nº ${String(P.n).padStart(2, '0')} · ???`; b.append(s);
    if (c.has(P.id)) b.addEventListener('click', () => abrirFicha(P.id, false)); else b.disabled = true;
    grid.append(b);
  }
  sec.querySelector('.cad-conta').textContent = `${c.size} de ${PLANTAS.length} plantas`;
  const ul = sec.querySelector('.cad-poderes'); if (ul) { ul.replaceChildren(); for (const P of PLANTAS) if (c.has(P.id)) { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = P.nome.split(' (')[0] + ': '; li.append(b, document.createTextNode(P.poder.txt)); ul.append(li); } ul.hidden = !ul.children.length; }
  sec.hidden = false;
}
export function fecharCaderno() { const sec = $('#caderno'); if (sec) sec.hidden = true; }
export function atualizarContador() { const c = caderno(); document.querySelectorAll('.cad-n').forEach(e => { e.textContent = `${c.size}/${PLANTAS.length}`; }); }

// ---------------- a planta no mapa ----------------
const mats = {};
// pé de planta com um brilho girando em volta, para ser achado de longe
export function plantaNoMapa(id, x, z, aoColher) {
  const P = PLANTA[id], y = groundY(x, z), g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
  const F = (P.px.folhas || P.px.cor).map(c => mats[c] || (mats[c] = new THREE.MeshStandardMaterial({ color: c, roughness: .8, flatShading: true })));
  if (P.px.tipo === 'cacto') { g.add(mk(new THREE.CylinderGeometry(.16, .2, 1.1, 8), F[1], [0, .55, 0])); g.add(mk(new THREE.CylinderGeometry(.1, .12, .5, 8), F[1], [.25, .75, 0])); }
  else if (P.px.tipo === 'palmeira') { g.add(mk(new THREE.CylinderGeometry(.08, .1, 1.2, 6), MAT.casca, [0, .6, 0])); for (let i = 0; i < 6; i++) g.add(mk(new THREE.ConeGeometry(.12, .7, 3), F[i % 3], [Math.sin(i) * .25, 1.25, Math.cos(i) * .25], [Math.cos(i) * .9, 0, Math.sin(i) * .9])); }
  else for (let i = 0; i < 5; i++) g.add(mk(new THREE.IcosahedronGeometry(R(.18, .3), 0), F[i % 3], [R(-.25, .25), .22 + R(0, .35), R(-.25, .25)]));
  if (P.px.flor || P.px.fruto) { const fm = mats[P.px.flor || P.px.fruto] || (mats[P.px.flor || P.px.fruto] = new THREE.MeshStandardMaterial({ color: P.px.flor || P.px.fruto, roughness: .6 })); for (let i = 0; i < 5; i++) g.add(mk(new THREE.SphereGeometry(.05, 6, 4), fm, [R(-.25, .25), .5 + R(0, .3), R(-.25, .25)])); }
  // brilho: três pontinhos dourados girando e um anel no chão
  const bm = glow(0xfff0a0, 3), pts = [];
  for (let i = 0; i < 3; i++) { const p = mk(new THREE.SphereGeometry(.04, 6, 4), bm, [0, 0, 0], [0, 0, 0], 1, false); g.add(p); pts.push(p); }
  const anel = new THREE.Mesh(new THREE.RingGeometry(.55, .62, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .9, .5).multiplyScalar(1.4), transparent: true, opacity: .7, depthWrite: false }));
  anel.rotation.x = -Math.PI / 2; anel.position.y = .03; g.add(anel);
  const o = { id, x, z, g, colhida: false };
  o.tick = (dt, t) => { if (o.colhida) return; pts.forEach((p, i) => { const a = t * 1.6 + i * 2.09; p.position.set(Math.cos(a) * .45, .7 + Math.sin(t * 2 + i) * .2, Math.sin(a) * .45); }); anel.material.opacity = .45 + .3 * Math.sin(t * 3); };
  o.usavel = {
    x, z, r: 1.8, ok: () => !o.colhida,
    label: () => caderno().has(id) ? `Colher ${P.nome}` : 'Examinar a planta', short: () => 'Colher',
    act() {
      o.colhida = true; g.visible = false; sparks(V(x, y + .6, z), 20, 1.4, 1, 1);
      const nova = !caderno().has(id); guardar(id); abrirFicha(id, nova);
      if (aoColher) aoColher(id);
    },
  };
  return o;
}
