# Mana & Dados - Prompts Harness (SDD)

Este arquivo contem os **6 blocos de prompt prontos para copiar e colar** (`TASK 02` a `TASK 07`). Execute-os em ordem sequencial apos o scaffold concluido na `TASK 01`.

**Regra transversal para todas as tasks:**
- Codigo, tipos, variaveis, arquivos e testes em **Ingles**; textos de UI em **Portugues (PT-BR)**.
- TypeScript Strict Mode (`noImplicitAny: true`, zero `any`).
- Componentes React com menos de **200 linhas**.
- Sem emojis em arquivos `.md`.

---

## TASK 02 - Design Tokens, Layout Shell 100dvh e Navegacao Inferior

- **Tier de Modelo:** Executor Principal (Flash / DeepSeek / Qwen-Coder)
- **Leitura Minima Obrigatoria:**
  - `docs/SPEC.md`
  - `docs/DESIGN_SYSTEM.md`
  - `.agent/skills/frontend-ui-engineering/SKILL.md`
  - `.agent/skills/ui-interaction-patterns/SKILL.md`
- **Arquivos Alvo:**
  - `index.html`
  - `src/index.css`
  - `src/stores/useAppStore.ts`
  - `src/utils/haptics.ts`
  - `src/components/AppShell.tsx`
  - `src/components/BottomNav.tsx`
  - `src/App.tsx`
- **Validacao:** `npm run typecheck && npm test -- --run`

### Prompt Pronto para Copiar e Colar

```text
Voce e o Executor Principal implementando a TASK 02 do PWA "Mana & Dados".

Leia obrigatoriamente antes de editar:
- docs/SPEC.md
- docs/DESIGN_SYSTEM.md
- .agent/skills/frontend-ui-engineering/SKILL.md
- .agent/skills/ui-interaction-patterns/SKILL.md

Objetivo:
1. Atualizar index.html com titulo "Mana & Dados", lang="pt-BR", meta viewport adequado para mobile PWA, theme-color "#0E1116" e importacao das fontes Space Grotesk e Inter (com fallback seguro).
2. Configurar src/index.css com Tailwind CSS v4 (@import "tailwindcss";), bloco @theme e custom properties semanticas da paleta Arcane Dark Tactile (--bg-obsidian, --bg-slate, --bg-elevated, --accent-gold, --accent-thyme, --accent-thyme-hover, --text-cashmere, --text-muted, --pitch-red, --pitch-yellow, --pitch-blue, --heal-teal) alem do tema alternativo [data-theme="duo-campaign"], estilos de foco acessivel (:focus-visible), prefers-reduced-motion e utilitario tabular-nums.
3. Criar src/utils/haptics.ts com triggerHaptic(durationMs = 15) encapsulando navigator.vibrate de forma segura (sem erro em navegadores sem suporte).
4. Criar src/stores/useAppStore.ts (Zustand com persist em localStorage) controlando:
   - activeTab: 'table' | 'cards' | 'journal' | 'dice'
   - theme: 'arcane' | 'duo-campaign'
   - journalDraftRequested: boolean (para permitir que a Mesa abra o formulario de novo matchup diretamente)
   - isAboutOpen: boolean
5. Criar src/components/BottomNav.tsx com 4 abas touch-first (>= 48x48px, touch-action: manipulation) em PT-BR: "Mesa", "Cartas & Decks", "Anotacoes" e "Dados" usando icones do lucide-react.
6. Criar src/components/AppShell.tsx travado em h-[100dvh] com overscroll-none: quando activeTab === 'table', area principal sem scroll (overflow-hidden); nas demais abas, scroll isolado (overflow-y-auto overscroll-contain) com espacamento seguro acima da BottomNav e exibicao discreta da versao do app para abrir o AboutModal futuramente.
7. Conectar tudo em src/App.tsx sincronizando document.documentElement.dataset.theme com o tema selecionado e exibindo placeholders limpos para os 4 modulos ate suas tasks dedicadas.

Regras:
- Codigo/tipos/arquivos em Ingles; textos visiveis em PT-BR.
- Zero any; todos os componentes < 200 linhas.
- Ao concluir, valide com: npm run typecheck && npm test -- --run
```

