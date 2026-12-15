# Mana & Dados - Quadro de Tasks (SDD)

Este arquivo acompanha o status das tasks do projeto **Mana & Dados** sincronizadas com as Issues e o GitHub Project `"Mana & Dados - SDD"`.

---

## [x] DONE - TASK 01 - Skills, Documentacao SDD e Scaffold Inicial

- **Status:** DONE
- **Escopo:** Criacao das skills em `.agent/skills/`, documentacao SDD em `docs/` e scaffold Vite + React 19 + TypeScript Strict + Tailwind CSS v4 + `lucide-react`, `zustand`, `idb-keyval`, `vite-plugin-pwa`, `vitest` e `jsdom`.
- **Criterios de Aceitacao:**
  - [x] Skills criadas em `.agent/skills/` (`frontend-ui-engineering`, `ui-interaction-patterns`, `fab-swa-rules`) sem emojis.
  - [x] Documentacao SDD criada em `docs/` (`SPEC.md`, `DESIGN_SYSTEM.md`, `MODEL_ROUTING.md`, `PROMPTS_HARNESS.md`) sem emojis.
  - [x] Projeto Vite + React + TypeScript Strict + Tailwind v4 configurado com todas as dependencias.
  - [x] `npm run typecheck`, `npm run build` e `npm test -- --run` executam com sucesso.

---

## [x] DONE - TASK 02 - Design Tokens, Layout Shell 100dvh e Navegacao Inferior

- **Status:** DONE
- **Issue:** #1 (https://github.com/ainoolau/mana-e-dados/issues/1)
- **Tier:** Executor Principal (Flash / DeepSeek / Qwen-Coder)
- **Arquivos Alvo:**
  - `index.html`
  - `src/index.css`
  - `src/stores/useAppStore.ts`
  - `src/utils/haptics.ts`
  - `src/components/AppShell.tsx`
  - `src/components/BottomNav.tsx`
  - `src/App.tsx`
- **Criterios de Aceitacao:**
  - [x] `index.html` configurado com `lang="pt-BR"`, viewport mobile PWA, `theme-color="#0E1116"` e fontes `Space Grotesk` e `Inter` com fallback seguro.
  - [x] `src/index.css` define todos os tokens semanticos Arcane Dark Tactile (`--bg-obsidian`, `--bg-slate`, `--bg-elevated`, `--accent-gold`, `--accent-thyme`, `--accent-thyme-hover`, `--text-cashmere`, `--text-muted`, `--pitch-red`, `--pitch-yellow`, `--pitch-blue`, `--heal-teal`), tema alternativo `[data-theme="duo-campaign"]`, `:focus-visible` e `prefers-reduced-motion`.
  - [x] `src/utils/haptics.ts` implementa `triggerHaptic(durationMs = 15)` de forma segura com fallback silencioso.
  - [x] `src/stores/useAppStore.ts` gerencia `activeTab`, `theme`, `journalDraftRequested` e `isAboutOpen` com persistencia em `localStorage`.
  - [x] `src/components/BottomNav.tsx` exibe 4 abas touch-first (`>= 48x48px`, `touch-action: manipulation`) em PT-BR: Mesa, Cartas & Decks, Anotacoes e Dados.
  - [x] `src/components/AppShell.tsx` trava o shell em `100dvh` (`overflow-hidden` na Mesa; scroll isolado nas demais abas) e expoe gatilho discreto da versao do app.
  - [x] Zero uso de `any`, todos os componentes `< 200` linhas e validacao limpa (`npm run typecheck`, `npm test -- --run`, `npm run build`).

---

## [x] DONE - TASK 03 - Tipos FaB/Journal, useFabGameStore, useWakeLock e Testes Vitest

