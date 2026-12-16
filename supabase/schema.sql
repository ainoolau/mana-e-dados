-- Grimorio FaB / Grimorio da Illy - Supabase Schema with Row Level Security (RLS)
-- Script 100% idempotente: pode ser executado mais de uma vez com seguranca no SQL Editor do Supabase.

-- 1. Perfis de usuario (com protecao contra auto-promocao de is_vip)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  theme text not null default 'twilight-aurora',
  is_vip boolean not null default false,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id and is_vip = false);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and is_vip = (select p.is_vip from public.profiles p where p.id = auth.uid())
  );

-- Cria perfil automaticamente quando um novo usuario se cadastra
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Decks por usuario
create table if not exists public.decks (
  id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  format text not null check (format in ('cc', 'blitz')),
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists idx_decks_user_updated on public.decks (user_id, updated_at desc);
alter table public.decks enable row level security;

drop policy if exists "decks_own_all" on public.decks;
create policy "decks_own_all"
  on public.decks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Minha Colecao por usuario
create table if not exists public.collection_items (
  card_key text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  owned_quantity integer not null check (owned_quantity >= 0),
  card_payload jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, card_key)
);

alter table public.collection_items enable row level security;

drop policy if exists "collection_own_all" on public.collection_items;
create policy "collection_own_all"
  on public.collection_items for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 4. Oponentes do Diario por usuario
create table if not exists public.opponents (
  id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  main_hero text,
  general_notes text not null default '',
  accent_color text not null default 'gold',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.opponents enable row level security;

drop policy if exists "opponents_own_all" on public.opponents;
create policy "opponents_own_all"
  on public.opponents for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 5. Registros de Matchup por usuario
create table if not exists public.matchup_entries (
  id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  opponent_id text not null,
  match_date text not null,
  matchup text not null,
  outcome text not null check (outcome in ('win', 'loss', 'practice')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists idx_matchups_user_date on public.matchup_entries (user_id, match_date desc);
alter table public.matchup_entries enable row level security;

drop policy if exists "matchups_own_all" on public.matchup_entries;
create policy "matchups_own_all"
  on public.matchup_entries for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