---

## TASK 03 - Tipos FaB/Journal, `useFabGameStore`, `useWakeLock` e Testes Vitest

- **Tier de Modelo:** Worker Local (Modelo Local leve / Flash-Lite)
- **Leitura Minima Obrigatoria:**
  - `docs/SPEC.md`
  - `.agent/skills/fab-swa-rules/SKILL.md`
- **Arquivos Alvo:**
  - `src/types/fab.ts`
  - `src/types/journal.ts`
  - `src/types/dice.ts`
  - `src/domain/fabRules.ts`
  - `src/domain/fabRules.test.ts`
  - `src/stores/useFabGameStore.ts`
  - `src/stores/useFabGameStore.test.ts`
  - `src/hooks/useWakeLock.ts`
- **Validacao:** `npm run typecheck && npm test -- --run`

### Prompt Pronto para Copiar e Colar

```text
Voce e o Worker Local implementando a TASK 03 do PWA "Mana & Dados".

Leia obrigatoriamente antes de editar:
- docs/SPEC.md
- .agent/skills/fab-swa-rules/SKILL.md

Objetivo:
1. Criar os contratos TypeScript estritos (zero any):
   - src/types/fab.ts: FabFormat ('cc' | 'blitz' | 'custom'), PitchValue (1 | 2 | 3), PlayerSeat ('opponent' | 'player'), PlayerTableState (life, startingLife, floatingPitch, actionPoints, turnDamage, heroName opcional), FabCard, DeckCardEntry, FabDeck (hero, equipment ate 11 slots, mainDeck).
   - src/types/journal.ts: MatchupOutcome ('win' | 'loss' | 'practice'), OpponentProfile (id, name, mainHero?, generalNotes, accentColor, createdAt), MatchupEntry (id, opponentId, date, matchup, outcome, notes, createdAt).
   - src/types/dice.ts: DieType ('d4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100'), RollMode ('normal' | 'advantage' | 'disadvantage'), DiceRollRecord.
2. Criar src/domain/fabRules.ts com funcoes puras testaveis:
   - getStartingLifeForFormat(format, customLife?) -> CC=40, Blitz=20, custom validado >= 1.
   - applyLifeDelta(currentLife, delta)
   - getPitchResourceValue(pitch: PitchValue) -> Pitch 1 (Vermelho)=1, Pitch 2 (Amarelo)=2, Pitch 3 (Azul)=3.
   - applyFloatingPitchDelta(current, delta) -> clamp minimo 0.
   - applyActionPointsDelta(current, delta) -> clamp minimo 0.
   - applyTurnDamageDelta(current, delta) -> clamp minimo 0.
   - createResetTurnState(player) -> floatingPitch=0, actionPoints=1, turnDamage=0 preservando life.
3. Criar src/stores/useFabGameStore.ts usando Zustand + persist em localStorage:
   - Estado 1v1 para 'opponent' e 'player', formato atual, acoes adjustLife, setCustomStartingLife, addPitchByColor, adjustFloatingPitch, adjustActionPoints, adjustTurnDamage, resetTurn(seat?), resetMatch(format, customLife?).
4. Criar src/hooks/useWakeLock.ts usando Screen Wake Lock API (navigator.wakeLock.request('screen')), re-adquirindo automaticamente em visibilitychange quando document.visibilityState === 'visible' e liberando no cleanup, com fallback silencioso quando indisponivel.
5. Escrever testes unitarios abrangentes em src/domain/fabRules.test.ts e src/stores/useFabGameStore.test.ts cobrindo presets CC (40), Blitz (20), vida customizada (30, 15), calculo de pitch, limites de AP (>= 0), dano acumulado no turno, reset de turno e reset de partida.

Regras:
- Codigo/tipos/testes em Ingles; sem integracao GEM e sem gaveta de tokens.
- Zero any; respeitar TypeScript Strict Mode.
- Ao concluir, valide com: npm run typecheck && npm test -- --run
```

---

## TASK 04 - UI do Contador 1v1 (`FabLifeCounter` e `FirstPlayerTouch`)

