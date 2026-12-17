# Mana & Dados - Especificacao Tecnica (SDD)

## 1. Visao Geral

**Mana & Dados** e um Progressive Web App (PWA) **offline-first** focado em partidas presenciais de **Flesh and Blood TCG (1v1)**, gestao de cartas e decks locais, **Caderno de Anotacoes de Matchups** por oponente e rolador de **Dados de RPG d20**. O aplicativo foi desenhado para uso direto sobre a mesa de jogo em smartphones, sem depender de conexao constante com a internet.

### Principios Inegociaveis
- **Idioma de Engenharia:** Codigo-fonte, tipos, variaveis, nomes de arquivos e testes em **Ingles**. Textos exibidos ao usuario (UI) em **Portugues (PT-BR)**.
- **Commits:** Conventional Commits em Portugues (ex.: `feat(journal): adiciona diario de matchups por oponente`).
- **Qualidade de Codigo:** TypeScript Strict Mode (`strict: true`, `noImplicitAny: true`, zero `any`). Componentes React com menos de 200 linhas.
- **Testabilidade:** Toda logica pura de dominio (calculo de vida/pitch/AP, validacao e curva de deck, CRUD/filtros do caderno de oponentes e rolagem de dados) deve possuir cobertura de testes unitarios em **Vitest**.
- **Restricoes de Escopo:** Nenhuma integracao ou link para o portal GEM; nenhuma gaveta de tokens.

---

## 2. Stack Tecnologica e Infraestrutura

| Camada | Tecnologia | Observacoes |
| :--- | :--- | :--- |
| Build & Bundler | Vite | Build rapido com suporte nativo a ES Modules e PWA |
| UI Framework | React 19 + TypeScript | Strict Mode habilitado (`noImplicitAny: true`) |
| Estilizacao | Tailwind CSS v4 (`@tailwindcss/vite`) | Tokens semanticos via `@theme` em `src/index.css` |
| Iconografia | `lucide-react` | Icones leves e consistentes |
| Estado Local | `zustand` (`persist` em `localStorage`) | Estado reativo para mesa 1v1, decks, oponentes e tema |
| Cache Offline | `idb-keyval` (IndexedDB) | Cache persistente de consultas da GoAgain FaB API |
| PWA / Offline | `vite-plugin-pwa` (Workbox) | Precache do shell e funcionamento offline completo |
| Testes | `vitest` + `jsdom` | Testes unitarios para logica pura, stores e utilitarios |
| Hospedagem | Azure Static Web Apps (Free Tier) | `public/staticwebapp.config.json` + GitHub Actions CI/CD |

### APIs Nativas do Navegador
- **Screen Wake Lock API (`navigator.wakeLock`):** mantem a tela acesa enquanto o usuario esta na mesa 1v1, re-adquirindo automaticamente o lock no evento `visibilitychange` quando a aba retorna ao foco. Fallback silencioso em navegadores sem suporte.
- **Vibration API (`navigator.vibrate(15)`):** fornece resposta tatil curta em toques de vida, Pitch, AP, sorteio de jogador inicial e rolagens de dados, encapsulada em utilitario seguro (`src/utils/haptics.ts`).

---

## 3. Arquitetura de Diretorios Alvo

