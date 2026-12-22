-- Updates for existing DBs (run after 001).
-- 1) Default games on group creation (wordle + krillion)
-- 2) Transfer ownership RPC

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

  loop
    v_hex := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
    exit when not exists (select 1 from public.groups g where g.hex_code = v_hex);
  end loop;

  insert into public.groups (hex_code, name, owner_member_id)
  values (v_hex, trim(p_name), auth.uid())
  returning * into v_group;

  insert into public.group_members (group_id, member_id)
  values (v_group.id, auth.uid());

  insert into public.group_games (group_id, game_slug, is_active, sort_order)
  values
    (v_group.id, 'wordle', true, 1),
    (v_group.id, 'krillion', true, 2)
  on conflict (group_id, game_slug) do nothing;

  return query select v_group.id, v_group.hex_code, v_group.name, v_group.owner_member_id;
end;
$$;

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
  if not found then raise exception 'Group not found'; end if;
  if v_group.owner_member_id <> auth.uid() then raise exception 'Only the owner can transfer ownership'; end if;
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