- **Tier de Modelo:** Executor Principal (Flash / DeepSeek / Qwen-Coder)
- **Leitura Minima Obrigatoria:**
  - `docs/SPEC.md`
  - `docs/DESIGN_SYSTEM.md`
  - `.agent/skills/frontend-ui-engineering/SKILL.md`
  - `.agent/skills/ui-interaction-patterns/SKILL.md`
  - `.agent/skills/fab-swa-rules/SKILL.md`
- **Arquivos Alvo:**
  - `src/features/life-counter/PlayerPane.tsx`
  - `src/features/life-counter/TurnResourceBar.tsx`
  - `src/features/life-counter/CenterControlsBar.tsx`
  - `src/features/life-counter/FirstPlayerTouch.tsx`
  - `src/features/life-counter/LifeSetupModal.tsx`
  - `src/features/life-counter/FabLifeCounter.tsx`
  - `src/App.tsx`
- **Validacao:** `npm run typecheck && npm test -- --run`

### Prompt Pronto para Copiar e Colar

```text
Voce e o Executor Principal implementando a TASK 04 do PWA "Mana & Dados".

Leia obrigatoriamente antes de editar:
- docs/SPEC.md
- docs/DESIGN_SYSTEM.md
- .agent/skills/frontend-ui-engineering/SKILL.md
- .agent/skills/ui-interaction-patterns/SKILL.md
- .agent/skills/fab-swa-rules/SKILL.md

Objetivo:
1. Implementar src/features/life-counter/FabLifeCounter.tsx integrando useFabGameStore e useWakeLock(true):
   - Layout split-screen 1v1 travado na altura disponivel sem scroll (h-full overflow-hidden select-none).
   - Metade superior (oponente) com rotate-180; metade inferior (jogadora) com rotate-0.
2. Criar src/features/life-counter/PlayerPane.tsx (< 200 linhas):
   - Exibe vida em Space Grotesk com tabular-nums, indicador temporario de delta acumulado (-3, +5) nos ultimos 1.5s.
   - Botoes touch-first (>= 48x48px, touch-action: manipulation) para -1, +1, -5 e +5 com feedback tatil via triggerHaptic(15).
3. Criar src/features/life-counter/TurnResourceBar.tsx (< 200 linhas):
   - Tracker rapido de Floating Pitch (botoes coloridos por faixa de pitch + ajuste -1/+1), Action Points (AP iniciando em 1) e contador de dano acumulado no turno, alem do botao "Resetar Turno".
4. Criar src/features/life-counter/CenterControlsBar.tsx (< 200 linhas):
   - Barra central compacta separando as duas metades com:
     - Botao de presets/configuracao de vida (abre LifeSetupModal com 40 CC, 20 Blitz e vida customizada como 30 ou 15).
     - Botao "Quem Comeca?" (abre FirstPlayerTouch).
     - Botao discreto "Anotar Partida" que seta journalDraftRequested = true e navega para a aba 'journal' via useAppStore.
5. Criar src/features/life-counter/FirstPlayerTouch.tsx (< 200 linhas):
   - Modal em tela cheia com touch-action: none rastreando multiplos PointerEvent simultaneos.
   - Exibe aneis distintos sob cada dedo; apos 1.5s estavel com >= 2 dedos (ou 1 dedo para teste rapido com aviso), sorteia o vencedor com destaque visual dourado e vibracao.
6. Criar src/features/life-counter/LifeSetupModal.tsx (< 200 linhas) para escolher CC (40), Blitz (20) ou vida customizada por jogadora e resetar partida com confirmacao.
7. Conectar FabLifeCounter na aba 'table' em src/App.tsx.

Regras:
- UI em PT-BR; codigo/arquivos em Ingles; zero any; cada componente < 200 linhas.
- Proibido incluir integracao com GEM ou gaveta de tokens.
- Ao concluir, valide com: npm run typecheck && npm test -- --run
```

---

## TASK 05 - `FabCardDex` (GoAgain API + Cache IndexedDB) e `DeckBuilder`

- **Tier de Modelo:** Executor Principal (Flash / DeepSeek / Qwen-Coder)
- **Leitura Minima Obrigatoria:**
  - `docs/SPEC.md`
  - `docs/DESIGN_SYSTEM.md`
  - `.agent/skills/frontend-ui-engineering/SKILL.md`
  - `.agent/skills/fab-swa-rules/SKILL.md`
