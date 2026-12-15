---
name: frontend-ui-engineering
description: Padroes rigorosos de engenharia de interface para o PWA Mana e Dados, proibindo layouts genericos de IA e impondo tokens semanticos, escala fixa, modularidade e acessibilidade.
---

# Frontend UI Engineering

Esta skill define as regras de arquitetura visual e estrutural para todos os componentes React do projeto **Mana & Dados**.

## 1. Proibicao de Layouts Genericos de IA

- Nunca gerar interfaces com estetica generica de SaaS (gradientes roxo/azul arbitrarios, cards flutuantes excessivos com glow neon difuso, hero banners decorativos ou espacamentos inflados).
- Toda tela deve refletir a estetica **Arcane Dark Tactile** definida em `docs/DESIGN_SYSTEM.md`: superficies escuras mate (`obsidian`, `slate`, `elevated`), acentos metalicos discretos (`gold`), contraste calmo (`thyme`, `cashmere`) e hierarquia voltada para uso real em mesa de jogo.
- Evitar elementos puramente decorativos que roubam area util em telas mobile de `360px` a `430px` de largura.

## 2. Uso Estrito de Tokens Semanticos

- Nunca espalhar valores hexadecimais arbitrarios (ex.: `#123456` ou classes Tailwind desconectadas da paleta como `bg-indigo-500`) diretamente em componentes TSX.
- Todos os estilos devem referenciar os tokens definidos em `src/index.css` (`@theme` / custom properties CSS):
  - Superficies: `--bg-obsidian`, `--bg-slate`, `--bg-elevated`
  - Acentos: `--accent-gold`, `--accent-thyme`, `--accent-thyme-hover`
  - Texto: `--text-cashmere`, `--text-muted`
  - Semantica FaB e dados: `--pitch-red`, `--pitch-yellow`, `--pitch-blue`, `--heal-teal`
- Bordas devem usar opacidade sutil derivada de `--text-cashmere` ou `--accent-gold` para manter separacao tatil sem ruido visual.

## 3. Escala de Espacamento Fixa

- Utilizar estritamente multiplos da grade de `4px`: `4px` (`1`), `8px` (`2`), `12px` (`3`), `16px` (`4`), `20px` (`5`), `24px` (`6`), `32px` (`8`), `48px` (`12`).
- Evitar valores arbitrarios como `p-[13px]` ou `gap-[7px]`, exceto quando necessarios para alinhar safe areas de sistema operacional (`env(safe-area-inset-*)`).

## 4. Modularidade e Limite de Tamanho de Componentes

- Nenhum componente React (`.tsx`) deve ultrapassar **200 linhas**.
- Ao aproximar-se de 160-180 linhas, extrair subcomponentes coesos, hooks customizados (`src/hooks/`) ou funcoes puras de dominio (`src/utils/` ou `src/domain/`).
- Separar estritamente:
  - Logica de negocio e calculos puros (testaveis via Vitest sem DOM).
  - Estado persistido (stores Zustand em `src/stores/`).
  - Apresentacao e interacao (componentes em `src/components/` e `src/features/`).
- Respeitar TypeScript Strict Mode (`noImplicitAny: true`, zero `any`, zero `@ts-ignore`).

## 5. Acessibilidade e Contraste

- Manter contraste minimo WCAG AA: `>= 4.5:1` para texto normal e `>= 3:1` para texto grande (`>= 18px` bold ou `>= 24px` normal) e controles graficos.
- Todo botao composto apenas por icone deve conter `aria-label` descritivo em Portugues (PT-BR).
- Garantir navegacao por teclado com estilos visiveis de `:focus-visible` usando `--accent-gold`.
- Respeitar `prefers-reduced-motion: reduce` para desabilitar transicoes e animacoes nao essenciais.
- Usar elementos semanticos (`main`, `nav`, `section`, `button`, `dialog`, `form`, `label`) em vez de `div` clicaveis.
