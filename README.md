# Mata Funda — Os Guardiões da Mata · site + jogo no navegador

Segundo jogo do estúdio Gralha Cinza: ação em terceira pessoa no **folclore brasileiro reinventado**. Site com abertura em 3D (Three.js/WebGL), lista de desejos salva em Postgres e o **Ato I jogável no navegador**: cinco fases, quatro Guardiões e cinco Encantados para libertar (`/jogar`, `/jogar#fase-2` … `/jogar#fase-5`).

O universo, os personagens e a história estão em [`docs/universo.md`](docs/universo.md). As lendas populares (domínio público) servem de inspiração; nomes, visual e história são criação própria.

Este projeto nasceu do motor do Ostraven (mesmo estúdio): renderização, esqueleto articulado, combate, IA dos inimigos e a fábrica de fases são os mesmos; cenários, roupas, personagens, inimigos, chefes, sons e textos são novos.

## O Ato I — A Mata Ferida

Cada fase é um **mapa aberto** (uns 120 m de ponta a ponta) com estradas de terra, um mapa no canto da tela, um feixe de luz que aponta o objetivo e uma **missão diferente** antes do Encantado:

| Fase | Mapa | Missão | Encantado (chefe), solto no mapa |
|---|---|---|---|
| 1 · A Roça Abandonada | casa do seu Tonho, curral, açude, casa de farinha, lajedo, cruzeiro | achar os **cinco cabritos** fugidos, chamar cada um e levar todos ao curral | **O Corpo-Seco** marcha para o curral; perto dele os cabritos berram e ele se encolhe. Seu Tonho dá o **berrante** |
| 2 · A Vila de Taipa | rua com casas, praça com coreto, capela, lagoa, feira | achar a **sanfona, a zabumba e o triângulo** (cada um com emboscada) e levar ao coreto: o forró volta a tocar | **A Pisadeira** pula de telhado em telhado atrás de você; perto do coreto o forró deixa ela tonta |
| 3 · O Canavial da Lua Cheia | engenho com moenda e roda d'água no meio de quatro canaviais | **defender o engenho** de três ondas de assombrados | **O Lobisomem** caça você no canavial; na luz da fornalha do engenho ele não some e apanha mais |
| 4 · O Igarapé | lagoa grande, palafitas, sumaúma, casa da rezadeira | **colher chambá, cumaru e alecrim-pimenta** para o lambedor de Dona Socorro | **A Matinta Perera** assobia de um canto do mapa e muda de lugar quando apanha; o **lambedor** protege do assobio |
| 5 · O Coração da Mata | mata fechada com sumaúmas, lagoa e lajedo | **achar Zezinho**, o menino perdido, e levá-lo de volta para a mãe sem deixá-lo para trás | **O Mapinguari** atravessa a mata rumo à casa de Dona Cotinha; o **vagalume** do Zezinho ofusca o olho dele |

Não há arena fechada: o Encantado acorda no covil e anda pelo mapa do seu jeito, e o que você fez na missão vira arma contra ele. Cada etapa vencida vira ponto de retorno (e devolve as garrafadas). Ao vencer, o Encantado não morre: a ferrugem cai e ele vira vagalumes.

### Caderno de plantas