- **Arquivos Alvo:**
  - `src/domain/deckMath.ts`
  - `src/domain/deckMath.test.ts`
  - `src/services/goAgainApi.ts`
  - `src/services/goAgainApi.test.ts`
  - `src/stores/useDeckStore.ts`
  - `src/features/card-dex/CardListItem.tsx`
  - `src/features/card-dex/CardSearchPanel.tsx`
  - `src/features/card-dex/PitchCurveBar.tsx`
  - `src/features/card-dex/DeckBuilderPanel.tsx`
  - `src/features/card-dex/FabCardDex.tsx`
  - `src/App.tsx`
- **Validacao:** `npm run typecheck && npm test -- --run`

### Prompt Pronto para Copiar e Colar

```text
Voce e o Executor Principal implementando a TASK 05 do PWA "Mana & Dados".

Leia obrigatoriamente antes de editar:
- docs/SPEC.md
- docs/DESIGN_SYSTEM.md
- .agent/skills/frontend-ui-engineering/SKILL.md
- .agent/skills/fab-swa-rules/SKILL.md

Objetivo:
1. Criar src/domain/deckMath.ts e testes em src/domain/deckMath.test.ts:
   - Calculo de curva de Pitch no Main Deck (pitch1Count, pitch2Count, pitch3Count, noPitchCount, totalMainDeck).
   - Validacao de limites de estrutura de deck FaB: Hero (max 1), Weapon / Equipment (max 11), Main Deck (min 60 em CC / min 40 em Blitz; alerta de limite de copias por formato: 3 em CC, 2 em Blitz).
2. Criar src/services/goAgainApi.ts e testes em src/services/goAgainApi.test.ts:
   - Integracao com GET https://api.goagain.dev/v1/cards suportando query params name, class, pitch e legal_in (cc, blitz, ll).
   - Normalizacao defensiva da resposta para FabCard (sem usar any).
   - Cache offline em IndexedDB via idb-keyval: salvar resultados por chave de busca e manter indice local de cartas ja carregadas para permitir filtragem offline quando a rede falhar, retornando flag fromCache: boolean.
3. Criar src/stores/useDeckStore.ts (Zustand + persist em localStorage) para criar, renomear, editar, excluir decks e adicionar/remover cartas nas secoes Hero, Weapon/Equipment e Main Deck.
4. Criar a UI modular em src/features/card-dex/ (cada componente < 200 linhas):
   - FabCardDex.tsx com alternador limpo entre "Buscar Cartas" e "Meus Decks".
   - CardSearchPanel.tsx com busca por nome (debounce), filtros de classe, pitch (1/2/3) e formato (CC, Blitz, LL), indicador de estado offline/cache e botao para adicionar carta diretamente ao deck ativo.
   - CardListItem.tsx exibindo nome, faixa de pitch (vermelha/amarela/azul + numero), custo, ataque, defesa, texto de regras e badges de legalidade (cc, blitz, ll).
   - DeckBuilderPanel.tsx e PitchCurveBar.tsx exibindo multiplos decks locais, secoes Hero (1), Equipamentos/Armas (ate 11), Main Deck (60+ CC / 40+ Blitz) e grafico/contadores da curva de Pitch 1/2/3.
5. Conectar FabCardDex na aba 'cards' em src/App.tsx.

Regras:
- UI em PT-BR; codigo/arquivos/testes em Ingles; zero any; componentes < 200 linhas.
- Ao concluir, valide com: npm run typecheck && npm test -- --run
```

---

## TASK 06 - `OpponentJournal` (Caderno de Matchups) e `DiceRoller`

- **Tier de Modelo:** Executor Principal (UI) / Worker Local (stores, dominio e testes)
- **Leitura Minima Obrigatoria:**
  - `docs/SPEC.md`
  - `docs/DESIGN_SYSTEM.md`
  - `.agent/skills/frontend-ui-engineering/SKILL.md`
  - `.agent/skills/ui-interaction-patterns/SKILL.md`
  - `.agent/skills/fab-swa-rules/SKILL.md`
