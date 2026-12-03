# Mata Funda — Os Guardiões da Mata · site + jogo no navegador

Segundo jogo do estúdio Gralha Cinza: ação em terceira pessoa no **folclore brasileiro reinventado**. Site com abertura em 3D (Three.js/WebGL), lista de desejos salva em Postgres e o **Ato I jogável no navegador**: cinco fases, quatro Guardiões e cinco Encantados para libertar (`/jogar`, `/jogar#fase-2` … `/jogar#fase-5`).

O universo, os personagens e a história estão em [`docs/universo.md`](docs/universo.md). As lendas populares (domínio público) servem de inspiração; nomes, visual e história são criação própria.

Este projeto nasceu do motor do Ostraven (mesmo estúdio): renderização, esqueleto articulado, combate, IA dos inimigos e a fábrica de fases são os mesmos; cenários, roupas, personagens, inimigos, chefes, sons e textos são novos.

## O Ato I — A Mata Ferida

| Fase | Lugar | Inimigos | Encantado (chefe) |
|---|---|---|---|
| 1 · A Roça Abandonada | milharal seco, casas de taipa, pôr do sol; acender 3 fogueiras para abrir a porteira | Espantalhos Assombrados (alguns saem da terra), Capangas de Ferro, Queimador, Feitor de Ferro | **O Corpo-Seco** — varrida dos braços secos, pancada no chão; na metade da vida chama espantalhos |
| 2 · A Vila de Taipa | ruas de barro com bandeirinhas de festa, à noite | Vultos, Capangas, Queimadores, Feitor | **A Pisadeira** — salta dos telhados e cai onde você está (círculo no chão avisa), some e volta pelas costas |
| 3 · O Canavial da Lua Cheia | trilha entre a cana alta, roda d'água do engenho velho, lua enorme | Vaqueiros Assombrados (ferrão de longe), Vultos, Queimador | **O Lobisomem** — garras em sequência, investidas em linha reta, some no canavial |
| 4 · O Igarapé | passarela de tábuas sobre a água escura, palafitas, vitórias-régias | Vultos, Queimadores, Vaqueiro, Capanga | **A Matinta Perera** — orbes que perseguem, teleporte, chuva de penas de fogo |
| 5 · O Coração da Mata | floresta antiga com árvores gigantes e cipós | todos, com o Feitor no fim | **O Mapinguari** — gigante de um olho só: pancada no chão, anel de choque, salto, chuva de fogo |

Ao vencer, o Encantado não morre: a ferrugem cai e ele vira vagalumes que ficam na arena.

### Os Guardiões

| Guardião | Arma | Estilo |
|---|---|---|
| **Jaci Tauá**, a Filha do Rio | remo-lança de pau-d'arco | equilibrada, defesa barata — boa para começar |
| **Bento Aroeira**, o Vaqueiro | facão de lavoura | pesado: quebra escudos, a Pancada do Sertão derruba quem está perto e não é interrompida |
| **Tico Redemoinho**, o Moleque do Vento | bastão de pau-ferro | rápido: três golpes seguidos, Redemoinho em volta, garrafada que cura mais |
| **Dona Zefa**, a Benzedeira | ramo de arruda e terço | à distância: bênçãos que perseguem, Reza Forte que estoura no chão, some e reaparece à frente |

### Controles
Teclado e mouse: **WASD** andar · **Shift** correr · **clique** atacar · **F** golpe forte · **botão direito** defender · **Espaço** esquivar · **R** garrafada (cura) · **E** acender / usar · **Q** mirar · **Esc** pausa · **H** mostra/esconde as teclas.

Controle (Xbox ou compatível): **RB** atacar · **RT** golpe forte · **LB/LT** defender · **B** esquivar · **X** curar · **A** usar · **R3** mirar · **L3** correr · **Menu** pausa. Na escolha: **LB/RB** trocam o Guardião, **▲/▼** escolhem a fase, **A** começa, **Y** liga o modo assistido, **LT/RT** brilho.

Celular: arraste à esquerda para andar e à direita para girar a câmera; botões na tela.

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
    cenarios/gerador.js      monta o mapa de uma fase a partir da receita (campo, trilha ou salão)
    cenarios/brasil.js       mata, palmeiras, mandacaru, milharal, canavial, casas de taipa, palafitas,
                             cercas, bandeirinhas, vitórias-régias, árvores gigantes e vagalumes
    render.js                renderizador e pós-processamento
  site/main.js · site/ui.js  a roda dos Guardiões, câmera da rolagem, som da noite, lista de desejos
  jogo/
    vestes.js                corpo humano, roupas, cabelos e chapéus + Guardiões, Assombrados e Encantados
    herois.js                fichas e golpes dos 4 Guardiões
    inimigos.js · chefes.js  Assombrados e Encantados (chefes por receita de modelo + golpes)
    fases/ato1.js            as 5 receitas do Ato I · fases/fabrica.js transforma receita em fase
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
