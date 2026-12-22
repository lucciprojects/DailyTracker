-- DailyTracker Supabase schema (Postgres) + RLS + RPC.
-- Scores are member-centric (no group_id). Groups display/rank by membership joins.

create extension if not exists pgcrypto;

-- Profiles (linked to Supabase Auth users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique,
  display_name text not null,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- Create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1), 'Player'),
    new.raw_user_meta_data ->> 'avatar_url'
  )
  on conflict (id) do update
    set email = excluded.email,
        display_name = excluded.display_name,
        avatar_url = excluded.avatar_url;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Groups
create table if not exists public.groups (
  id bigint generated always as identity primary key,
  hex_code char(8) not null unique,
  name text not null,
  owner_member_id uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.group_members (
  group_id bigint not null references public.groups(id) on delete cascade,
  member_id uuid not null references public.profiles(id) on delete cascade,
  nickname text,
  joined_at timestamptz not null default now(),
  left_at timestamptz,
  primary key (group_id, member_id)
);

create table if not exists public.group_games (
  group_id bigint not null references public.groups(id) on delete cascade,
  game_slug text not null,
  is_active boolean not null default true,
  sort_order int not null default 0,
  primary key (group_id, game_slug)
);

create table if not exists public.score_entries (
  id bigint generated always as identity primary key,
  member_id uuid not null references public.profiles(id) on delete cascade,
  game_slug text not null,
  play_date date not null,
  raw_paste text not null,
  parsed_json jsonb not null,
  score_value numeric(10,2) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (member_id, game_slug, play_date)
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  group_id bigint not null,
  member_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  foreign key (group_id, member_id) references public.group_members(group_id, member_id) on delete cascade
);

create index if not exists idx_group_members_member on public.group_members(member_id, group_id) where left_at is null;
create index if not exists idx_group_games_group on public.group_games(group_id, is_active, sort_order);
create index if not exists idx_scores_game_day on public.score_entries(game_slug, play_date, member_id, score_value);
create index if not exists idx_scores_member_day on public.score_entries(member_id, play_date);
create index if not exists idx_messages_group_created on public.messages(group_id, created_at desc, id desc);

-- updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists score_entries_updated_at on public.score_entries;
create trigger score_entries_updated_at before update on public.score_entries
for each row execute procedure public.set_updated_at();

-- Helper: is active member of group
create or replace function public.is_group_member(gid bigint)
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.group_members gm
    where gm.group_id = gid and gm.member_id = auth.uid() and gm.left_at is null
  );
$$;

-- Helper: shares any group with target member
create or replace function public.shares_group_with(target uuid)
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1
    from public.group_members a
    join public.group_members b on b.group_id = a.group_id and b.left_at is null
    where a.member_id = auth.uid() and a.left_at is null and b.member_id = target
  );
$$;

-- RPC: create group (atomic)
create or replace function public.create_group(p_name text)
returns table (id bigint, hex_code char(8), name text, owner_member_id uuid)
language plpgsql
security definer set search_path = public
as $$
declare
  v_hex char(8);
  v_group public.groups;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;
  if length(trim(p_name)) = 0 then
    raise exception 'Group name is required';
  end if;

  -- generate unique hex
  loop
    v_hex := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
    exit when not exists (select 1 from public.groups g where g.hex_code = v_hex);
  end loop;

  insert into public.groups (hex_code, name, owner_member_id)
  values (v_hex, trim(p_name), auth.uid())
  returning * into v_group;

  insert into public.group_members (group_id, member_id)
  values (v_group.id, auth.uid());

  -- default games
  insert into public.group_games (group_id, game_slug, is_active, sort_order)
  values
    (v_group.id, 'wordle', true, 1),
    (v_group.id, 'krillion', true, 2)
  on conflict (group_id, game_slug) do nothing;

  return query select v_group.id, v_group.hex_code, v_group.name, v_group.owner_member_id;
end;
$$;

-- RPC: join group by hex (reactivates if left)
create or replace function public.join_group(p_hex text)
returns table (id bigint, hex_code char(8), name text, owner_member_id uuid)
language plpgsql
security definer set search_path = public
as $$
declare
  v_group public.groups;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_group from public.groups g where g.hex_code = upper(trim(p_hex));
  if not found then
    raise exception 'Invalid group code';
  end if;

  insert into public.group_members (group_id, member_id, joined_at, left_at)
  values (v_group.id, auth.uid(), now(), null)
  on conflict (group_id, member_id) do update
    set left_at = null,
        joined_at = case when public.group_members.left_at is null then public.group_members.joined_at else now() end;

  return query select v_group.id, v_group.hex_code, v_group.name, v_group.owner_member_id;
