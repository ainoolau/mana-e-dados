# Configuracao Rapida do Supabase (Gratis, ~5 minutos)

O **Grimorio FaB** funciona 100% offline mesmo sem Supabase (modo convidado). Quando voce quiser ativar **Login + Sincronizacao em Nuvem** para a Illy e os amigos dela, siga estes 5 passos:

## Passo 1: Criar conta e projeto gratuito
1. Acesse `https://supabase.com` e clique em **Start your project** -> entre usando sua propria conta do **GitHub**.
2. Clique em **New project**:
   - **Name:** `grimorio-fab`
   - **Database Password:** gere uma senha forte e guarde com voce.
   - **Region:** `South America (Sao Paulo)` (menor latencia para o Brasil).
   - **Plan:** `Free`.

## Passo 2: Criar as tabelas com seguranca RLS
1. No menu lateral do Supabase, abra **SQL Editor** -> **New query**.
2. Copie todo o conteudo de `supabase/schema.sql` deste repositorio e cole no editor.
3. Clique em **Run**. Todas as 5 tabelas (`profiles`, `decks`, `collection_items`, `opponents`, `matchup_entries`) serao criadas com **Row Level Security** ativo (`auth.uid() = user_id`), garantindo que nenhum usuario consiga ver dados de outro.

## Passo 3: Configurar URL de redirecionamento de Auth
1. No Supabase, abra **Authentication -> URL Configuration**.
2. Em **Site URL**, coloque: `https://mana-e-dados.vercel.app`
3. Em **Redirect URLs**, adicione:
   - `https://mana-e-dados.vercel.app/**`
   - `http://localhost:5173/**` (para testes locais)
4. *(Opcional)* Em **Authentication -> Providers -> Google**, voce pode ativar Login com Google se quiser. Email/Senha e Magic Link ja funcionam imediatamente sem configuracao extra.

## Passo 4: Copiar as 2 chaves publicas para a Vercel
1. No Supabase, abra **Project Settings -> API** (ou **Connect -> App Frameworks**).
2. Copie:
   - `Project URL` -> salve como `VITE_SUPABASE_URL`
   - `anon` / `publishable` key -> salve como `VITE_SUPABASE_ANON_KEY`
3. Na Vercel (Painel do projeto `mana-e-dados` -> **Settings -> Environment Variables**, ou via terminal com `npx vercel env add`), cadastre essas 2 variaveis e faca um novo deploy (`npx vercel --prod`).
4. Nunca exponha a `service_role` key no frontend; somente a `anon` key vai para o cliente (protegida pelo RLS do banco).

## Passo 5: Ativar o Modo VIP Exclusivo da Illy
- Assim que a Illy criar a conta dela no app, rode este comando unico no **SQL Editor** do Supabase (trocando pelo e-mail dela):

```sql
update public.profiles
set is_vip = true, display_name = 'Illy'
where id = (
  select id from auth.users where email = 'email-da-illy@exemplo.com'
);
```

- **Atalho imediato antes mesmo do Supabase:** abrir `https://mana-e-dados.vercel.app/?chave=tucana` no celular da Illy ativa o modo VIP **Grimorio da Illy** localmente e limpa automaticamente o parametro da URL. Quem abrir o link normal (`https://mana-e-dados.vercel.app`) ve o modo publico **Grimorio FaB**.