```text
.
├── .agent/skills/
│   ├── fab-swa-rules/SKILL.md
│   ├── frontend-ui-engineering/SKILL.md
│   └── ui-interaction-patterns/SKILL.md
├── .github/workflows/
│   └── azure-static-web-apps.yml
├── docs/
│   ├── DESIGN_SYSTEM.md
│   ├── MODEL_ROUTING.md
│   ├── PROMPTS_HARNESS.md
│   └── SPEC.md
├── public/
│   ├── icons/
│   └── staticwebapp.config.json
└── src/
    ├── components/         # Layout shell, bottom nav, modals compartilhados
    ├── domain/             # Funcoes puras (fabRules, deckMath, journalFilters, diceEngine)
    ├── features/
    │   ├── about/          # AboutModal (dedicatoria e tema alternativo)
    │   ├── card-dex/       # FabCardDex + DeckBuilder + cache IndexedDB
    │   ├── dice/           # DiceRoller e historico
    │   ├── journal/        # OpponentJournal e MatchupEntryForm
    │   └── life-counter/   # FabLifeCounter e FirstPlayerTouch
    ├── hooks/              # useWakeLock, helpers de interacao
    ├── services/           # Cliente HTTP GoAgain API + cache idb-keyval
    ├── stores/             # useFabGameStore, useDeckStore, useJournalStore, useAppStore
    ├── types/              # Contratos TypeScript (fab.ts, journal.ts, dice.ts)
    └── utils/              # haptics.ts, date.ts
```

---

## 4. Especificacao dos Modulos

### Modulo A: `FabLifeCounter` (Mesa 1v1 Flesh and Blood)
- **Layout Split-Screen 1v1:**
  - Viewport travado em `100dvh` (`overflow-hidden`, `overscroll-none`, `select-none`, `touch-action: manipulation`).
  - Metade superior (`rotate-180`) voltada para o oponente; metade inferior (`rotate-0`) voltada para a jogadora.
- **Presets de Vida e Ajustes:**
  - Presets rapidos: **Classic Constructed (CC)** com `40` de vida e **Blitz** com `20` de vida.
  - Suporte a vida inicial customizavel para herois com vida diferenciada (ex.: `30`, `15` ou valor manual).
  - Controles tateis `>= 48x48px`: `-1`, `+1`, `-5`, `+5`, exibindo delta acumulado temporario nos ajustes consecutivos.
- **Recursos de Turno:**
  - **Floating Pitch / Resources:** controle rapido de recursos gerados no turno por faixa de pitch (Pitch 1 Vermelho `+1`, Pitch 2 Amarelo `+2`, Pitch 3 Azul `+3`) e ajuste unitario (`-1` / `+1`).
  - **Action Points (AP):** inicia em `1` a cada turno, com botoes de incremento/decremento (minimo `0`).
  - **Dano Acumulado no Turno:** contador auxiliar por turno para combat chains.
  - Botao **Resetar Turno:** redefine Floating Pitch para `0`, AP para `1` e dano do turno para `0`.
- **Sorteador Multi-Touch (`FirstPlayerTouch`):**
  - Modal em tela cheia para definir **"Quem Comeca?"**.
  - Captura multiplos toques simultaneos (`PointerEvent` com `touch-action: none`).
  - Apos `1.5s` com os dedos posicionados na tela, seleciona aleatoriamente um ponto de toque vencedor com destaque visual e feedback haptico.
- **Atalho para Anotacoes:**
  - Botao discreto **"Anotar Partida"** na barra central da mesa que navega diretamente para o formulario de novo matchup no `OpponentJournal`.

### Modulo B: `FabCardDex` (Cartas e Deckbuilder)
- **Integracao com GoAgain FaB API:**
  - Endpoint: `GET https://api.goagain.dev/v1/cards?name=...&class=...&pitch=...&legal_in=...`
  - Filtros suportados: busca por nome (`name`), classe (`class`), faixa de pitch (`pitch`: `1`, `2`, `3`) e formato/legalidade (`legal_in`: `cc`, `blitz`, `ll`).
  - **Cache Offline:** respostas bem-sucedidas sao armazenadas no IndexedDB via `idb-keyval` com chave normalizada por parametros de busca e catalogo local de fallback para buscas offline em cartas ja consultadas.
- **Listagem de Cartas:**
  - Exibicao limpa com nome da carta, faixa visual de pitch (vermelha/amarela/azul), custo, ataque (power), defesa, texto de regras e badges de legalidade (`cc`, `blitz`, `ll`).
