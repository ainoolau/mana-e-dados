# Grimorio FaB (Mana & Dados)

PWA gratuito, open-source e **100% sem anuncios** feito para a comunidade de **Flesh and Blood TCG**.

Funciona totalmente offline no celular (instalavel na tela inicial no Android e iOS) e oferece sincronizacao opcional em nuvem via Supabase (e-mail/senha ou Google) com isolamento total por usuario (RLS).

- **Producao:** https://mana-e-dados.vercel.app
- **Politica de Privacidade:** https://mana-e-dados.vercel.app/privacidade.html

---

## Recursos

- **Mesa 1v1 (Contador de Vida):**
  - Classic Constructed (40), Blitz (20) e vida customizada (30, 15, etc.).
  - Arte oficial do heroi em ambos os lados (topo rotacionado em 180 graus para o oponente).
  - Toque rapido (`-1` / `+1`), toque longo (`-5` / `+5`), delta transitorio e historico de vida por turno.
  - Relogio de rodada (50 min CC / 30 min Blitz), contador e cronometro de turno, turnos extras de tempo esgotado, sorteio multi-touch de quem comeca e Screen Wake Lock.
  - Pilula opcional de Floating Pitch e Action Points (AP) sob demanda para manter a mesa limpa.
- **Cartas, Decks, Colecao e Precos:**
  - Busca completa na **GoAgain FaB API** com cache offline no IndexedDB.
  - Deckbuilder com Heroi, Armas/Equipamentos, Main Deck, Sideboard, curva de Pitch (1/2/3) e guia de matchups.
  - Importacao de decks do **Fabrary** (leitura de metadados pelo link + lista Export -> Text).
  - Controle de **Minha Colecao**, lista de cartas faltantes copiavel para compras e calculo automatico de valor do deck e quanto falta gastar (precos diarios TCGplayer em US$ + estimativa em R$).
- **Caderno de Oponentes (Diario de Matchups):**
  - Fichas por oponente com heroi principal, anotacoes gerais e historico de confrontos (Vitoria / Derrota / Treino).
  - Integracao direta da Mesa ("Anotar") levando herois, oponente e resumo da partida pre-preenchidos.
- **Dados de RPG:** d4, d6, d8, d10, d12, d20 (Normal, Vantagem, Desvantagem) e d100 com destaque critico e historico.
- **3 Paletas 60-30-10:** Crepusculo Aurora, Veludo Ameixa e Jardim Arcano.

---

## Stack Tecnica

- **Frontend:** React 19, TypeScript (Strict Mode), Vite 8, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons, Zustand (persistencia local) e `idb-keyval` (IndexedDB).
- **PWA:** `vite-plugin-pwa` (Workbox) com precache completo e suporte offline-first.
- **Serverless API (Vercel):**
  - `api/card-prices.ts`: proxy com rate limit e cache 24h para precos TCGplayer (GoAgain + TCGCSV, ou JustTCG opcional).
  - `api/import-fabrary.ts`: leitura segura de metadados publicos do Fabrary com protecao contra SSRF.
- **Auth & Cloud Sync (Opcional):** Supabase Auth (E-mail/Senha + Google OAuth) + PostgreSQL com Row Level Security (RLS).
- **Testes:** Vitest + JSDOM.

---

## Como Rodar Localmente

### Pre-requisitos
- Node.js 20+ e npm

### Instalacao
```bash
git clone https://github.com/ainoolau/mana-e-dados.git
cd mana-e-dados
npm install
npm run dev
```

O app funciona **100% offline/local** mesmo sem configurar nenhuma variavel de ambiente.

### Variaveis de Ambiente (Opcional — para Login/Sync)
Copie `.env.example` para `.env.local` e preencha:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-publica-anon
VITE_ENABLE_GOOGLE_AUTH=false
```

Consulte [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) para configurar banco, RLS e Google OAuth.

---

## Scripts Disponiveis

| Comando | Descricao |
| --- | --- |
| `npm run dev` | Inicia o servidor local de desenvolvimento (`http://localhost:5173`) |
| `npm run typecheck` | Valida TypeScript em modo estrito (`tsc -b --noEmit`) |
| `npm test -- --run` | Executa toda a suite de testes unitarios Vitest |
| `npm run build` | Gera o build de producao + Service Worker PWA em `dist/` |
| `npm run check` | Executa `typecheck` + `test` + `build` em sequencia |
| `npm run deploy:homolog` | Publica build de homologacao (Vercel Preview) |
| `npm run deploy:prod` | Promove build validado para producao na Vercel |

---

## Documentacao do Repositorio

- [docs/SPEC.md](docs/SPEC.md) — Especificacao funcional e regras de dominio
- [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) — Sistema visual e tokens semanticos
- [docs/TASKS.md](docs/TASKS.md) — Quadro de tasks e roadmap
- [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) — Configuracao do Supabase e RLS
- [docs/DEPLOY_WORKFLOW.md](docs/DEPLOY_WORKFLOW.md) — Fluxo Desenvolvimento -> Homologacao -> Producao
- [docs/AUDIT_REPORT.md](docs/AUDIT_REPORT.md) — Relatorio de auditoria de seguranca, producao e UX
- [CHANGELOG.md](CHANGELOG.md) — Historico detalhado de versoes e mudancas
- [CONTRIBUTING.md](CONTRIBUTING.md) — Guia de contribuicao open-source
- [SECURITY.md](SECURITY.md) — Politica e arquitetura de seguranca

---

## Licenca

Distribuido sob a licenca **MIT**. Veja [LICENSE](LICENSE) para detalhes.

*Flesh and Blood TCG e marca registrada da Legend Story Studios. Este e um projeto independente da comunidade, sem fins lucrativos e sem afiliacao oficial com a Legend Story Studios.*
