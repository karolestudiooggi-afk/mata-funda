// Ato I — A Mata Ferida (fases 1 a 5)
import { criarFase } from './fabrica.js';

const TX = (o) => Object.assign({ aceso: 'Fogueira acesa', ultimo: 'A última fogueira arde', item: ['a fogueira', 'junto à fogueira'] }, o);

export const RECEITAS = {
  1: {
    id: 1, nome: 'A Roça Abandonada',
    desc: 'A primeira coisa que a Ferrugem comeu foi a roça do seu Tonho. O milho secou em pé, a casa ficou vazia e os espantalhos começaram a andar sozinhos. No fim do caminho, debaixo do pé de juazeiro, alguma coisa seca demais para estar viva espera o sol se pôr.',
    dica: 'O Corpo-Seco é lento: desvie da varrida e bata nas costas dele. Quando a terra tremer perto de você, um espantalho vai sair do chão.',
    fim: ['A roça respira de novo', 'Fase 1 concluída'], vitoria: ['O Corpo-Seco descansa', 'A ferrugem cai e vira vagalume'],
    visual: {
      fogColor: 0x6a4a3a, exposure: 1.22, hemi: 1.2, fill: 1.0, moon: 3.6, lightDir: [-.6, .45, -.55],
      paleta: { lo: [.62, .34, .14], hi: [.1, .12, .24], glow: [1, .55, .2], cloudD: [.22, .14, .12], cloudL: [.95, .58, .3], moon: [1, .86, .6], moonR: .12 },
      luzes: { moon: 0xffc080, hemi: [0xb09a84, 0x3a2a1a], fill: 0xa8a0c8 },
    },
    nevoa: [.02, .009, .035],
    cenario: {
      mapa: { tipo: 'campo', larg: 12, comp: 48, arena: 11.5 },
      bioma: { chao: 'roca', relevo: .9, borda: 'cerca', bordaArena: 'mata', barreira: 'madeira', caminho: 'terraBatida', chaoArena: 'terraBatida', montanhas: [0x5a3a3a, 0x7a4a3a, 0x6a4038], nevoaCards: 0xb08060, luzArena: 0xffc890, brasas: false, vagalumes: true, corvos: true,
        props: [['milharal', 7], ['casa', 2], ['arvoreViva', 7], ['cupinzeiro', 3], ['arbusto', 10], ['pedra', 4]], chao_: [['capim', 320], ['flor', 50]], capimCor: 0x8a9a48 },
      braseiros: 3, nInimigos: 9,
    },
    inimigos: ['espantalho', 'espantalho', '!espantalho', 'capanga', 'espantalho', 'queimador', '!espantalho', 'capanga', 'feitor'],
    npcs: [
      { id: 'zefa', lines: ['Os espantalhos daqui eram bonzinhos, meu filho. A Ferrugem é que entrou neles.', 'Quando a terra tremer perto de você, recua: tem coisa subindo.'] },
      { id: 'bento', lines: ['Três fogueiras. Acesas, a porteira do juazeiro abre.', 'O Corpo-Seco é lento. Bate nas costas dele e sai de perto antes do braço voltar.'] },
    ],
    abertura: 'Olha o milho, {voc}: secou em pé. A Ferrugem passou por aqui primeiro.',
    textos: TX({ objetivo: 'Acenda as fogueiras da roça', eco: 'Um espantalho vira a cabeça', abre: ['A porteira do juazeiro abre', 'O Corpo-Seco se levanta'], entrar: 'Vá até o pé de juazeiro', paz: 'A roça está em paz' }),
    chefe: { id: 'corposeco', nome: 'O Corpo-Seco', curto: 'o Corpo-Seco', verbo: 'Liberte', modelo: { tipo: 'corpoSeco', arma: 'garras', escala: 1.6 },
      vida: 560, ritmo: 1.15, golpes: ['varrida', 'golpe', 'combo', 'varrida'], passo: 1.3, corrida: 2.2, postura: 110, invoca: ['espantalho', 'espantalho'], fase2Txt: ['A terra racha', 'O Corpo-Seco chama os espantalhos'] },
  },
  2: {
    id: 2, nome: 'A Vila de Taipa',
    desc: 'A vila de São Bento do Rio ainda está enfeitada para a festa que não aconteceu. As bandeirinhas balançam sobre ruas vazias, e ninguém dorme direito: toda noite, alguma coisa sobe nos telhados e senta no peito de quem dorme de barriga cheia.',
    dica: 'A Pisadeira salta dos telhados e cai em cima de você: o círculo no chão mostra onde. Quando ela sumir, olhe para trás.',
    fim: ['A vila dorme em paz', 'Fase 2 concluída'], vitoria: ['A Pisadeira descansa', 'Os sinos da capela tocam sozinhos'],
    visual: {
      fogColor: 0x1c1a2a, exposure: 1.32, hemi: 1.2, fill: 1.0, moon: 3.0, lightDir: [.4, .8, -.4],
      paleta: { lo: [.12, .1, .2], hi: [.01, .014, .04], glow: [.55, .34, .22], cloudD: [.04, .04, .06], cloudL: [.35, .3, .4], moon: [.95, .96, 1], moonR: .09 },
      luzes: { moon: 0xb8c8ff, hemi: [0x5a5a7a, 0x1a1410], fill: 0x8a80b0 },
    },
    nevoa: [.026, .012, .045],
    cenario: {
      mapa: { tipo: 'campo', larg: 12, comp: 48, arena: 11.5 },
      bioma: { chao: 'terraBatida', relevo: .3, borda: 'taipa', bordaArena: 'taipa', barreira: 'madeira', caminho: 'barro', chaoArena: 'barro', montanhas: [0x14121e, 0x22202e, 0x1a1826], nevoaCards: 0x3a3450, luzArena: 0xffb070, brasas: true, vagalumes: [1, .85, .4], bandeirinhas: 6,
        props: [['casa', 8], ['palmeira', 3], ['arvoreViva', 3], ['fogueira', 4], ['sino', 1], ['pedra', 2]], chao_: [['capim', 120]], capimCor: 0x8a9a50 },
      braseiros: 3, nInimigos: 10,
    },
    inimigos: ['capanga', 'vulto', 'queimador', 'vulto', 'capanga', '!espantalho', 'vulto', 'queimador', 'capanga', 'feitor'],
    npcs: [
      { id: 'tico', lines: ['Tá tudo enfeitado e ninguém na rua. Festa sem forró é coisa de assombração.', 'Os Vultos são rápidos mas caem fácil. Não deixa eles te cercarem!'] },
      { id: 'jaci', lines: ['A Pisadeira pula dos telhados. Quando o círculo aparecer no chão, sai de dentro.', 'Três fogueiras de São João. Acesas, a porteira da praça abre.'] },
    ],
    abertura: 'A festa ia ser hoje, {voc}. As bandeirinhas ainda estão esperando.',
    textos: TX({ item: ['a fogueira de São João', 'junto à fogueira'], objetivo: 'Acenda as fogueiras de São João', eco: 'Um sanfoneiro invisível toca três notas', abre: ['A porteira da praça abre', 'A Pisadeira desce do telhado'], entrar: 'Vá até a praça da capela', paz: 'A vila está em paz' }),
    chefe: { id: 'pisadeira', nome: 'A Pisadeira', curto: 'a Pisadeira', verbo: 'Liberte', modelo: { tipo: 'pisadeira', arma: 'garras', escala: 1.5 },
      vida: 600, ritmo: .9, golpes: ['combo', 'salto', 'sumico', 'varrida', 'salto'], passo: 1.8, corrida: 3.4, postura: 95, giro: 6, penas: true, invoca: ['vulto', 'vulto', 'vulto'], fase2Txt: ['Os telhados rangem', 'A Pisadeira chama os vultos'] },
  },
  3: {
    id: 3, nome: 'O Canavial da Lua Cheia',
    desc: 'Atrás da vila, o canavial do engenho velho cresceu mais alto que um homem a cavalo. Ninguém corta cana desde que a lua cheia começou a durar a semana inteira. Os uivos vêm do meio da cana, e quem entra não sai pelo mesmo lado.',
    dica: 'O Lobisomem avança rápido em linha reta: role para o lado no último instante. Quando ele sumir no canavial, vire, porque ele volta pelas costas.',
    fim: ['A lua minguou', 'Fase 3 concluída'], vitoria: ['O Lobisomem descansa', 'Debaixo da pelagem havia só um homem cansado'],
    visual: {
      fogColor: 0x1a1c28, exposure: 1.32, hemi: 1.15, fill: 1.0, moon: 3.6, lightDir: [-.3, .75, -.6],
      paleta: { lo: [.16, .14, .22], hi: [.01, .014, .036], glow: [.6, .5, .4], cloudD: [.04, .045, .07], cloudL: [.4, .4, .5], moon: [1, .98, .9], moonR: .2 },
      luzes: { moon: 0xd8e0ff, hemi: [0x5a6080, 0x1a140e], fill: 0x8a90b8 },
    },
    nevoa: [.024, .01, .042],
    cenario: {
      mapa: { tipo: 'trilha', pontos: [[0, 18], [-3, 11], [3, 4], [-2.5, -3], [3, -10], [-1.5, -17], [0, -24]], largura: 4.2, arena: 12 },
      bioma: { lado: 'plano', chao: 'terraVermelha', caminho: 'terraBatida', chaoArena: 'terraBatida', bordaArena: 'cana', barreira: 'madeira', montanhas: [0x12141e, 0x1e2230, 0x161a26], nevoaCards: 0x3a3c54, luzArena: 0xffd0a0, brasas: false, vagalumes: true, corvos: true,
        props: [['canavial', 16], ['roda', 1], ['casa', 1], ['arvoreViva', 4], ['cupinzeiro', 2]], chao_: [['capim', 160]], capimCor: 0x7a8a48 },
      braseiros: 3, nInimigos: 10,
    },
    inimigos: ['vaqueiro', 'espantalho', 'vulto', 'vaqueiro', 'queimador', 'vulto', '!espantalho', 'vaqueiro', 'capanga', 'feitor'],
    npcs: [
      { id: 'bento', lines: ['Vaqueiro Assombrado alcança longe com o ferrão. Entra logo depois da estocada.', 'Já vi muito bicho no sertão. Bicho que some na cana, só esse.'] },
      { id: 'zefa', lines: ['O Lobisomem corre em linha reta, que nem boi bravo. Rola pro lado, nunca pra trás.', 'Quando ele sumir, vira! Ele volta pelas costas.'] },
    ],
    abertura: 'A lua não sai do céu faz uma semana, {voc}. Isso não é coisa da lua.',
    textos: TX({ objetivo: 'Acenda as fogueiras do canavial', eco: 'Um uivo responde de longe', abre: ['A porteira do engenho abre', 'O Lobisomem sente o cheiro da fumaça'], entrar: 'Vá até o terreiro do engenho', paz: 'O canavial está em paz' }),
    chefe: { id: 'lobisomem', nome: 'O Lobisomem', curto: 'o Lobisomem', verbo: 'Liberte', modelo: { tipo: 'lobisomem', arma: 'garras', escala: 1.75 },
      vida: 680, ritmo: .85, golpes: ['combo', 'investida', 'sumico', 'varrida', 'investida'], passo: 2, corrida: 4, postura: 110, giro: 6, rastro: 'feathers', invoca: ['vulto', 'vulto'], fase2Txt: ['A lua cresce', 'O Lobisomem uiva para os vultos'] },
  },
  4: {
    id: 4, nome: 'O Igarapé',
    desc: 'O caminho segue pela água: um igarapé escuro, de vitórias-régias e casas de palafita onde ninguém acende mais a lamparina. À noite se ouve um assobio fino que não vem de pássaro nenhum. Quem responde o assobio da Matinta Perera tem que pagar no dia seguinte.',
    dica: 'A Matinta some e reaparece longe: corra até ela. Os orbes do assobio perseguem você; quando as penas de fogo caírem, saia dos círculos.',
    fim: ['O assobio parou', 'Fase 4 concluída'], vitoria: ['A Matinta Perera descansa', 'O assobio vira canto de pássaro'],
    visual: {
      fogColor: 0x1a2a22, exposure: 1.32, hemi: 1.2, fill: 1.0, moon: 3.0, lightDir: [.35, .8, -.35],
      paleta: { lo: [.18, .28, .2], hi: [.012, .03, .03], glow: [.45, .6, .32], cloudD: [.04, .06, .05], cloudL: [.3, .42, .32], moon: [.92, 1, .9], moonR: .08 },
      luzes: { moon: 0xc8f0d0, hemi: [0x4a6a54, 0x10180e], fill: 0x7a9a8a },
    },
    nevoa: [.03, .014, .05],
    cenario: {
      mapa: { tipo: 'trilha', pontos: [[0, 18], [3.5, 11], [-2.5, 4], [3, -3], [-3, -10], [2, -17], [0, -24]], largura: 4.2, arena: 12 },
      bioma: { lado: 'agua', agua: -.22, corAgua: 0x14221c, chao: 'lama', caminho: 'tabuas', chaoArena: 'barro', bordaArena: 'mata', barreira: 'cipo', corBarreira: 0x5a9a3a, montanhas: [0x0c140e, 0x162018, 0x101a12], nevoaCards: 0x3a5040, luzArena: 0xd0ffb0, brasas: false, vagalumes: true,
        props: [['palafita', 4], ['vitoria', 50], ['arvoreViva', 16], ['palmeira', 7], ['arbusto', 10]], chao_: [['capim', 120]], capimCor: 0x5a8a40 },
      braseiros: 3, nInimigos: 9,
    },
    inimigos: ['vulto', 'queimador', '!espantalho', 'capanga', 'vulto', 'vaqueiro', 'vulto', 'queimador', 'feitor'],
    npcs: [
      { id: 'jaci', lines: ['Aqui é minha casa, {voc}. Nunca vi o igarapé tão calado.', 'Os Queimadores atiram fogo de longe. Corre até eles, que de perto eles não aguentam.'] },
      { id: 'tico', lines: ['A Matinta some e aparece longe. Corre atrás dela, não deixa ela assobiar em paz!', 'Se ouvir o assobio, não responde. Sério.'] },
    ],
    abertura: 'Pisa nas tábuas, {voc}. A água aqui não tem fundo.',
    textos: TX({ item: ['a lamparina', 'junto à lamparina'], aceso: 'Lamparina acesa', ultimo: 'A última lamparina arde', objetivo: 'Acenda as lamparinas das palafitas', eco: 'Um assobio fino responde', abre: ['Os cipós se recolhem', 'A Matinta Perera para de assobiar'], entrar: 'Vá até a clareira da Matinta', paz: 'O igarapé está em paz' }),
    chefe: { id: 'matinta', nome: 'A Matinta Perera', curto: 'a Matinta Perera', verbo: 'Liberte', modelo: { tipo: 'matinta', arma: 'cajadoPenas', escala: 1.45 },
      vida: 620, golpes: ['orbes', 'teleporte', 'chuva', 'varrida', 'orbes'], paleta: 'violeta', corOrbe: 0xc070ff, nOrbes: 3, penas: true, invoca: ['vulto', 'vulto'], fase2Txt: ['O assobio fica mais alto', 'A Matinta chama os vultos'] },
  },
  5: {
    id: 5, nome: 'O Coração da Mata',
    desc: 'No meio da Mata Funda há árvores tão velhas que já viram o rio nascer. É ali que mora o Mapinguari, o guardião mais antigo, de um olho só e uma boca na barriga. A Ferrugem chegou até ele. Se o coração da mata cair, nada mais segura o Engenho de Ferro.',
    dica: 'O Mapinguari é enorme e lento. Fique perto das pernas dele, longe dos braços, e saia dos círculos quando ele saltar ou bater no chão. Role através do anel de choque.',
    fim: ['O coração da mata bate de novo', 'Fase 5 concluída · Fim do Ato I'], vitoria: ['O Mapinguari descansa', 'A mata inteira suspira de alívio'],
    visual: {
      fogColor: 0x1e2a18, exposure: 1.3, hemi: 1.25, fill: 1.0, moon: 3.4, lightDir: [.2, .9, .3],
      paleta: { lo: [.24, .38, .18], hi: [.02, .05, .03], glow: [.6, .8, .32], cloudD: [.05, .08, .04], cloudL: [.4, .55, .3], moon: [.95, 1, .85], moonR: .07 },
      luzes: { moon: 0xe0ffc0, hemi: [0x5a7a4a, 0x141a0e], fill: 0x8aa080 },
    },
    nevoa: [.026, .012, .045],
    cenario: {
      mapa: { tipo: 'trilha', pontos: [[0, 18], [2.6, 10], [-1.8, 3], [2.2, -4], [-1.8, -11], [1.6, -18], [0, -25]], largura: 4.4, arena: 14, subida: 3 },
      bioma: { lado: 'plano', chao: 'folhas', caminho: 'terraBatida', chaoArena: 'folhas', bordaArena: 'mata', barreira: 'cipo', corBarreira: 0x7aca4a, montanhas: [0x101a0c, 0x1a2614, 0x141e10], nevoaCards: 0x3a5a30, luzArena: 0xd8ffb0, brasas: false, vagalumes: [.7, 1, .4],
        props: [['arvoreGigante', 5], ['arvoreViva', 40], ['arbusto', 26], ['palmeira', 5], ['pedra', 6], ['cupinzeiro', 2]], chao_: [['capim', 260], ['flor', 160]], capimCor: 0x5a8a3a },
      braseiros: 3, nInimigos: 10,
    },
    inimigos: ['vulto', 'espantalho', 'vaqueiro', 'queimador', 'vulto', 'capanga', '!espantalho', 'vaqueiro', 'vulto', 'feitor'],
    npcs: [
      { id: 'zefa', lines: ['Tira o chapéu, meu filho. Aqui é a casa mais velha do mundo.', 'O Mapinguari não é mau. Tá doente. A gente vai curar ele na marra.'] },
      { id: 'bento', lines: ['É grande que nem casa. Fica perto das pernas, longe dos braços.', 'Quando ele bater no chão, vem um anel. Rola através dele.'] },
    ],
    abertura: 'Escuta, {voc}. O coração da mata está batendo devagar demais.',
    textos: TX({ objetivo: 'Acenda as fogueiras do caminho velho', eco: 'Uma árvore antiga range', abre: ['Os cipós se recolhem', 'O Mapinguari abre o olho'], entrar: 'Vá até o coração da mata', paz: 'A mata está em paz' }),
    chefe: { id: 'mapinguari', nome: 'O Mapinguari', curto: 'o Mapinguari', verbo: 'Liberte', modelo: { tipo: 'mapinguari', arma: 'garras', escala: 2.5 },
      vida: 1000, ritmo: 1.2, dano: 1.1, golpes: ['golpe', 'anel', 'varrida', 'salto', 'chuva', 'golpe'], paleta: 'fogo', postura: 200, passo: 1.4, corrida: 2.4, giro: 3.4, invoca: ['vulto', 'espantalho', 'vulto'], fase2Txt: ['A mata treme', 'O Mapinguari ruge para a mata'] },
  },
};

export const fase = id => criarFase(RECEITAS[id]);