- **Deckbuilder Local:**
  - Criar, editar, duplicar e excluir multiplos decks persistidos localmente.
  - Estrutura obrigatoria de deck FaB:
    - `Hero` (`1` slot).
    - `Weapon / Equipment` (ate `11` slots).
    - `Main Deck` (minimo `60` cartas em CC, minimo `40` cartas em Blitz).
  - **Curva de Pitch Automatica:** exibicao visual e numerica da contagem de cartas Pitch 1 (Vermelho), Pitch 2 (Amarelo) e Pitch 3 (Azul) no Main Deck, junto aos alertas de contagem minima do formato.

### Modulo C: `OpponentJournal` (Caderno de Oponentes e Matchups)
- **Cadastro Local de Pessoas/Oponentes:**
  - Persistido em `localStorage` via Zustand (`useJournalStore`).
  - Estrutura de `OpponentProfile`:
    - `id: string`
    - `name: string`
    - `mainHero?: string`
    - `generalNotes: string`
    - `accentColor: string`
    - `createdAt: string`
- **Ficha / Aba Individual do Oponente:**
  - Ao selecionar uma pessoa na lista, abre sua ficha contendo:
    1. Campo editavel de **Anotacoes Gerais** sobre habitos, ritmo de jogo e tendencias daquela pessoa.
    2. **Lista Cronologica de Confrontos / Matchups** (mais recentes primeiro), onde cada `MatchupEntry` contem:
       - `id: string`
       - `opponentId: string`
       - `date: string` (ISO `YYYY-MM-DD`, padrao data atual)
       - `matchup: string` (ex.: `"Meu Heroi vs Heroi do Oponente"`)
       - `outcome: 'win' | 'loss' | 'practice'`
       - `notes: string` (texto livre sobre sideboard, jogadas-chave e aprendizados)
    3. **Busca e Filtro Rapido:** filtro por texto de matchup/notas e por data dentro da ficha da pessoa.
- **Integracao com a Mesa:**
  - Suporta abertura direta no modo de criacao de registro quando acionado pelo atalho **"Anotar Partida"** do `FabLifeCounter`.

### Modulo D: `DiceRoller` (Dados de RPG d20)
- **Dados Poliedricos:** `d4`, `d6`, `d8`, `d10`, `d12`, `d20`, `d100`.
- **Modos de Rolagem (para `d20`):**
  - `Normal` (`1d20`)
  - `Vantagem` (`2d20kh1` - rola dois dados e mantem o maior, exibindo ambos os valores)
  - `Desvantagem` (`2d20kl1` - rola dois dados e mantem o menor, exibindo ambos os valores)
- **Destaque Critico:** indicacao visual clara para `20` natural (acerto critico) e `1` natural (falha critica) em rolagens de `d20`.
- **Historico:** mantem e exibe as ultimas **20 rolagens** (tipo de dado, modo, valores rolados, resultado final e horario), com botao de limpar historico.

### Modulo E: `AboutModal` (Sobre e Tema Alternativo)
- Acessivel discretamente ao tocar na versao do app exibida no cabecalho ou rodape de configuracoes.
- Exibe versao atual, resumo offline do PWA, **dedicatoria personalizada** e um seletor de tema visual alternativo: **Modo Campanha a Dois** (persiste preferencia em `localStorage` e aplica `data-theme="duo-campaign"` no elemento raiz).

---

## 5. Requisitos de Deploy (Azure Static Web Apps + PWA)

- `public/staticwebapp.config.json`:
  - `navigationFallback.rewrite` apontando para `/index.html`.
  - `navigationFallback.exclude` contendo `/assets/*`, `/*.js`, `/*.css`, `/sw.js`, `/manifest.webmanifest`, `/*.png`, `/*.svg`, `/*.ico`.
  - `routes` com `Cache-Control: no-cache, no-store, must-revalidate` para `/sw.js` e `/manifest.webmanifest`.
