---
name: fab-tabletop-ux
description: Validacao de experiencia do usuario real para mesas de Flesh and Blood TCG 1v1, eliminando poluicao visual e priorizando arte de heroi, historico de vida, relogio de rodada e fluxo direto para o diario de matchups.
---

# Flesh and Blood Tabletop UX

Esta skill define as regras de experiencia do usuario (UX) validadas para uso real em partidas presenciais de **Flesh and Blood TCG** (Armory, Blitz, Classic Constructed e partidas casuais).

## 1. Principio da Mesa Limpa (Zero Calculadora Poluida)

- Em mesa real de Flesh and Blood, o smartphone fica posicionado entre dois jogadores sob iluminacao variavel e ritmo rapido de combate.
- **Proibido** fixar grades de 8 a 12 botoes de Floating Pitch, AP e Dano permanentemente sobre ambos os lados da tela. Isso gera poluicao visual, toques acidentais e sacrifica a legibilidade da vida.
- **Hierarquia obrigatoria na mesa 1v1:**
  1. **Foco primario (80% da atencao):** Arte do Heroi em fundo suave + numero de vida gigante com alto contraste e `tabular-nums`.
  2. **Interacao direta por zona:** tocar na metade esquerda do painel subtrai `1` (`-1`), tocar na metade direita soma `1` (`+1`); segurar (long-press ~380ms) aplica incremento rapido (`-5` / `+5`) com feedback haptico distinto. Indicadores `-` e `+` permanecem sutis nas bordas laterais sem caixas pesadas cobrindo a arte.
  3. **Delta transitorio:** exibir o acumulado recente (`-4`, `+2`) flutuando proximo a vida por `1.8s` para confirmacao visual dos dois jogadores antes de consolidar no historico.

## 2. Recursos Realmente Uteis no Flesh and Blood

### Essenciais (Barra Central Enxuta e Conformidade TRP)
- **Relogio da Rodada (`RoundTimer`):** `55:00` para **Adult** (Classic Constructed e afins) e `35:00` para **Young** (Silver Age, Blitz e afins), com visibilidade dupla (ambos os lados da mesa), toque unico para iniciar/pausar e reset nas configuracoes.
- **Historico de Vida (`LifeHistoryModal`):** registro cronologico lado a lado das mudancas consolidadas de vida (`40 -> 36 -> 31 -> 22`), essencial para conferir dano com o oponente ou juiz. O botao **"Anotar e Salvar no Diario"** so aparece apos a partida encerrada (conformidade TRP).
- **Troca de Herois (`HeroPickerModal`):** modal dedicado (`92dvh`) com os 2 jogadores no topo, busca + botao `Pronto` e grade ampla de 3 colunas filtrada pelo formato ativo (`Adult` ou `Young`), aplicando sempre a vida oficial do heroi (sem vida customizada).
- **Quem Comeca (`FirstPlayerTouch`):** sorteio multi-touch rapido para definir quem escolhe ir primeiro ou segundo.
- **Zero Note Taking Durante a Partida (TRP):** proibido exibir botoes de anotacao, contador de turnos ou "Passar Turno" durante o combate ativo. O atalho **"Anotar Partida no Diario"** permanece exclusivamente na tela de fim de partida (`VictoryOverlay`) e no historico pos-jogo.

### Divulgacao Progressiva (Opcional sob Demanda)
- **Floating Pitch & Action Points (AP):** acessiveis por um botao discreto (ex.: icone de gema/faisca no canto do painel do jogador) que expande uma pilula flutuante translucida apenas nos turnos de combo em que a jogadora precisar contar recursos. Quando fechada, a tela permanece limpa.
- **Dano do Turno manual:** removido da tela principal por ser redundante com o delta transitorio e o Historico de Vida.

## 3. Fluxo Conectado Mesa -> Diario -> Cartas

- A troca de contexto entre jogar e estudar deve ser sem atrito:
  - **Antes do jogo:** selecionar oponente + herois na mesa (1 toque na pilula do oponente/heroi).
  - **Durante o jogo:** tela limpa, tela sempre acesa (`WakeLock`), sem scroll acidental (`100dvh`), animacoes fluidas a cada mudanca de vida.
  - **Fim do jogo:** tocar em *"Anotar Partida"* ou *"Salvar no Diario"* no Historico leva a jogadora direto ao registro daquela pessoa especifica com tudo pre-preenchido.
