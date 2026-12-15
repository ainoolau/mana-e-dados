# Mana & Dados - Estrategia de Roteamento de Modelos

Este documento define qual perfil de modelo deve executar cada tipo de tarefa no fluxo **Spec-Driven Development (SDD)** do projeto, equilibrando velocidade, custo e precisao arquitetural.

---

## 1. Tiers de Modelo

### Tier 1: Orquestrador (Modelo Frontier)
- **Perfil:** Raciocinio profundo, revisao arquitetural e integracao ponta a ponta.
- **Responsabilidades:**
  - Definicao da especificacao SDD, skills e contratos de dominio.
  - Integracao PWA (`vite-plugin-pwa`, Workbox) e configuracao de deploy Azure Static Web Apps (`staticwebapp.config.json` e GitHub Actions).
  - Auditoria final de qualidade, acessibilidade, strict TypeScript e revisao de riscos.

### Tier 2: Executor Principal (Modelo Rapido - Flash / DeepSeek / Qwen-Coder)
- **Perfil:** Alta velocidade de geracao de codigo React/TypeScript com boa aderencia a tokens visuais e componentes modulares.
- **Responsabilidades:**
  - Implementacao de telas complexas e interativas: `FabLifeCounter`, `FirstPlayerTouch`, `FabCardDex`, `DeckBuilder`, `OpponentJournal` e `DiceRoller`.
  - Integracao de servicos HTTP (`api.goagain.dev`) com cache IndexedDB (`idb-keyval`).
  - Composicao do layout shell `100dvh` e navegacao inferior.

### Tier 3: Worker Local (Modelo Local leve / Flash-Lite)
- **Perfil:** Execucao rapida, baixo custo e foco em contratos bem delimitados.
- **Responsabilidades:**
  - Definicao de tipos TypeScript estritos (`src/types/*.ts`).
  - Implementacao de funcoes puras de dominio e stores Zustand (`src/domain/`, `src/stores/`).
  - Criacao e manutencao de testes unitarios em Vitest (`*.test.ts`).
  - Arquivos declarativos de configuracao (`public/staticwebapp.config.json`, fixtures e mocks de teste).

---

## 2. Matriz de Alocacao por Task

| Task | Escopo | Tier Recomendado | Validacao Obrigatoria |
| :--- | :--- | :--- | :--- |
| `TASK 01` | Skills, Documentacao SDD e Scaffold Vite/React/Tailwind v4 | Orquestrador (Frontier) | `npm run typecheck && npm run build && npm test -- --run` |
| `TASK 02` | Design Tokens (`src/index.css`), Layout Shell `100dvh` e Bottom Nav | Executor Principal (Flash / DeepSeek / Qwen-Coder) | `npm run typecheck && npm test -- --run` |
| `TASK 03` | Tipos FaB/Journal, `useFabGameStore`, `useWakeLock` e testes Vitest | Worker Local (Local leve / Flash-Lite) | `npm run typecheck && npm test -- --run` |
| `TASK 04` | UI `FabLifeCounter` 1v1 (`rotate-180`), Pitch/AP, `FirstPlayerTouch` e atalho Anotar Partida | Executor Principal (Flash / DeepSeek / Qwen-Coder) | `npm run typecheck && npm test -- --run` |
| `TASK 05` | `FabCardDex` (`api.goagain.dev` + cache IndexedDB) e `DeckBuilder` com curva de Pitch | Executor Principal (Flash / DeepSeek / Qwen-Coder) | `npm run typecheck && npm test -- --run` |
| `TASK 06` | `useJournalStore` + `OpponentJournal` + `DiceRoller` + testes Vitest | Executor Principal (UI) / Worker Local (stores e testes) | `npm run typecheck && npm test -- --run` |
| `TASK 07` | `AboutModal`, `staticwebapp.config.json`, workflow Azure SWA e auditoria PWA final | Orquestrador (Frontier) | `npm run typecheck && npm test -- --run && npm run build` |

---

## 3. Regras de Contexto Minimo e Escalonamento

1. **Leitura Minima Obrigatoria:** cada task deve ler apenas os arquivos listados em seu bloco no `docs/PROMPTS_HARNESS.md`, evitando contaminacao de contexto.
2. **Escalonamento para Tier Superior:** se um modelo de Tier 3 ou Tier 2 falhar em duas tentativas consecutivas no `npm run typecheck` ou em regras de dominio de Flesh and Blood / PWA, escalar imediatamente para o Tier 1 (Orquestrador).
3. **Gate Unico de Saida:** nenhuma task e considerada concluida sem aprovacao limpa de `npm run typecheck` e `npm test -- --run`.