- `.github/workflows/azure-static-web-apps.yml`:
  - Executa `npm ci`, `npm run typecheck`, `npm test -- --run`, `npm run build` e publica `dist` usando `Azure/static-web-apps-deploy@v1` com secret `AZURE_STATIC_WEB_APPS_API_TOKEN`.

---

## 6. Criterios de Aceitacao Globais

1. `npm run typecheck` passa com zero erros em modo estrito.
2. `npm test -- --run` executa e aprova todos os testes unitarios de logica pura e stores.
3. `npm run build` gera bundle de producao com `dist/sw.js`, `dist/manifest.webmanifest` e `dist/staticwebapp.config.json`.
4. Toda navegacao principal (Mesa, Cartas & Decks, Anotacoes, Dados) funciona em `360px` de largura sem overflow horizontal.
5. Nenhum arquivo `.md` do repositorio contem emojis.

---

## 7. Evolucao V3 - Grimorio FaB (Modo Publico) + Grimorio da Illy (Modo VIP)

A V3 expande o PWA para uso real em mesas presenciais e compartilhamento seguro com amigos, mantendo o modo VIP exclusivo da Illy separado do modo publico:

### Identidade Dupla (Publico vs VIP)
- **Modo Publico (padrao para amigos):** nome **Grimorio FaB**, assento usa nome do perfil logado ou `"Voce"`, sem dedicatoria nem easter egg da Tucana.
- **Modo VIP da Illy:** ativado por perfil VIP autenticado (`is_vip` no Supabase) ou chave privada local, liberando **Grimorio da Illy**, assento `"Illy"`, dedicatoria *"Para a minha Manoi"* e o brasao interativo da Tucana.

### Onda 1 - Mesa Competitiva, Colecao e Fabrary (TASK 08 a TASK 10)
- **TASK 08 (`FabLifeCounter` V3 - Turnos & Visibilidade Dupla):**
  - Substitui o botao de `Pitch` na tela principal pelo **Contador de Turnos** (`Turno 1`, `Turno 2`, ...) com indicador de jogador ativo e acao **"Passar Turno"**.
  - Integracao direta com `FirstPlayerTouch`: quem vence o sorteio escolhe ir 1o ou 2o, iniciando automaticamente o Turno 1 para o jogador inicial definido.
  - **Visibilidade dupla na mesa:** ambos os lados (incluindo o lado rotacionado `180deg` do oponente) visualizam o **Relogio da Partida** (`50:00` CC / `30:00` Blitz), o **Numero do Turno** e o **Tempo do Turno Atual** (`MM:SS`).
  - **Historico de Vida por Turno:** agrupa alteracoes de vida por turno, registrando quem atuou e a duracao do turno, com exportacao direta do resumo para o Diario de Matchups.
  - Floating Pitch e AP passam a ser opcionais (ativaveis em configuracoes da mesa) para preservar limpeza visual.
- **TASK 09 (Sideboard, Minha Colecao e Faltantes do Deck):**
  - Adiciona a 4a secao de deck no `DeckBuilder`: **`sideboard`** (Inventario/Sideboard de Flesh and Blood).
  - Cria `useCollectionStore` (`localStorage` + futuro sync): controle de quantas copias a jogadora ja possui de cada carta (chave por `cardId` e nome/pitch), editavel direto no deck ou na busca (`Tenho 2/3`).
  - Painel automatico **"O que falta no deck"** listando cartas faltantes por quantidade e pitch + botao para copiar lista de compras.
- **TASK 10 (Importador Fabrary + Guia do Deck):**
  - Parser puro de listas exportadas do Fabrary (Hero, Equipment, Main Deck, Sideboard/Inventory e Pitch `(1)/(2)/(3)`) resolvendo cartas na GoAgain API.
  - Funcao serverless Vercel (`/api/import-fabrary`) com validacao estrita de dominio (`https://fabrary.net/decks/<id>`) e rate limit, com fallback orientando colagem de texto caso o deck seja privado ou indisponivel.
  - Armazena `sourceUrl` (link original do Fabrary) e `guideNotes` (guia/plano de sideboard) dentro de cada `FabDeck`.

