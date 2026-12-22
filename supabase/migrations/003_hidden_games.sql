-- Personal home-page game visibility (all games visible by default).
alter table public.profiles
  add column if not exists hidden_game_slugs text[] not null default '{}';