end;
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_games enable row level security;
alter table public.score_entries enable row level security;
alter table public.messages enable row level security;

-- profiles
drop policy if exists "profiles read own or groupmates" on public.profiles;
create policy "profiles read own or groupmates" on public.profiles
  for select using (id = auth.uid() or public.shares_group_with(id));
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- groups
drop policy if exists "groups read if member" on public.groups;
create policy "groups read if member" on public.groups
  for select using (public.is_group_member(id));
drop policy if exists "groups update owner" on public.groups;
create policy "groups update owner" on public.groups
  for update using (owner_member_id = auth.uid()) with check (owner_member_id = auth.uid());

-- group_members
drop policy if exists "group_members read if member" on public.group_members;
create policy "group_members read if member" on public.group_members
  for select using (public.is_group_member(group_id));
drop policy if exists "group_members update own or owner" on public.group_members;
create policy "group_members update own or owner" on public.group_members
  for update using (member_id = auth.uid() or exists (select 1 from public.groups g where g.id = group_id and g.owner_member_id = auth.uid()))
  with check (member_id = auth.uid() or exists (select 1 from public.groups g where g.id = group_id and g.owner_member_id = auth.uid()));

-- group_games
drop policy if exists "group_games read if member" on public.group_games;
create policy "group_games read if member" on public.group_games
  for select using (public.is_group_member(group_id));
drop policy if exists "group_games insert owner" on public.group_games;
create policy "group_games insert owner" on public.group_games
  for insert with check (exists (select 1 from public.groups g where g.id = group_id and g.owner_member_id = auth.uid()));
drop policy if exists "group_games update owner" on public.group_games;
create policy "group_games update owner" on public.group_games
  for update using (exists (select 1 from public.groups g where g.id = group_id and g.owner_member_id = auth.uid()))
  with check (exists (select 1 from public.groups g where g.id = group_id and g.owner_member_id = auth.uid()));
drop policy if exists "group_games delete owner" on public.group_games;
create policy "group_games delete owner" on public.group_games
  for delete using (exists (select 1 from public.groups g where g.id = group_id and g.owner_member_id = auth.uid()));

-- score_entries
drop policy if exists "scores read own or groupmates" on public.score_entries;
create policy "scores read own or groupmates" on public.score_entries
  for select using (member_id = auth.uid() or public.shares_group_with(member_id));
drop policy if exists "scores insert own" on public.score_entries;
create policy "scores insert own" on public.score_entries
  for insert with check (member_id = auth.uid());
drop policy if exists "scores update own" on public.score_entries;
create policy "scores update own" on public.score_entries
  for update using (member_id = auth.uid()) with check (member_id = auth.uid());
drop policy if exists "scores delete own" on public.score_entries;
create policy "scores delete own" on public.score_entries
  for delete using (member_id = auth.uid());

-- messages
drop policy if exists "messages read if member" on public.messages;
create policy "messages read if member" on public.messages
  for select using (public.is_group_member(group_id));
drop policy if exists "messages insert if member" on public.messages;
create policy "messages insert if member" on public.messages
  for insert with check (member_id = auth.uid() and public.is_group_member(group_id));

-- Grants for RPCs
grant usage on schema public to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.groups to authenticated;
grant select, update on public.group_members to authenticated;
grant select, insert, update, delete on public.group_games to authenticated;
grant select, insert, update, delete on public.score_entries to authenticated;
grant select, insert on public.messages to authenticated;
grant execute on function public.create_group(text) to authenticated;
grant execute on function public.join_group(text) to authenticated;

-- RPC: transfer ownership (owner only, target must be active member)
create or replace function public.transfer_group_owner(p_hex text, p_new_owner uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  v_group public.groups;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select * into v_group from public.groups g where g.hex_code = upper(trim(p_hex));
  if not found then
    raise exception 'Group not found';
  end if;
  if v_group.owner_member_id <> auth.uid() then
    raise exception 'Only the owner can transfer ownership';
  end if;
  if not exists (
    select 1 from public.group_members gm
    where gm.group_id = v_group.id and gm.member_id = p_new_owner and gm.left_at is null
  ) then
    raise exception 'New owner must be an active group member';
  end if;

  update public.groups set owner_member_id = p_new_owner where id = v_group.id;
end;
$$;

grant execute on function public.transfer_group_owner(text, uuid) to authenticated;