- **Arquivos Alvo:**
  - `src/domain/journalFilters.ts`
  - `src/domain/journalFilters.test.ts`
  - `src/domain/diceEngine.ts`
  - `src/domain/diceEngine.test.ts`
  - `src/stores/useJournalStore.ts`
  - `src/stores/useJournalStore.test.ts`
  - `src/stores/useDiceStore.ts`
  - `src/features/journal/OpponentListPanel.tsx`
  - `src/features/journal/OpponentDetailView.tsx`
  - `src/features/journal/MatchupEntryForm.tsx`
  - `src/features/journal/OpponentJournal.tsx`
  - `src/features/dice/DiceRoller.tsx`
  - `src/features/dice/DiceHistoryList.tsx`
  - `src/App.tsx`
- **Validacao:** `npm run typecheck && npm test -- --run`

### Prompt Pronto para Copiar e Colar

```text
Voce e o Executor Principal implementando a TASK 06 do PWA "Mana & Dados".

Leia obrigatoriamente antes de editar:
- docs/SPEC.md
- docs/DESIGN_SYSTEM.md
- .agent/skills/frontend-ui-engineering/SKILL.md
- .agent/skills/ui-interaction-patterns/SKILL.md
- .agent/skills/fab-swa-rules/SKILL.md

Objetivo:
1. Caderno de Oponentes e Matchups:
   - Criar src/domain/journalFilters.ts e src/domain/journalFilters.test.ts com ordenacao cronologica decrescente por data/criacao e filtro combinado por texto (matchup ou notas) e por data ISO (YYYY-MM-DD), alem de calculo de resumo V/D/T (win/loss/practice).
   - Criar src/stores/useJournalStore.ts (Zustand + persist em localStorage) e src/stores/useJournalStore.test.ts suportando CRUD completo de OpponentProfile (id, name, mainHero?, generalNotes, accentColor) e MatchupEntry (id, opponentId, date padrao hoje ISO, matchup, outcome: 'win' | 'loss' | 'practice', notes).
   - Criar UI modular em src/features/journal/ (cada componente < 200 linhas):
     - OpponentListPanel.tsx: lista de pessoas cadastradas com cor de destaque, heroi principal opcional, contador de confrontos e criacao de novo oponente.
     - OpponentDetailView.tsx: aba/ficha individual de uma pessoa com campo editavel de "Anotacoes Gerais" (salvamento reativo), busca/filtro por matchup ou data e lista cronologica de confrontos com edicao e exclusao confirmada.
     - MatchupEntryForm.tsx: formulario para registrar data (padrao hoje), matchup ("Meu Heroi vs Heroi do Oponente"), resultado (Vitoria / Derrota / Treino) e notas livres.
     - OpponentJournal.tsx: integra lista, ficha individual e responde automaticamente ao flag journalDraftRequested do useAppStore (quando a usuaria clica em "Anotar Partida" na Mesa), abrindo o formulario de registro de partida e limpando o flag.
2. Rolador de Dados RPG:
   - Criar src/domain/diceEngine.ts e src/domain/diceEngine.test.ts com gerador injetavel (para testes deterministicos) suportando d4, d6, d8, d10, d12, d20, d100 e modos Normal, Vantagem (2d20kh1) e Desvantagem (2d20kl1), mantendo historico limitado as ultimas 20 rolagens.
   - Criar src/stores/useDiceStore.ts (Zustand + persist em localStorage).
   - Criar src/features/dice/DiceRoller.tsx e src/features/dice/DiceHistoryList.tsx (< 200 linhas cada) com botoes >= 48x48px, feedback haptico, destaque para 20 natural / 1 natural e exibicao das ultimas 20 rolagens.
3. Conectar OpponentJournal na aba 'journal' e DiceRoller na aba 'dice' em src/App.tsx.

Regras:
- UI em PT-BR; codigo/arquivos/testes em Ingles; zero any; componentes < 200 linhas.
- Ao concluir, valide com: npm run typecheck && npm test -- --run
```

---

## TASK 07 - `AboutModal`, Azure SWA Config, GitHub Actions e Auditoria PWA Final