- **Status:** DONE
- **Issue:** #2 (https://github.com/ainoolau/mana-e-dados/issues/2)
- **Tier:** Worker Local (Modelo Local leve / Flash-Lite)
- **Arquivos Alvo:**
  - `src/types/fab.ts`
  - `src/types/journal.ts`
  - `src/types/dice.ts`
  - `src/domain/fabRules.ts`
  - `src/domain/fabRules.test.ts`
  - `src/stores/useFabGameStore.ts`
  - `src/stores/useFabGameStore.test.ts`
  - `src/hooks/useWakeLock.ts`
- **Criterios de Aceitacao:**
  - [x] Contratos TypeScript estritos criados para FaB, Caderno de Oponentes e Dados RPG (zero `any`).
  - [x] `src/domain/fabRules.ts` implementa funcoes puras para vida inicial (CC 40, Blitz 20, customizada), Floating Pitch (1/2/3), Action Points (`>= 0`), dano acumulado no turno e reset de turno.
  - [x] `src/stores/useFabGameStore.ts` persiste estado 1v1 no `localStorage` com todas as acoes de partida e turno.
  - [x] `src/hooks/useWakeLock.ts` solicita Screen Wake Lock e re-adquire automaticamente em `visibilitychange`, com fallback silencioso.
  - [x] Testes unitarios em Vitest cobrem todas as regras puras e acoes da store sem erros.
  - [x] Nenhuma integracao GEM ou gaveta de tokens.

---

## [ ] TODO - TASK 04 - UI do Contador 1v1 (FabLifeCounter e FirstPlayerTouch)

- **Status:** TODO
- **Issue:** #3 (https://github.com/ainoolau/mana-e-dados/issues/3)
- **Tier:** Executor Principal (Flash / DeepSeek / Qwen-Coder)
- **Arquivos Alvo:**
  - `src/features/life-counter/PlayerPane.tsx`
  - `src/features/life-counter/TurnResourceBar.tsx`
  - `src/features/life-counter/CenterControlsBar.tsx`
  - `src/features/life-counter/FirstPlayerTouch.tsx`
  - `src/features/life-counter/LifeSetupModal.tsx`
  - `src/features/life-counter/FabLifeCounter.tsx`
  - `src/App.tsx`
- **Criterios de Aceitacao:**
  - [ ] Tela dividida 1v1 sem scroll com metade superior em `rotate-180` e metade inferior em `rotate-0`, integrada ao `useWakeLock`.
  - [ ] Controles touch-first (`>= 48x48px`, `touch-action: manipulation`) para `-1`, `+1`, `-5`, `+5`, delta transitorio acumulado e feedback haptico.
  - [ ] Tracker rapido de Floating Pitch, Action Points (AP iniciando em 1), dano do turno e botao "Resetar Turno".
  - [ ] Presets de vida (40 CC, 20 Blitz e vida customizada como 30 ou 15) disponiveis via modal com confirmacao.
  - [ ] Sorteador multi-touch "Quem Comeca?" (`FirstPlayerTouch`) com captura de dedos por `1.5s` e `touch-action: none`.
  - [ ] Botao discreto "Anotar Partida" navega direto ao formulario de novo matchup no Caderno de Oponentes.
  - [ ] Todos os componentes `< 200` linhas, UI em PT-BR e validacao limpa (`npm run typecheck`, `npm test -- --run`, `npm run build`).

---

## [x] DONE - TASK 05 - FabCardDex (GoAgain API + Cache IndexedDB) e DeckBuilder

