---
name: boutique-web-design
description: Padroes de design editorial boutique anti-vibe-coding, regra rigorosa 60-30-10 de cores com multiplos temas femininos sofisticados, micro-interacoes com fisica de mola e qualidade PWA instalavel.
---

# Boutique Web Design & Motion Craft

Esta skill combate a aparencia generica de "vibe coding" e garante acabamento editorial, sofisticado, fluido e acolhedor no **Grimorio da Illy**.

## 1. Regra 60-30-10 Obrigatoria

Toda tela e todo tema do aplicativo deve obedecer a distribuicao cromatica **60-30-10**:
- **60% Base Dominante (`--bg-base`):** superficie escura rica e aveludada (nunca preto puro `#000000` nem cinza chapado sem matiz).
- **30% Superficies Secundarias e Tipografia (`--bg-surface`, `--bg-elevated`, `--text-primary`):** cartoes translucidos, paineis elevados e texto creme/perola de alto conforto visual.
- **10% Acento Luminoso (`--accent-primary`, `--accent-secondary`):** destaque exclusivo para aba ativa, botoes primarios, bordas sutis de selecao, foco de teclado e celebracoes.

### Paletas Disponiveis para a Usuaria Trocar Livremente
1. **Veludo Ameixa & Ouro Rose (`velvet-plum`):** 60% `#1A121F`, 30% `#2D1F36` / `#F7ECF0`, 10% `#E8A0BF` + `#E5C158`.
2. **Jardim Botanico Arcano (`arcane-garden`):** 60% `#121D1A`, 30% `#1E302A` / `#F5EFE6`, 10% `#E29578` + `#DFB76B`.
3. **Crepusculo Lavanda & Aurora (`twilight-aurora`):** 60% `#151426`, 30% `#252242` / `#F4F0FA`, 10% `#C792EA` + `#F2D08B` + brilho sutil `#64DFDF`.

## 2. Sinais Proibidos de Vibe Coding

- **Proibido** caixas empilhadas cinza-sobre-cinza sem atmosfera, sem profundidade nem personalidade.
- **Proibido** texto minusculo ilegitimo, alinhamentos tortos, icones desalinhados ou bordas grosserias de 2px em todos os cards.
- **Proibido** gradientes neon berrantes ou cores infantis saturadas sem contraste.
- **Obrigatorio:** usar camadas sutis (`backdrop-blur`, vinhetas graduais sobre arte de herois para garantir contraste >= 4.5:1 no texto, hairline borders `1px` com baixa opacidade e sombras suaves).

## 3. Coreografia de Animacoes (Com Proposito)

- Usar fisica de mola (`motion/react` com `MotionConfig reducedMotion="user"`) para dar vida tatil sem atrasar o uso em torneio:
  - **Vida:** pop elastico sutil e rapido (`stiffness: 420, damping: 28`) ao mudar numero, mais delta flutuante que sobe e desaparece suavemente.
  - **Toque nas zonas `-` / `+`:** pulso luminoso radial discreto na borda tocada.
  - **Navegacao inferior:** indicador ativo animado com `layoutId` deslizando suavemente entre as abas.
  - **Modais, bottom sheets e pilula de Pitch:** entrada fluida (`y: 24 -> 0`, `opacity: 0 -> 1`) com `AnimatePresence`.
  - **Troca de tema:** transicao suave de cores (`transition-colors duration-300`) dando sensacao de trocar o sleeve/capa do grimorio.
- Toda animacao interativa deve concluir em `150ms` a `280ms` para nunca parecer lenta.

## 4. Requisitos Obrigatorios de Instalacao PWA (Android & iOS)

- O manifesto **DEVE** incluir icones **`image/png` reais** nos tamanhos `192x192` e `512x512` (com entradas separadas para `purpose: "any"` e `purpose: "maskable"` — nunca depender apenas de `.svg`).
- Incluir `<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />` (`180x180` PNG) no `index.html`.
- Registrar explicitamente o Service Worker (`virtual:pwa-register`) na inicializacao da aplicacao e oferecer suporte discreto ao evento `beforeinstallprompt`.
