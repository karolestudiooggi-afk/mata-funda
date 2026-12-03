// Lista das fases (só textos; o código de cada fase carrega sob demanda).
export const ATOS = [
  { n: 1, nome: 'Ato I', titulo: 'A Mata Ferida' },
];
const ato1 = id => () => import('./ato1.js').then(m => ({ default: m.fase(id) }));
export const FASES = [
  { id: 1, ato: 1, titulo: 'Fase 1', nome: 'A Roça Abandonada', carregar: ato1(1), resumo: 'Milho seco, espantalhos que andam e o Corpo-Seco.' },
  { id: 2, ato: 1, titulo: 'Fase 2', nome: 'A Vila de Taipa', carregar: ato1(2), resumo: 'Bandeirinhas, ruas vazias e a Pisadeira nos telhados.' },
  { id: 3, ato: 1, titulo: 'Fase 3', nome: 'O Canavial da Lua Cheia', carregar: ato1(3), resumo: 'Cana mais alta que um cavaleiro e o Lobisomem.' },
  { id: 4, ato: 1, titulo: 'Fase 4', nome: 'O Igarapé', carregar: ato1(4), resumo: 'Palafitas, vitórias-régias e o assobio da Matinta Perera.' },
  { id: 5, ato: 1, titulo: 'Fase 5', nome: 'O Coração da Mata', carregar: ato1(5), resumo: 'Árvores gigantes e o Mapinguari, o guardião mais antigo.' },
];
export const faseDaURL = () => { const m = /fase-(\d+)/.exec(location.hash) || /[?&]fase=(\d+)/.exec(location.search); const n = m ? +m[1] : 1; return FASES.find(f => f.id === n) || FASES[0]; };