- **Status:** DONE
- **Issue:** #4 (https://github.com/ainoolau/mana-e-dados/issues/4)
- **Tier:** Executor Principal (Flash / DeepSeek / Qwen-Coder)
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
- **Criterios de Aceitacao:**
  - [x] `src/domain/deckMath.ts` calcula curva de Pitch (1/2/3) e valida regras de deck FaB (Hero 1, Weapon/Equipment ate 11, Main Deck min 60 CC / 40 Blitz) com testes Vitest.
  - [x] `src/services/goAgainApi.ts` consulta `GET https://api.goagain.dev/v1/cards` com filtros (`name`, `class`, `pitch`, `legal_in`) e mantem cache offline no IndexedDB via `idb-keyval` com testes Vitest.
  - [x] `CardListItem` exibe nome, faixa visual + numero de pitch, custo, ataque, defesa, texto de regras e legalidade (`cc`, `blitz`, `ll`).
  - [x] `DeckBuilderPanel` permite criar, editar e salvar multiplos decks locais com exibicao automatica da curva de Pitch 1/2/3.
  - [x] Todos os componentes `< 200` linhas, zero `any` e validacao limpa (`npm run typecheck`, `npm test -- --run`, `npm run build`).

---

## [ ] TODO - TASK 06 - OpponentJournal (Caderno de Matchups) e DiceRoller

- **Status:** TODO
- **Issue:** #5 (https://github.com/ainoolau/mana-e-dados/issues/5)
- **Tier:** Executor Principal (UI) / Worker Local (stores e testes)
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
- **Criterios de Aceitacao:**
  - [ ] `useJournalStore` persiste oponentes (`id`, `name`, `mainHero?`, `generalNotes`, `accentColor`) e registros de matchup (`id`, `opponentId`, `date` ISO padrao hoje, `matchup`, `outcome`, `notes`) em `localStorage` com testes Vitest.
  - [ ] Ficha individual do oponente exibe campo editavel de Anotacoes Gerais, lista cronologica de confrontos e filtro rapido por matchup ou data.
  - [ ] Integracao com o atalho "Anotar Partida" da Mesa abre diretamente o formulario de novo matchup.
  - [ ] `diceEngine.ts` implementa `d4`, `d6`, `d8`, `d10`, `d12`, `d20`, `d100`, Normal, Vantagem (`2d20kh1`), Desvantagem (`2d20kl1`) e limite de 20 rolagens no historico com testes Vitest.
  - [ ] `DiceRoller` destaca 20 natural e 1 natural, usa controles `>= 48x48px` e feedback haptico.
  - [ ] Todos os componentes `< 200` linhas, zero `any` e validacao limpa (`npm run typecheck`, `npm test -- --run`, `npm run build`).

---

## [ ] TODO - TASK 07 - AboutModal, Azure SWA Config, GitHub Actions e Auditoria PWA Final

- **Status:** TODO
- **Issue:** #6 (https://github.com/ainoolau/mana-e-dados/issues/6)
- **Tier:** Orquestrador (Modelo Frontier)
- **Arquivos Alvo:**
  - `src/features/about/AboutModal.tsx`
  - `src/App.tsx`
  - `public/staticwebapp.config.json`
  - `public/icons/icon-192.svg`
  - `public/icons/icon-512.svg`
  - `vite.config.ts`
  - `.github/workflows/azure-static-web-apps.yml`
- **Criterios de Aceitacao:**
  - [ ] `AboutModal` acessivel pela versao do app exibe dedicatoria personalizada e alternador do tema alternativo "Modo Campanha a Dois".
  - [ ] `public/staticwebapp.config.json` configura `navigationFallback` para `/index.html` (excluindo `/assets/*`, `/*.js`, `/*.css`, `/sw.js`, `/manifest.webmanifest`) e headers `Cache-Control: no-cache, no-store, must-revalidate` para `/sw.js` e `/manifest.webmanifest`.
  - [ ] Manifesto PWA e icones configurados corretamente em `vite.config.ts` e `public/icons/`, gerando `dist/sw.js`, `dist/manifest.webmanifest` e `dist/staticwebapp.config.json`.
  - [ ] Workflow `.github/workflows/azure-static-web-apps.yml` configurado para validar e publicar no Azure SWA.
  - [ ] Auditoria final confirma zero `any`, componentes `< 200` linhas, zero emojis em `.md`, sem integracao GEM/tokens e validacao limpa (`npm run typecheck`, `npm test -- --run`, `npm run build`).
