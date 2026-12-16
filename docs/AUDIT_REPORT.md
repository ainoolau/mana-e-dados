# Relatorio de Auditoria — Seguranca, Producao e UX

**Data:** 2026-12-16
**Escopo:** PWA completo (`src/`), rotas serverless (`api/`), configuracao Vercel/SWA (`vercel.json`, `public/staticwebapp.config.json`) e banco/auth Supabase (`supabase/schema.sql`, `supabase/config.toml`).

---

## 1. Auditoria de Seguranca e Protecao de Chaves

| Item verificado | Resultado | Acao tomada / Status |
| --- | --- | --- |
| Segredos ou `.env` versionados no Git | Aprovado | Zero arquivos `.env*` ou chaves privadas no Git; `supabase/.temp/` adicionado ao `.gitignore`. |
| Acesso a maquina local via PWA publicado | Impossivel | O app na Vercel roda isolado (arquivos estaticos + serverless); `.env.local` e CLI tokens nunca saem da maquina local. |
| Chaves no bundle cliente (`dist/`) | Aprovado | Apenas `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (publicas por design, protegidas por RLS). Zero `service_role` ou `Google Client Secret`. |
| Row Level Security (RLS) no Supabase | Aprovado | RLS ativo nas 5 tabelas (`auth.uid() = user_id`), com trava impedindo auto-promocao de `is_vip`. |
| XSS / Injecao HTML (`dangerouslySetInnerHTML`, `eval`, links `javascript:`) | Aprovado | Zero ocorrencias; links externos do Fabrary passam por parser estrito (`extractFabraryDeckId`). |
| SSRF e Rate Limit nas APIs serverless | Aprovado + Endurecido | Rate limit ativo em `/api/card-prices` e `/api/import-fabrary`; adicionado limite de payload `64 KB` (`HTTP 413`) em `api/card-prices.ts`. |
| Headers HTTP de seguranca | Endurecido | Adicionados `X-Frame-Options: DENY`, `Permissions-Policy` e `Strict-Transport-Security` em `vercel.json` e `public/staticwebapp.config.json`. |

---

## 2. Auditoria de Producao, Requisicoes e Banco

| Falha identificada | Impacto | Correcao aplicada |
| --- | --- | --- |
| `cloudSync.ts` nao verificava `.error` nos `select`/`upsert` do Supabase | Falhas silenciosas exibiam status "Sincronizado" mesmo sem gravar | Adicionado `assertNoSupabaseError()` em todas as leituras e gravacoes de `pullUserCloudState` e `pushUserCloudState`. |
| Exclusoes locais (deck, oponente, matchup, carta zerada na colecao) nao eram removidas no Supabase | Itens deletados voltavam na proxima sincronizacao | Criado `deleteRemoteRecord()` integrado a `useDeckStore`, `useJournalStore` e `useCollectionStore` sob RLS. |
| API `/api/card-prices` zerada sem `JUSTTCG_API_KEY` | Todos os decks exibiam `US$ 0,00` | Implementado motor gratuito sem chave via GoAgain API + TCGCSV (cache 24h) + consulta automatica ao abrir/importar deck. |
| Redirect de confirmacao por e-mail apontando para `localhost:3000` | Erro `ERR_CONNECTION_REFUSED` ao confirmar conta | Atualizado `site_url` e `additional_redirect_urls` no Supabase (Producao + Homologacao + Local) e criado `AuthWelcomeModal`. |
| Vazamento de dados locais entre contas / modo convidado | Decks de teste permaneciam ao sair da conta | Adicionado `resetLocalUserData()` no `signOut()` e troca de conta, alem do epoch unico `bootstrapCleanState`. |

---

## 3. Auditoria de UX Mobile (360px–430px)

| Tela / Componente | Melhoria aplicada |
| --- | --- |
| `AuthModal` | Reduzido bloco informativo de "modo sem conta" de 2 paragrafos densos para resumo objetivo em 2 linhas, evitando empurrar o formulario de login para fora da tela mobile. |
| `DeckMissingPanel` / `DeckSectionList` / `DeckBuilderPanel` | Corrigida ambiguidade visual de botoes verdes `Tenho` em cartas faltantes; agora cartas com 0 copias mostram `Faltam Xx` / `+ Ja tenho` neutro e so ficam verdes quando marcadas como possuidas. |
| `DiceRoller` | Adicionada animacao fisica de mola (`motion.div`) no numero sorteado a cada rolagem e subtitulo enxuto. |
| `OpponentListPanel` | Botoes de cabecalho compactados (`Confronto` / `Oponente`) mantendo altura minima `>= 48px` (`min-h-12`) sem quebra desajeitada em telas estreitas. |
| `PlayerPane` | Botao `Passar Turno` ajustado para `min-h-12` (`48px`) garantindo ergonomia padrao em mesa e Full Art de heroi em destaque com contraste preservado. |
| `LobbyHeroCards` / `HeroPickerGrid` | Cards clicaveis com Full Art para trocar diretamente o heroi da esquerda (jogador) ou da direita (oponente) sem etapas extras. |
| `ResilientHeroArt` / `cardImage.ts` | Correcao do CDN antigo `cloudfront.net` para S3 ativo + fallback automatico para `content.fabrary.net/cards/<ID>.webp` em cartas/herois com `403`. |
| `AuthModal` / `AboutModal` / `privacidade.html` | Aviso objetivo de seguranca e LGPD esclarecendo que senhas e credenciais Google nao sao acessadas nem salvas pelo app. |
| Modularidade | Todos os componentes `.tsx` verificados abaixo do limite de 200 linhas. |
