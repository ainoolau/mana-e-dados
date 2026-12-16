# Politica e Arquitetura de Seguranca

## Isolamento e Protecao de Chaves

1. **Zero acesso a maquina do desenvolvedor:**
   - O aplicativo publicado na Vercel e composto exclusivamente por assets estaticos (`dist/`) e funcoes serverless isoladas (`api/`).
   - Nenhuma pasta local, arquivo `.env.local` ou token de CLI e enviado ao Git ou a nuvem (`.env*` e `supabase/.temp/` estao protegidos no `.gitignore`).
2. **Apenas chaves publicas no navegador:**
   - Somente `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` sao expostas ao cliente — chaves desenhadas pelo Supabase para uso publico em conjunto com Row Level Security (RLS).
   - Segredos privados (`service_role`, `Google Client Secret`, `JUSTTCG_API_KEY`, futura `FABRARY_API_KEY`) **nunca** usam prefixo `VITE_` e nunca entram no bundle do navegador.
3. **Isolamento de Dados no Banco (Supabase RLS):**
   - Todas as 5 tabelas (`profiles`, `decks`, `collection_items`, `opponents`, `matchup_entries`) possuem **Row Level Security** ativo (`auth.uid() = user_id` / `auth.uid() = id`).
   - A politica `profiles_update_own` impede qualquer usuario de alterar o proprio campo `is_vip`.
4. **Protecao das Rotas Serverless (`api/`):**
   - Rate limit por IP em `/api/card-prices` (30 req/min) e `/api/import-fabrary` (20 req/min).
   - Limite de tamanho de payload (`HTTP 413` acima de 64 KB) em `/api/card-prices`.
   - Validacao estrita contra SSRF em `/api/import-fabrary` (somente `https://fabrary.net/decks/<id>`, bloqueando portas, credenciais na URL e redirecionamentos externos).
5. **Headers HTTP de Seguranca (`vercel.json`):**
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Referrer-Policy: strict-origin-when-cross-origin`
   - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
   - `Strict-Transport-Security: max-age=63072000; includeSubDomains`

## Como Reportar uma Vulnerabilidade

Caso encontre qualquer problema de seguranca, nao abra uma issue publica com detalhes exploraveis. Entre em contato de forma privada pelo repositorio do GitHub (aba **Security -> Advisories**) ou pelo e-mail de contato do mantenedor.