- **Tier de Modelo:** Orquestrador (Modelo Frontier)
- **Leitura Minima Obrigatoria:**
  - `docs/SPEC.md`
  - `docs/DESIGN_SYSTEM.md`
  - `.agent/skills/fab-swa-rules/SKILL.md`
  - `.agent/skills/frontend-ui-engineering/SKILL.md`
- **Arquivos Alvo:**
  - `src/features/about/AboutModal.tsx`
  - `src/App.tsx`
  - `public/staticwebapp.config.json`
  - `public/icons/icon-192.svg` (ou PNG equivalente referenciado no manifesto)
  - `public/icons/icon-512.svg` (ou PNG equivalente referenciado no manifesto)
  - `vite.config.ts`
  - `.github/workflows/azure-static-web-apps.yml`
- **Validacao:** `npm run typecheck && npm test -- --run && npm run build`

### Prompt Pronto para Copiar e Colar

```text
Voce e o Orquestrador executando a TASK 07 (entrega final e auditoria PWA/SWA) do projeto "Mana & Dados".

Leia obrigatoriamente antes de editar:
- docs/SPEC.md
- docs/DESIGN_SYSTEM.md
- .agent/skills/fab-swa-rules/SKILL.md
- .agent/skills/frontend-ui-engineering/SKILL.md

Objetivo:
1. Criar src/features/about/AboutModal.tsx (< 200 linhas) acionado discretamente pela versao do app no AppShell:
   - Exibe versao do app, estado offline/PWA, dedicatoria personalizada em PT-BR e alternador do tema visual alternativo "Modo Campanha a Dois" integrado ao useAppStore.
   - Conectar AboutModal em src/App.tsx com fechamento via botao e tecla Escape.
2. Criar public/staticwebapp.config.json seguindo estritamente .agent/skills/fab-swa-rules/SKILL.md:
   - navigationFallback com rewrite "/index.html" e exclude ["/assets/*", "/*.js", "/*.css", "/sw.js", "/manifest.webmanifest", "/*.png", "/*.svg", "/*.ico"].
   - routes garantindo "Cache-Control": "no-cache, no-store, must-revalidate" para "/sw.js" e "/manifest.webmanifest".
   - mimeTypes para ".webmanifest": "application/manifest+json" e globalHeaders basicos de seguranca.
3. Revisar vite.config.ts (vite-plugin-pwa) e icones em public/icons/ garantindo:
   - Manifesto completo em PT-BR ("Mana & Dados", display: "standalone", background_color: "#0E1116", theme_color: "#0E1116").
   - Workbox precacheando todos os assets do shell e navigateFallback "/index.html".
4. Criar .github/workflows/azure-static-web-apps.yml executando npm ci, npm run typecheck, npm test -- --run, npm run build e deploy via Azure/static-web-apps-deploy@v1 (output_location: "dist", skip_app_build: true) usando secrets.AZURE_STATIC_WEB_APPS_API_TOKEN.
5. Executar auditoria final completa:
   - Confirmar zero uso de any e todos os componentes .tsx com menos de 200 linhas.
   - Confirmar zero emojis em qualquer arquivo .md do repositorio.
   - Confirmar ausencia total de integracao GEM ou gaveta de tokens.
   - Validar build e saida em dist/ (dist/sw.js, dist/manifest.webmanifest, dist/staticwebapp.config.json).
   - Rodar: npm run typecheck && npm test -- --run && npm run build
```

---

## TASK 08 - Mesa V3: Contador de Turnos, Tempo por Turno, Visao Dupla e Sorteio Integrado

- **Tier de Modelo:** Executor Principal (Flash / DeepSeek / Qwen-Coder)
- **Leitura Minima Obrigatoria:**
  - `docs/SPEC.md`
  - `.agent/skills/fab-tabletop-ux/SKILL.md`
  - `.agent/skills/boutique-web-design/SKILL.md`
