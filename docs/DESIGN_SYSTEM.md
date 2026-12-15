# Mana & Dados - Design System (Arcane Dark Tactile)

## 1. Direcao Estetica

A identidade visual **Arcane Dark Tactile** combina superficies escuras mate de alto conforto visual em ambientes de loja/evento com acentos dourados sobrios, verde-tomilho profundo e tipografia geometrica precisa. A interface deve parecer um instrumento de mesa solido e imediato — nunca um template generico de dashboard SaaS.

---

## 2. Tokens de Cor

Todos os tokens abaixo devem ser declarados em `src/index.css` dentro de `:root` e expostos via `@theme` do Tailwind CSS v4.

### Paleta Principal (Padrao)

| Token CSS | Valor Hex | Uso Semantico |
| :--- | :--- | :--- |
| `--bg-obsidian` | `#0E1116` | Fundo principal do app e da mesa 1v1 |
| `--bg-slate` | `#161B22` | Superficies de cards, barras de navegacao e paineis |
| `--bg-elevated` | `#21262D` | Botoes secundarios, inputs, modais e superficies elevadas |
| `--accent-gold` | `#D4AF37` | Destaque primario, foco de teclado, aba ativa, critico natural |
| `--accent-thyme` | `#1B4332` | Acoes positivas primarias, botoes de confirmacao e vitorias |
| `--accent-thyme-hover` | `#2D6A4F` | Estado hover/ativo para controles em verde-tomilho |
| `--text-cashmere` | `#ECE0C8` | Texto primario, numeros de vida e titulos |
| `--text-muted` | `#8B949E` | Rotulos secundarios, placeholders e metadados |

### Cores Semanticas de Flesh and Blood e Combate

| Token CSS | Valor Hex | Uso Semantico |
| :--- | :--- | :--- |
| `--pitch-red` | `#E63946` | Pitch 1 (Vermelho), perda de vida, derrota (`loss`), falha critica (`1` nat) |
| `--pitch-yellow` | `#F4A261` | Pitch 2 (Amarelo), alertas de validacao de deck, modo treino (`practice`) |
| `--pitch-blue` | `#457B9D` | Pitch 3 (Azul), recursos magicos, seletores de dados |
| `--heal-teal` | `#2A9D8F` | Cura / ganho de vida, vitoria (`win`), confirmacao de salvamento |

### Tema Alternativo: Modo Campanha a Dois (`[data-theme="duo-campaign"]`)

Ativado no `AboutModal` para oferecer uma leitura mais quente e intimista em partidas casuais a dois, mantendo contraste WCAG AA:

| Token CSS | Valor Hex | Ajuste |
| :--- | :--- | :--- |
| `--bg-obsidian` | `#141016` | Fundo ametista-carvao quente |
| `--bg-slate` | `#1E1721` | Paineis quentes profundos |
| `--bg-elevated` | `#2B2130` | Superficies elevadas suaves |
| `--accent-gold` | `#E5C158` | Ouro champanhe quente |
| `--accent-thyme` | `#2B4C3F` | Verde musgo suave |
| `--accent-thyme-hover` | `#3B6856` | Estado hover/ativo |
| `--text-cashmere` | `#F4E9D8` | Creme quente de alta legibilidade |

### Bordas e Sombras Tateis
- Borda sutil padrao: `1px solid rgba(236, 224, 200, 0.10)`
- Borda de destaque / ativo: `1px solid rgba(212, 175, 55, 0.45)`
- Profundidade tatil em botoes de mesa: `box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 2px 6px rgba(0, 0, 0, 0.35)`

---

## 3. Tipografia

Carregar `Space Grotesk` (pesos `500`, `600`, `700`) e `Inter` (pesos `400`, `500`, `600`) com fallback de sistema para resiliencia offline.

| Papel | Familia | Tamanho / Peso | Regras |
| :--- | :--- | :--- | :--- |
| Contador de Vida Principal | `Space Grotesk` | `clamp(3.75rem, 15vw, 5.5rem)` / `700` | `tabular-nums`, `leading-none`, `tracking-tight` |
| Pitch / AP / Resultado de Dado | `Space Grotesk` | `1.5rem` a `2.5rem` / `700` | `tabular-nums`, `leading-none` |
| Titulos de Tela e Secao | `Space Grotesk` | `1.125rem` a `1.375rem` / `600` | `tracking-tight` |
| Corpo (Cartas, Decks, Diario) | `Inter` | `0.875rem` a `1rem` / `400-500` | `leading-relaxed` para blocos de texto |
| Badges, Labels e Tabs | `Inter` | `0.75rem` / `500-600` | `tracking-wide` quando em caixa alta |

---

## 4. Espacamento, Layout e Ergonomia Mobile

### Escala de Espacamento
Grade estrita de `4px`: `4px`, `8px`, `12px`, `16px`, `20px`, `24px`, `32px`, `48px`.

### Alvos de Toque e Gestos
- **Tamanho minimo de toque:** `48x48px` (`min-h-12 min-w-12`) para todos os botoes primarios e controles da mesa.
- **Prevencao de zoom/scroll acidental:** `touch-action: manipulation` em botoes; `touch-action: none` na superficie multi-touch de `FirstPlayerTouch`.
- **Viewport travado na Mesa:** container raiz em `h-[100dvh] w-full overflow-hidden overscroll-none`.
- **Navegacao Inferior:** altura base de `64px` (`h-16`) acrescida de `env(safe-area-inset-bottom)`, fixa na base do shell com 4 abas:
  1. **Mesa**
  2. **Cartas & Decks**
  3. **Anotacoes**
  4. **Dados**

---

## 5. Padroes de Componentes

- **Faixa de Pitch em Cartas:** barra lateral ou superior de `4px` colorida com `--pitch-red`, `--pitch-yellow` ou `--pitch-blue` acompanhada de indicador numerico (`1`, `2`, `3`) para nao depender apenas de cor (daltonismo).
- **Badges de Resultado de Matchup:**
  - `win` ("Vitoria"): fundo translúcido de `--heal-teal` com texto claro de alto contraste.
  - `loss` ("Derrota"): fundo translúcido de `--pitch-red` com texto claro.
  - `practice` ("Treino"): fundo translúcido de `--pitch-yellow` com texto escuro ou contraste >= 4.5:1.
- **Estados Vazios (Empty States):** objetivos e uteis, sempre com chamada de acao primaria clara (ex.: "Adicionar primeiro oponente", "Criar novo deck").
- **Foco e Movimento Reduzido:** `:focus-visible` com anel de `2px solid var(--accent-gold)` e `outline-offset: 2px`; respeitar `@media (prefers-reduced-motion: reduce)`.
