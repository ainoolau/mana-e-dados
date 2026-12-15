---
name: ui-interaction-patterns
description: Padroes de interacao tatil mobile-first para mesa de jogo, incluindo hierarquia tipografica, alvos de toque >= 48px e viewport travado em 100dvh.
---

# UI Interaction Patterns

Esta skill estabelece os padroes de ergonomia, tipografia e resposta tatil para uso prolongado do **Mana & Dados** em smartphones durante partidas presenciais.

## 1. Hierarquia Tipografica

- **Display e Numeros (`Space Grotesk`):**
  - Usada nos contadores de vida, Floating Pitch, Action Points (AP), resultados de dados e titulos de secao.
  - Todo elemento numerico dinamico deve aplicar `font-variant-numeric: tabular-nums` (`tabular-nums`) para evitar saltos horizontais quando os digitos mudam.
- **Leitura e Dados Estruturados (`Inter`):**
  - Usada em texto de cartas, listas de deck, anotações de matchups, formularios e navegacao.
  - Manter altura de linha confortavel (`leading-relaxed` em textos de regras e diarios) e tamanho minimo de `14px` (`text-sm`) para corpo de leitura; `12px` (`text-xs`) apenas para badges e metadados secundarios.

## 2. Alvos de Toque (Touch-First)

- Todo controle interativo primario ou frequente (botoes de vida `-1`, `+1`, `-5`, `+5`, Pitch, AP, reset de turno, seletores de dado, abas da navegacao inferior) deve ter area de toque minima de **`48x48px`** (`min-h-12 min-w-12`).
- Espacamento minimo entre controles criticos adjacentes: `8px` (`gap-2`) para reduzir toques acidentais sob pressao de relogio de torneio.
- Acoes destrutivas (ex.: resetar partida, excluir deck ou excluir oponente/registro) devem exigir confirmacao explicita ou passo de seguranca visivel.

## 3. Prevencao de Gestos Acidentais e Viewport `100dvh`

- Aplicar `touch-action: manipulation` em botoes e zonas de toque repetitivo para eliminar atraso de clique e impedir zoom por toque duplo (double-tap zoom) em iOS e Android.
- Na tela de mesa (`FabLifeCounter`), travar a altura exatamente em `100dvh` (`h-[100dvh]`), com `overflow-hidden`, `overscroll-behavior: none` e `select-none`, garantindo que a tela nunca deslize nem selecione texto durante toques rapidos.
- Na tela de sorteio multi-touch (`FirstPlayerTouch`), aplicar `touch-action: none` exclusivamente na superficie de captura de dedos para rastrear multiplos `PointerEvent` simultaneos sem scroll ou gesto do navegador.
- Nas abas com conteudo rolavel (Cartas & Decks, Anotacoes, Dados), manter o shell em `h-[100dvh]` com scroll isolado no container interno (`overflow-y-auto overscroll-contain`) e preenchimento inferior seguro (`pb-[calc(4.5rem+env(safe-area-inset-bottom))]`) para nada ficar oculto sob a barra de navegacao.

## 4. Feedback Tatil e Visual Imediato

- Toda mudanca de contador ou rolagem de dado deve responder no mesmo frame com transicao curta de escala (`active:scale-95`, duracao `<= 120ms`) e feedback haptico via Vibration API (`navigator.vibrate(15)`) encapsulado em helper seguro que ignora navegadores sem suporte.
- Exibir delta transitorio acumulado (ex.: `-3`, `+2`) junto ao contador de vida por um curto intervalo (ex.: `1.5s`) para que ambos os jogadores confirmem o ajuste feito em sequencia rapida.
- Na tela 1v1 dividida, a metade superior (oponente) deve estar rotacionada `180deg` (`rotate-180`) para leitura natural do outro lado da mesa, enquanto a metade inferior (jogadora) permanece em `rotate-0`.