- **Arquivos Alvo:**
  - `src/types/fab.ts`
  - `src/domain/turnRules.ts`
  - `src/domain/turnRules.test.ts`
  - `src/stores/useFabGameStore.ts`
  - `src/stores/useFabGameStore.test.ts`
  - `src/features/life-counter/useRoundTimer.ts`
  - `src/features/life-counter/PlayerPane.tsx`
  - `src/features/life-counter/CenterControlsBar.tsx`
  - `src/features/life-counter/FirstPlayerTouch.tsx`
  - `src/features/life-counter/LifeHistoryModal.tsx`
  - `src/features/life-counter/MatchTabPanel.tsx`
  - `src/features/life-counter/FabLifeCounter.tsx`
- **Validacao:** `npm run typecheck && npm test -- --run`

### Prompt Pronto para Copiar e Colar

```text
Voce e o Executor Principal implementando a TASK 08 do Grimorio FaB / Grimorio da Illy.
Leia docs/SPEC.md (secao V3), .agent/skills/fab-tabletop-ux/SKILL.md e .agent/skills/boutique-web-design/SKILL.md.
Implemente contador de turnos (turnNumber, activeSeat, turnLogs, duracao de cada turno), substitua o botao fixo de Pitch na mesa pelo indicador/acao de Turno (mantendo Pitch opcional em configuracoes), exiba tempo da partida + turno + tempo do turno visiveis para ambos os jogadores (incluindo o lado rotate-180), conecte o vencedor de FirstPlayerTouch (escolher Ir 1o ou Ir 2o) ao Turno 1 e agrupe o LifeHistoryModal por turno com duracao. Escreva testes Vitest para turnRules e useFabGameStore.
```

---

## TASK 09 - Sideboard no DeckBuilder, Minha Colecao e Cartas Faltantes

- **Tier de Modelo:** Executor Principal (Flash / DeepSeek / Qwen-Coder)
- **Leitura Minima Obrigatoria:**
  - `docs/SPEC.md`
  - `.agent/skills/fab-swa-rules/SKILL.md`
  - `.agent/skills/boutique-web-design/SKILL.md`
- **Arquivos Alvo:**
  - `src/types/fab.ts`, `src/domain/deckMath.ts`, `src/domain/collectionMath.ts`, `src/stores/useDeckStore.ts`, `src/stores/useCollectionStore.ts`, `src/features/card-dex/*`
- **Validacao:** `npm run typecheck && npm test -- --run`

---

## TASK 10 - Importador de Decks do Fabrary (Link + Texto) e Guia de Deck

- **Tier de Modelo:** Executor Principal (Flash / DeepSeek / Qwen-Coder)
- **Leitura Minima Obrigatoria:**
  - `docs/SPEC.md`
  - `.agent/skills/fab-swa-rules/SKILL.md`
- **Arquivos Alvo:**
  - `src/domain/fabraryParser.ts`, `api/import-fabrary.ts`, `src/services/fabraryImporter.ts`, `src/features/card-dex/ImportDeckModal.tsx`, `src/features/card-dex/DeckGuidePanel.tsx`
- **Validacao:** `npm run typecheck && npm test -- --run`

---

## TASK 11 - Login, Cloud Sync, Seguranca RLS (Supabase) e Modo VIP da Illy vs Grimorio FaB

- **Tier de Modelo:** Orquestrador (Modelo Frontier)
- **Leitura Minima Obrigatoria:**
  - `docs/SPEC.md`
  - `.agent/skills/boutique-web-design/SKILL.md`
- **Arquivos Alvo:**
  - `supabase/schema.sql`, `src/services/supabaseClient.ts`, `src/stores/useAuthStore.ts`, `src/services/cloudSync.ts`, `src/features/auth/AuthModal.tsx`, `src/components/AppShell.tsx`, `src/features/about/AboutModal.tsx`
- **Validacao:** `npm run typecheck && npm test -- --run && npm run build`

---

## TASK 12 - Valor Total do Deck e Faltantes via Precos TCGplayer (Serverless + Cache 24h)

- **Tier de Modelo:** Orquestrador (Modelo Frontier)
- **Leitura Minima Obrigatoria:**
  - `docs/SPEC.md`
- **Arquivos Alvo:**
  - `api/card-prices.ts`, `src/domain/deckPricing.ts`, `src/services/cardPriceService.ts`, `src/features/card-dex/DeckValueCard.tsx`
- **Validacao:** `npm run typecheck && npm test -- --run && npm run build`
