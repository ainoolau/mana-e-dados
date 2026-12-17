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

## [x] DONE - TASK 06 - OpponentJournal (Caderno de Matchups) e DiceRoller

- **Status:** DONE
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
  - [x] `useJournalStore` persiste oponentes (`id`, `name`, `mainHero?`, `generalNotes`, `accentColor`) e registros de matchup (`id`, `opponentId`, `date` ISO padrao hoje, `matchup`, `outcome`, `notes`) em `localStorage` com testes Vitest.
  - [x] Ficha individual do oponente exibe campo editavel de Anotacoes Gerais, lista cronologica de confrontos e filtro rapido por matchup ou data.
  - [x] Integracao com o atalho "Anotar Partida" da Mesa abre diretamente o formulario de novo matchup.
  - [x] `diceEngine.ts` implementa `d4`, `d6`, `d8`, `d10`, `d12`, `d20`, `d100`, Normal, Vantagem (`2d20kh1`), Desvantagem (`2d20kl1`) e limite de 20 rolagens no historico com testes Vitest.
  - [x] `DiceRoller` destaca 20 natural e 1 natural, usa controles `>= 48x48px` e feedback haptico.
  - [x] Todos os componentes `< 200` linhas, zero `any` e validacao limpa (`npm run typecheck`, `npm test -- --run`, `npm run build`).

---

## [x] DONE - TASK 07 - AboutModal, Azure SWA Config, GitHub Actions e Auditoria PWA Final

- **Status:** DONE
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
  - [x] `AboutModal` acessivel pela versao do app exibe dedicatoria personalizada e alternador do tema alternativo "Modo Campanha a Dois".
  - [x] `public/staticwebapp.config.json` configura `navigationFallback` para `/index.html` (excluindo `/assets/*`, `/*.js`, `/*.css`, `/sw.js`, `/manifest.webmanifest`) e headers `Cache-Control: no-cache, no-store, must-revalidate` para `/sw.js` e `/manifest.webmanifest`.
  - [x] Manifesto PWA e icones configurados corretamente em `vite.config.ts` e `public/icons/`, gerando `dist/sw.js`, `dist/manifest.webmanifest` e `dist/staticwebapp.config.json`.
  - [x] Workflow `.github/workflows/azure-static-web-apps.yml` configurado para validar e publicar no Azure SWA.
  - [x] Auditoria final confirma zero `any`, componentes `< 200` linhas, zero emojis em `.md`, sem integracao GEM/tokens e validacao limpa (`npm run typecheck`, `npm test -- --run`, `npm run build`).

---

## [ ] TODO - TASK 08 - Mesa V3: Contador de Turnos, Tempo por Turno, Visao Dupla e Sorteio Integrado

- **Status:** TODO
- **Issue:** #7 (https://github.com/ainoolau/mana-e-dados/issues/7)
- **Tier:** Executor Principal (Flash / DeepSeek / Qwen-Coder)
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
- **Criterios de Aceitacao:**
  - [ ] Contador de turno (`turnNumber`, `activeSeat`, `turnLogs`) gerenciado na store e funcoes puras com testes Vitest.
  - [ ] Botao principal do painel na mesa exibe e controla o turno (em vez de `Pitch` fixo), com opcao de ativar Floating Pitch/AP nas configuracoes da mesa.
  - [ ] Ambos os jogadores (incluindo o topo `rotate-180`) conseguem ler o tempo da partida, o numero do turno atual e o tempo do turno em andamento.
  - [ ] Ao concluir o sorteio em `FirstPlayerTouch`, o vencedor pode escolher "Ir 1o" ou "Ir 2o", definindo automaticamente o jogador ativo do Turno 1.
  - [ ] `LifeHistoryModal` exibe o historico agrupado por turno com duracao de cada turno e envia esse resumo ao Diario ao clicar em "Anotar".
  - [ ] Zero `any`, todos os componentes `< 200` linhas e validacao limpa (`npm run typecheck`, `npm test -- --run`, `npm run build`).

---

## [ ] TODO - TASK 09 - Sideboard no DeckBuilder, Minha Colecao e Cartas Faltantes

- **Status:** TODO
- **Issue:** #8 (https://github.com/ainoolau/mana-e-dados/issues/8)
- **Tier:** Executor Principal (Flash / DeepSeek / Qwen-Coder)
- **Criterios de Aceitacao:**
  - [ ] `FabDeck` suporta a 4a secao `sideboard` com adicao, remocao e contagem total de cartas do deck.
  - [ ] `useCollectionStore` persiste localmente a quantidade possuida de cada carta, com marcacao rapida direto no deck (`Tenho X/Y`) e na aba Minha Colecao.
  - [ ] `collectionMath.ts` calcula progresso de completude e lista exata de cartas faltantes (com cor/pitch) com testes Vitest.
  - [ ] `DeckMissingPanel` exibe resumo de cartas faltantes e botao para copiar a lista de compras.
  - [ ] Zero `any`, todos os componentes `< 200` linhas e validacao limpa (`npm run typecheck`, `npm test -- --run`, `npm run build`).

