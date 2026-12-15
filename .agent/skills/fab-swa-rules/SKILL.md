---
name: fab-swa-rules
description: Regras de Flesh and Blood 1v1, montagem de decks, caderno de matchups e configuracao PWA para Azure Static Web Apps
---

# Flesh and Blood 1v1, Caderno de Matchups e Azure SWA Rules

Esta skill concentra as regras de dominio de Flesh and Blood TCG, o modelo do Caderno de Matchups e os requisitos obrigatorios de publicacao PWA no Azure Static Web Apps (SWA).

## 1. Regras de Flesh and Blood (1v1)

### Modos de Jogo e Vida Inicial
- **Classic Constructed (CC):** vida inicial padrao de `40` para cada jogadora.
- **Blitz:** vida inicial padrao de `20` para cada jogadora.
- **Ajuste Manual / Customizado:** permitir definir vida inicial customizada por jogadora ou preset rapido para herois com vida diferente do padrao (ex.: `30`, `15` ou qualquer inteiro positivo).
- A vida pode chegar a `0` (e opcionalmente permitir continuar ajustando caso haja correcao de erro de mesa).

### Recursos de Turno
- **Floating Pitch / Resources:** contador de recursos flutuantes gerados no turno atual.
  - Em Flesh and Blood TCG, cada faixa de pitch gera a quantidade de recursos correspondente ao seu valor de pitch:
    - Faixa Vermelha (`pitch = 1`, `--pitch-red`): `+1` recurso
    - Faixa Amarela (`pitch = 2`, `--pitch-yellow`): `+2` recursos
    - Faixa Azul (`pitch = 3`, `--pitch-blue`): `+3` recursos
  - Fornecer botoes rapidos de adicao por faixa de pitch (`+1` vermelho, `+2` amarelo, `+3` azul) alem de ajuste unitario (`-1` / `+1`) para gastar recursos ao pagar custos de cartas e armas.
- **Action Points (AP):** inicia em `1` a cada turno, com controles para adicionar (ex.: efeitos de ganho de AP) e gastar (`-1`, minimo `0`).
- **Dano Acumulado no Turno (`turnDamage`):** contador auxiliar de dano sofrido/causado no turno atual para facilitar resolucao de combat chains.
- **Resetar Turno:** acao unica que redefine `floatingPitch = 0`, `actionPoints = 1` e `turnDamage = 0` para o jogador ativo (ou ambos, conforme estado do turno), sem alterar os pontos de vida.

### Restricoes de Escopo
- **Zero integracao com GEM:** nao incluir links, scraping, login ou referencias funcionais ao portal GEM (Game Event Manager).
- **Sem gaveta de tokens:** nao criar drawer ou painel de gerenciamento de tokens de campo.

## 2. Estrutura de Deck Flesh and Blood

Todo deck local criado no `DeckBuilder` deve modelar tres secoes explicitas:
- **Hero (`hero`):** exatamente `1` slot (heroi jovem em Blitz, heroi adulto em CC).
- **Weapon / Equipment (`equipment`):** ate `11` slots (armas, off-hand, head, chest, arms, legs e pecas de inventario/sideboard de equipamento).
- **Main Deck (`mainDeck`):**
  - **Classic Constructed (CC):** minimo de `60` cartas (limite padrao de ate `3` copias por carta/pitch).
  - **Blitz:** minimo de `40` cartas (limite padrao de ate `2` copias por carta/pitch).
- **Curva de Pitch:** calcular automaticamente a distribuicao de cartas no Main Deck por faixa: Pitch 1 (Vermelho), Pitch 2 (Amarelo), Pitch 3 (Azul) e Sem Pitch (se aplicavel), alem do total de cartas e status de validade do formato selecionado.

## 3. Caderno de Oponentes e Matchups (Offline-First)

- Cada oponente cadastrado localmente possui: `id`, `name`, `mainHero` (opcional), `generalNotes` e `accentColor`.
- Cada registro de confronto (`MatchupEntry`) vinculado a um oponente possui: `id`, `date` (formato ISO `YYYY-MM-DD`, padrao data atual), `matchup` (ex.: `"Meu Heroi vs Heroi do Oponente"`), `outcome` (`"win"` | `"loss"` | `"practice"`) e `notes` (texto livre sobre sideboard, linhas de jogo e aprendizados).
- A tela de mesa (`FabLifeCounter`) oferece um atalho discreto **"Anotar Partida"** que navega diretamente para o formulario de novo registro no Caderno de Matchups.
- Todos os dados sao persistidos localmente (`localStorage` via Zustand `persist`), funcionando 100% offline.

## 4. Regras Obrigatorias de Azure Static Web Apps (SWA) + PWA

### Configuracao `public/staticwebapp.config.json`
Todo build Vite publicado no Azure Static Web Apps deve incluir `public/staticwebapp.config.json` (copiado para `dist/staticwebapp.config.json`) com:

1. **Navigation Fallback para SPA:**
   - `rewrite`: `"/index.html"`
   - `exclude`: obrigatoriamente excluir `"/assets/*"`, `"/*.js"`, `"/*.css"`, `"/sw.js"`, `"/manifest.webmanifest"`, alem de icones/imagens estaticas (`"/*.png"`, `"/*.svg"`, `"/*.ico"`).
2. **Headers de Cache para Service Worker e Manifesto:**
   - Rotas explicitas para `"/sw.js"` e `"/manifest.webmanifest"` com o header:
     - `"Cache-Control": "no-cache, no-store, must-revalidate"`
   - Isso garante que atualizacoes do PWA sejam detectadas imediatamente pelo navegador sem servir um Service Worker obsoleto em cache de CDN.
3. **MIME Types e Seguranca Basica:**
   - Definir `mimeTypes` para `.webmanifest` (`"application/manifest+json"`).
   - Manter headers basicos de seguranca em `globalHeaders` (`X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`).

### Workbox e Offline-First
- Configurar `vite-plugin-pwa` com precache de todos os assets do shell (`js`, `css`, `html`, `svg`, `png`, `woff2`) e `navigateFallback: '/index.html'`.
- Cachear consultas da **GoAgain FaB API** (`https://api.goagain.dev/v1/cards`) no IndexedDB via `idb-keyval` para pesquisa resiliente sem conexao.
