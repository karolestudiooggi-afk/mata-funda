// Lista das fases (só textos; o código de cada fase carrega sob demanda).
export const ATOS = [
  { n: 1, nome: 'Ato I', titulo: 'A Mata Ferida' },
];
const ato1 = id => () => import('./ato1.js').then(m => ({ default: m.fase(id) }));
export const FASES = [
  { id: 1, ato: 1, titulo: 'Fase 1', nome: 'A Roça Abandonada', carregar: ato1(1), resumo: 'Cinco cabritos fugidos, espantalhos que andam e o Corpo-Seco.' },
  { id: 2, ato: 1, titulo: 'Fase 2', nome: 'A Vila de Taipa', carregar: ato1(2), resumo: 'O trio de forró sumiu, e a Pisadeira anda nos telhados.' },
  { id: 3, ato: 1, titulo: 'Fase 3', nome: 'O Canavial da Lua Cheia', carregar: ato1(3), resumo: 'Segure o engenho no meio do canavial. Depois, o Lobisomem.' },
  { id: 4, ato: 1, titulo: 'Fase 4', nome: 'O Igarapé', carregar: ato1(4), resumo: 'Ervas para o lambedor da rezadeira e o assobio da Matinta.' },
  { id: 5, ato: 1, titulo: 'Fase 5', nome: 'O Coração da Mata', carregar: ato1(5), resumo: 'Um menino perdido entre as sumaúmas e o Mapinguari.' },
];
export const faseDaURL = () => { const m = /fase-(\d+)/.exec(location.hash) || /[?&]fase=(\d+)/.exec(location.search); const n = m ? +m[1] : 1; return FASES.find(f => f.id === n) || FASES[0]; };