---

## [x] DONE - TASK 10 - Importador de Decks do Fabrary (Link + Texto) e Guia de Deck

- **Status:** DONE
- **Issue:** #9 (https://github.com/ainoolau/mana-e-dados/issues/9)
- **Tier:** Executor Principal (Flash / DeepSeek / Qwen-Coder)
- **Criterios de Aceitacao:**
  - [x] `fabraryParser.ts` interpreta listas de texto do Fabrary (Hero, Equipment, Main Deck, Sideboard/Inventory e Pitch `(1)/(2)/(3)`) com testes Vitest.
  - [x] Funcao serverless `api/import-fabrary.ts` valida estritamente URLs `https://fabrary.net/decks/<id>`, aplica rate limit por IP e extrai metadados/cartas publicas com fallback seguro para texto.
  - [x] `ImportDeckModal` permite colar o link do Fabrary ou o texto exportado e cria o deck completo resolvendo cartas e artes na GoAgain API.
  - [x] Cada deck armazena `sourceUrl` (link Fabrary) e `guideNotes` (guia de matchups/sideboard) acessiveis em `DeckGuidePanel`.
  - [x] Zero `any`, todos os componentes `< 200` linhas e validacao limpa (`npm run typecheck`, `npm test -- --run`, `npm run build`).

---

## [x] DONE - TASK 11 - Login, Cloud Sync, Seguranca RLS (Supabase) e Modo VIP vs Grimorio FaB

- **Status:** DONE
- **Issue:** #10 (https://github.com/ainoolau/mana-e-dados/issues/10)
- **Tier:** Orquestrador (Modelo Frontier)
- **Criterios de Aceitacao:**
  - [x] Schema SQL em `supabase/schema.sql` define tabelas (`profiles`, `decks`, `collection_items`, `opponents`, `matchup_entries`) com Row Level Security (`auth.uid() = user_id`) habilitado em todas.
  - [x] Login opcional (Google / Email) preserva 100% do modo convidado offline e sincroniza dados em nuvem por usuario autenticado.
  - [x] Modo Publico exibe **Grimorio FaB** (sem dedicatoria/easter egg e usando nome do usuario na mesa); Modo VIP ativa **Grimorio da Illy**, dedicatoria e brasao interativo da Tucana exclusivamente para a conta/chave VIP dela.
  - [x] Zero segredos expostos no repositorio, zero `any`, componentes `< 200` linhas e validacao limpa.

---

## [x] DONE - TASK 12 - Valor Total do Deck e Faltantes via Precos TCGplayer (Serverless + Cache 24h)

- **Status:** DONE
- **Issue:** #11 (https://github.com/ainoolau/mana-e-dados/issues/11)
- **Tier:** Orquestrador (Modelo Frontier)
- **Criterios de Aceitacao:**
  - [x] Endpoint `api/card-prices.ts` consulta agregador de precos TCGplayer (USD) com rate limit por usuario/IP e cache compartilhado de 24h.
  - [x] `deckPricing.ts` calcula valor total do deck e valor estimado apenas das cartas faltantes (descontando `useCollectionStore`) com testes Vitest.
  - [x] `DeckValueCard` exibe valor total (US$), quanto falta gastar e mantem atalhos para LigaFAB (R$) e TCGplayer.
  - [x] Zero `any`, componentes `< 200` linhas e validacao limpa (`npm run typecheck`, `npm test -- --run`, `npm run build`).

---

## [x] DONE - TASK 13 - Ativar Login via Google OAuth (Google Cloud + Supabase + Vercel)

- **Status:** DONE
- **Issue:** #12 (https://github.com/ainoolau/mana-e-dados/issues/12)
- **Tier:** Orquestrador / Configuracao de Provedor
- **Criterios de Aceitacao:**
  - [x] OAuth 2.0 Client ID criado no Google Cloud Console com redirect URI `https://tndclyzmlrhaiquysrok.supabase.co/auth/v1/callback`.
  - [x] Provedor Google ativado em Supabase -> Authentication -> Providers -> Google com Client ID e Client Secret.
  - [x] Site URL (`https://mana-e-dados.vercel.app`) e Redirect URLs configuradas no Supabase Auth.
  - [x] Variavel `VITE_ENABLE_GOOGLE_AUTH=true` cadastrada na Vercel e redeploy realizado.
  - [x] Login via Google validado mantendo isolamento RLS e deteccao automatica do Modo VIP da Illy.