### Onda 2 - Multi-Usuario Seguro e Precos TCGplayer (TASK 11 e TASK 12)
- **TASK 11 (Auth, Cloud Sync & Modo VIP via Supabase):**
  - Integracao com Supabase Auth (Google / Magic Link) mantendo modo convidado 100% offline-first.
  - Schema SQL com Row Level Security (`auth.uid() = user_id`) em `profiles`, `decks`, `collection_items`, `opponents` e `matchup_entries`.
  - Sincronizacao em segundo plano quando autenticado e online + ativacao do Modo VIP da Illy via `profiles.is_vip`.
- **TASK 12 (Valor Total do Deck & Faltantes via API de Precos + Cache 24h):**
  - Endpoint serverless `/api/card-prices` na Vercel protegido por JWT/rate limit com cache compartilhado de 24h no Supabase, consultando agregador de precos TCGplayer (USD).
  - Exibe na aba de Decks o **Valor Total do Deck (US$)** e o **Valor Estimado das Cartas Faltantes**, preservando links diretos para LigaFAB (R$) e TCGplayer.

### Onda 3 - Conformidade Competitiva FaB (TRP) e Seletor de Herois Ampliado (TASK 16)
- **Modos Adult (55:00) e Young (35:00):** substitui `CC`/`Blitz`/`Custom` na mesa 1v1 por **Adult** (`55:00`, herois Adult) e **Young** (`35:00`, herois Young), cobrindo CC, Silver Age, Blitz e demais modos.
- **Vida Oficial por Heroi (Sem Vida Custom):** remove inputs de vida customizada e toggle "Aplicar Vida". Todo heroi selecionado aplica automaticamente sua vida oficial (`40`, `38`, `36`, `30`, `20`, `18`, `15` etc.).
- **Troca Automatica de Herois por Formato:** alternar entre **Young** e **Adult** converte automaticamente os herois da mesa para a versao equivalente no formato escolhido (com sua vida oficial) e filtra o seletor de herois para o formato ativo.
- **Hero Picker 3 Colunas Ampliado (`HeroPickerModal`):** modal dedicado (`92dvh`) exibindo apenas os dois jogadores no topo, barra de busca + botao `Pronto` e grade de 3 colunas ocupando a maior parte da tela (sem titulo, abas, filtros de categoria ou botao Aplicar Vida), mantendo aberto para trocar ambos os jogadores antes de concluir.
- **Conformidade TRP (Zero Note Taking Durante a Partida):**
  - Remove o botao **"Anotar"** da barra central e oculta o atalho de diario no `LifeHistoryModal` durante partidas em andamento (`matchStatus === 'playing'`), mantendo **"Anotar Partida no Diario"** disponivel apenas ao finalizar a partida (`VictoryOverlay` e historico pos-jogo).
  - Remove completamente o **contador de turnos**, tempo por turno e botao **"Passar Turno"** para evitar qualquer risco de enquadramento como *note taking* em torneios, mantendo o **Relogio da Rodada** visivel para ambos os jogadores e o **Historico Cronologico de Vida** puro.
  - **Linha do Tempo Silenciosa no Pos-Partida + Preferencia de Pre-Preenchimento:** registra em background a duracao da partida e o historico cronologico de vida sem exibir nada extra durante o jogo; ao anotar no Diario apos o fim da partida, pre-preenche o campo de notas com placar, duracao, resumo de dano/cura e linha do tempo cronologica, com switch persistido (`autoFillJournalNotes`) permitindo ao usuario desabilitar o pre-preenchimento e escrever manualmente desde o inicio.
- **Transparencia LGPD e Suporte:** exibe o e-mail oficial de suporte (`hazeldp.dev@gmail.com`) com link `mailto:` na tela de conta/login (`AuthModal`), no modal Sobre (`AboutModal`) e na Politica de Privacidade (`public/privacidade.html`).