Pelo caminho há **16 plantas nativas ou de quintal do Nordeste** marcadas por um brilho dourado no chão (juazeiro, mandacaru, aroeira, mastruz, erva-cidreira, cajueiro, quebra-pedra, umbuzeiro, mulungu, chambá, cumaru, alecrim-pimenta, carnaúba, jatobá, pau-d'arco-roxo e catingueira). Ao examinar uma, abre uma **ficha em pixel art** no estilo de herbário/farmacopeia: nome popular, nome científico, família, parte usada, uso popular, cuidado e uma curiosidade. As fichas ficam guardadas no **Caderno de plantas** (botão na escolha e na pausa, ou tecla **M**). As fichas trazem o uso tradicional e deixam claro que nenhuma planta deve ser usada sem orientação profissional.

Cada planta também vale no jogo:

- **Poder para sempre**: depois que entra no caderno, dá um bônus pequeno em todas as fases (ex.: mandacaru devolve dano de perto, aroeira faz a garrafada curar mais, umbuzeiro dá uma garrafada a mais, mulungu recarrega o especial mais rápido).
- **Chá no bornal**: cada planta colhida vira um chá no **bornal** (canto de baixo da tela). **T** toma o chá escolhido, **V** troca (no controle, **▲** toma e **◀ ▶** trocam; no celular, toque no ícone). Cada chá tem um efeito forte: cura, escudo de cera, força do caju, sono de mulungu, lufada de catingueira, especial recarregado etc.
- **Presentes**: o berrante do Seu Tonho, o lambedor de Dona Socorro e o vagalume do Zezinho também vão para o bornal e servem contra o Encantado da fase.

### Os Guardiões

Cada um tem uma **habilidade especial** (tecla **C**, **Y** no controle) que muda o jeito de lutar:

| Guardião | Arma | Especial | Jeito próprio |
|---|---|---|---|
| **Jaci Tauá**, a Filha do Rio | remo-lança de pau-d'arco | **Pororoca**: uma onda corre para a frente, empurra e derruba todo mundo | **Correnteza**: defender no instante do golpe apara, devolve e desequilibra quem atacou |
| **Bento Aroeira**, o Vaqueiro | facão de lavoura | **Laçada**: o laço traz assombrados arrastados até o facão; Encantado fica atordoado | muita vida, golpes que quebram escudo, Pancada do Sertão que não se interrompe; cada assombrado vencido devolve um pouco de vida |
| **Tico Redemoinho**, o Moleque do Vento | bastão de pau-ferro | **Redemoinho de Agosto**: vira redemoinho por 3 s, corre mais, nada o acerta e quem encosta apanha | três golpes seguidos, **Rabo de Arraia** em volta, **cambalhota dupla** (esquivar de novo no meio do rolamento) |
| **Dona Zefa**, a Benzedeira | ramo de arruda e terço | **Defumação**: a fumaça de arruda cura Dona Zefa e deixa lentos os assombrados que entram nela | ataca de longe com bênçãos que perseguem e a Reza Forte; some e reaparece à frente |

### Controles
Teclado e mouse: **WASD** andar · **Shift** correr · **clique** atacar · **F** golpe forte · **botão direito** defender · **Espaço** esquivar · **R** garrafada (cura) · **C** especial · **T** tomar chá / usar presente · **V** trocar item · **E** falar / pegar / colher · **Q** mirar · **M** caderno de plantas · **Esc** pausa · **H** mostra/esconde as teclas.

Controle (Xbox ou compatível): **RB** atacar · **RT** golpe forte · **LB/LT** defender · **B** esquivar · **X** curar · **Y** especial · **▲** tomar chá · **◀ ▶** trocar item · **A** usar · **R3** mirar · **L3** correr · **Menu** pausa. Na escolha: **LB/RB** trocam o Guardião, **▲/▼** escolhem a fase, **A** começa, **Y** liga o modo assistido, **LT/RT** brilho.

Celular: arraste à esquerda para andar e à direita para girar a câmera; botões na tela (inclui **Especial**).

## Estrutura

Projeto **Vite** multipágina (`/` e `/jogar`).

```
index.html                 ← site
jogar/index.html           ← jogo (a fase vem do #fase-N)
docs/universo.md           ← a bíblia do universo
src/
  motor/                   ← 3D compartilhado pelo site e pelo jogo
    util.js                  texturas procedurais, geometria e materiais (inclui chita, palha, barro, telha, gibão, peles)
    mundo.js                 céu, lua/sol, fogueiras, névoa, partículas, colisões
    cenarios/aberto.js       mapa aberto: relevo, estradas, curral, vila, capela, coreto, engenho, açude,
                             palafitas, canaviais, lajedo, cruzeiro, arena e o desenho do minimapa
    cenarios/gerador.js      mapas lineares (campo, trilha ou salão), usados pelo motor antigo
    cenarios/brasil.js       mata, palmeiras, mandacaru, milharal, canavial, casas de taipa, palafitas,
                             cercas, bandeirinhas, vitórias-régias, árvores gigantes e vagalumes
    render.js                renderizador e pós-processamento
  site/main.js · site/ui.js  a roda dos Guardiões, câmera da rolagem, som da noite, lista de desejos
  jogo/
    vestes.js                corpo humano, roupas, cabelos e chapéus + Guardiões, Assombrados e Encantados
    herois.js                fichas e golpes dos 4 Guardiões · especiais.js as habilidades especiais
    inimigos.js · chefes.js  Assombrados e Encantados (chefes por receita de modelo + golpes)
    fases/ato1.js            as 5 receitas do Ato I (mapa, moradores, plantas e missão)
    fases/aberta.js          motor de missões: falar, resgatar, buscar, entregar, ondas, colher, encontrar, escoltar, chefe
    plantas.js               as 16 plantas, a pixel art 32×32, a ficha e o caderno
    remedios.js              o bornal: chás, presentes das missões, poderes do caderno e os efeitos
    fases/lutas.js           o jeito de cada Encantado andar solto pelo mapa e o que o enfraquece
    objetos.js               cabritos, menino, moradores, instrumentos do trio, zonas e o feixe do objetivo
    rig.js                   esqueleto articulado, armas (remo, facão, bastão, ramo, foice, ferrão, tocha…) e poses
    jogadora.js · perigos.js · efeitos.js · fisica.js · entrada.js · audio.js · hud.js · fluxo.js · main.js
  estilos/                   base.css · site.css · jogo.css
api/ · db/init.sql         ← lista de desejos e tempos de cada fase
deploy/                    ← Dockerfile do site e Nginx
docker-compose.yml         ← site + API + Postgres próprio (porta 8081)
```

Para criar uma fase nova, copie uma receita de `src/jogo/fases/ato1.js` (mapa, bioma e adereços, cores do céu, inimigos, falas e o Encantado), mude o que quiser e acrescente a fase em `src/jogo/fases/lista.js`.

## Desenvolvimento

```bash
npm install
npm run dev        # http://localhost:5173  (o jogo fica em /jogar/)
npm run build      # gera dist/
```

## Subir na VPS com Docker

O Mata Funda roda **ao lado do Ostraven** sem conflito: projeto, containers e banco próprios, na porta **8081**.

```bash
# 1) Código
cd /var/www && git clone https://github.com/karolestudiooggi-afk/mata-funda.git
cd /var/www/mata-funda

# 2) Senhas (gera um .env com valores aleatórios)
printf "POSTGRES_PASSWORD=%s\nADMIN_TOKEN=%s\nWEB_PORT=8081\n" "$(openssl rand -hex 24)" "$(openssl rand -hex 16)" > .env

# 3) Subir
docker compose up -d --build
docker compose ps
curl -s localhost:8081/api/health     # deve responder {"ok":true}
```

Site: `http://IP_DA_VPS:8081` · Jogo: `http://IP_DA_VPS:8081/jogar`. Se a VPS tiver firewall, libere a porta: `sudo ufw allow 8081/tcp`.

### Atualizar depois
```bash
cd /var/www/mata-funda && git pull && docker compose up -d --build
```

### Lista de desejos
- CSV: `http://IP_DA_VPS:8081/api/admin/lista.csv?token=SEU_ADMIN_TOKEN` (o token está no `.env`).
- No banco: `docker compose exec db psql -U matafunda -c "select * from lista_desejos order by criado_em desc"`
- Backup: `docker compose exec db pg_dump -U matafunda matafunda > backup_$(date +%F).sql`

### Com domínio e HTTPS
Aponte o domínio para a VPS e coloque um proxy na frente da porta 8081 (Nginx com Certbot, Caddy etc.). Depois troque `VITE_SITE_URL` em `.env.production` pelo domínio e rode `docker compose up -d --build`.

## Créditos
Código, modelos, texturas e sons gerados por código, sem arquivos de terceiros. Fontes: Rye, Alegreya e Alegreya Sans (Google Fonts, SIL Open Font License). Motor 3D: Three.js (MIT).