---

## [ ] TODO - TASK 14 - Importacao Direta por Link do Fabrary (via `FABRARY_API_KEY`)

- **Status:** TODO
- **Tier:** Executor Principal
- **Pre-requisito externo:** Solicitar uma `x-api-key` oficial de parceiro comunitario junto ao criador do Fabrary (Discord oficial: `https://discord.gg/dQ9byw6YEc` ou `https://fabrary.net`).
- **Criterios de Aceitacao:**
  - [ ] Variavel `FABRARY_API_KEY` cadastrada somente no servidor da Vercel (nunca com prefixo `VITE_`).
  - [ ] Endpoint `api/import-fabrary.ts` consulta a API oficial do Fabrary quando `FABRARY_API_KEY` estiver configurada e retorna a lista completa de cartas (Heroi, Equipamentos, Main Deck e Sideboard/Inventory), mantendo fallback seguro para `Export -> Text` quando ausente.
  - [ ] `ImportDeckModal` permite importar o deck inteiro em 1 clique colando apenas o link `https://fabrary.net/decks/<id>`.
  - [ ] Testes unitarios em `src/apiImportFabrary.test.ts` cobrem sucesso com chave, fallback sem chave e erros HTTP.

---

## [ ] TODO - TASK 15 - Preparacao Open Source para a Comunidade FaB (Backup JSON, White-Label, CI e Limpeza)

- **Status:** TODO
- **Tier:** Orquestrador / Comunidade
- **Escopo:** Deixar o repositorio 100% pronto para ser tornado publico no GitHub para a comunidade de Flesh and Blood (com uso zero-config sem banco ou self-host com Supabase proprio).
- **Criterios de Aceitacao:**
  - [ ] Exportar / Importar Backup em arquivo `.json` (decks, colecao e diario) para uso 100% offline sem conta/banco.
  - [ ] Decidir e aplicar politica do Modo VIP / dedicatoria no repo publico (mover para env vars/banco ou manter como historia do projeto).
  - [ ] Remover `project_ref` especifico de arquivos versionados (`supabase/config.toml` e docs), mantendo placeholders claros.
  - [ ] Centralizar nome do app, descricao e paletas padrao em `src/config/appConfig.ts` (facil personalizacao white-label).
  - [ ] Adicionar workflow de CI (`.github/workflows/ci.yml`) rodando `npm run check` em todo PR, templates de Issue/PR e botao "Deploy with Vercel" no `README.md`.
  - [ ] Avaliar suporte a idiomas PT-BR / EN para alcance internacional.

---

## [x] DONE - TASK 16 - Conformidade Competitiva FaB (TRP), Timers Adult/Young e Seletor de Herois 3 Colunas

- **Status:** DONE
- **Tier:** Orquestrador / Comunidade FaB
- **Escopo:** Ajustes na mesa 1v1 a partir dos feedbacks da comunidade de Flesh and Blood (conformidade TRP, timers oficiais, troca automatica de herois e seletor ampliado).
- **Criterios de Aceitacao:**
  - [x] Modos de mesa renomeados para **Young** (`35:00`) e **Adult** (`55:00`), com migracao segura de estado persistido (`blitz` -> `young`, `cc`/`custom` -> `adult`).
  - [x] Removida vida customizada e botao "Aplicar Vida"; cada heroi aplica sempre sua vida oficial.
  - [x] Trocar entre Young e Adult seleciona automaticamente herois equivalentes do formato e filtra o seletor de herois.
  - [x] Novo `HeroPickerModal` (`92dvh`) sem titulo, abas ou filtros extras, exibindo apenas os 2 jogadores no topo, busca + `Pronto` e grade de 3 colunas mantendo o modal aberto ate finalizar.
  - [x] Removido botao "Anotar" durante a partida ativa (`CenterControlsBar` e `LifeHistoryModal` em jogo), preservando "Anotar Partida no Diario" apenas ao finalizar a partida.
  - [x] Removido contador de turnos, tempo de turno e botao "Passar Turno", mantendo relogio duplo da rodada e historico cronologico de vida.
  - [x] Linha do tempo silenciosa de vida + duracao da partida pre-preenchida no Diario pos-partida, com opcao persistida para desabilitar o pre-preenchimento.
  - [x] E-mail de suporte (`hazeldp.dev@gmail.com`) adicionado na tela de login/conta, no modal Sobre e em `public/privacidade.html` (conformidade LGPD).
  - [x] Zero `any`, componentes `< 200` linhas, testes Vitest atualizados e `npm run check` limpo.
