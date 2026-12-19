-- =====================================================================
--  Present me a gift  -  Supabase schema
--  Run this whole file once in: Supabase Dashboard > SQL Editor > New query
--
--  Privacy model
--  * Tables have RLS ON with NO policies -> the public "anon" key cannot
--    read or write tables directly. Everything goes through the functions
--    below (SECURITY DEFINER), which only expose what is allowed.
--  * Gift / letter contents (name, message, items) are END-TO-END
--    ENCRYPTED in the sender's browser. The database only stores
--    ciphertext. The decryption key lives in the owner's link (#k=...)
--    which is never sent to the server.
--  * The owner proves ownership with a token derived from their key.
--    Only a SHA-256 hash of that token is stored.
--  * Encrypted contents are only returned on/after Dec 25 (Asia/Colombo).
-- =====================================================================

create extension if not exists pgcrypto;

create table if not exists public.trees (
  id          text primary key,
  name        text not null check (char_length(name) between 1 and 40),
  config      jsonb not null default '{}'::jsonb,
  public_key  jsonb not null,             -- ECDH P-256 public JWK (x, y)
  owner_hash  text not null,              -- sha256(owner token), hex
  created_at  timestamptz not null default now(),
  unlock_at   timestamptz not null
);

create table if not exists public.gifts (
  id          uuid primary key default gen_random_uuid(),
  tree_id     text not null references public.trees(id) on delete cascade,
  kind        text not null check (kind in ('gift', 'letter')),
  look        jsonb not null default '{}'::jsonb,   -- public appearance only (shape/colours)
  payload     jsonb not null,                       -- { epk, iv, ct } ciphertext
  created_at  timestamptz not null default now()
);

create index if not exists gifts_tree_idx on public.gifts (tree_id, created_at);

alter table public.trees enable row level security;
alter table public.gifts enable row level security;
-- (intentionally no policies: direct table access is denied)

revoke all on public.trees from anon, authenticated;
revoke all on public.gifts from anon, authenticated;

-- ---------------------------------------------------------------------
-- helpers
-- ---------------------------------------------------------------------
create or replace function public._short_id(n int default 8)
returns text language plpgsql as $$
declare
  chars text := 'abcdefghijkmnpqrstuvwxyz23456789';
  result text := '';
  i int;
begin
  for i in 1..n loop
    result := result || substr(chars, 1 + floor(random() * length(chars))::int, 1);
  end loop;
  return result;
end $$;

-- ---------------------------------------------------------------------
-- create_tree
-- ---------------------------------------------------------------------
create or replace function public.create_tree(
  p_name text, p_config jsonb, p_public_key jsonb, p_owner_hash text
) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare
  new_id text;
  yr int := extract(year from (now() at time zone 'Asia/Colombo'))::int;
begin
  if p_name is null or char_length(trim(p_name)) = 0 or char_length(p_name) > 40 then
    raise exception 'invalid name';
  end if;
  if octet_length(p_config::text) > 4000 then raise exception 'config too large'; end if;
  if p_owner_hash !~ '^[0-9a-f]{64}$' then raise exception 'invalid owner hash'; end if;

  loop
    new_id := _short_id(8);
    exit when not exists (select 1 from trees where id = new_id);
  end loop;

  insert into trees (id, name, config, public_key, owner_hash, unlock_at)
  values (
    new_id, trim(p_name), p_config,
    jsonb_build_object('kty','EC','crv','P-256','x',p_public_key->>'x','y',p_public_key->>'y'),
    p_owner_hash,
    make_timestamptz(yr, 12, 25, 0, 0, 0, 'Asia/Colombo')
  );
  return new_id;
end $$;

-- ---------------------------------------------------------------------
-- get_tree  (public: tree look + gift appearances, never contents)
-- ---------------------------------------------------------------------
create or replace function public.get_tree(p_id text)
returns jsonb
language sql security definer set search_path = public, extensions stable as $$
  select jsonb_build_object(
    'id', t.id,
    'name', t.name,
    'config', t.config,
    'public_key', t.public_key,
    'unlock_at', t.unlock_at,
    'now', now(),
    'gifts', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', g.id, 'kind', g.kind, 'look', g.look, 'created_at', g.created_at)
             order by g.created_at)
      from gifts g where g.tree_id = t.id
    ), '[]'::jsonb)
  )
  from trees t where t.id = p_id;
$$;

-- ---------------------------------------------------------------------
-- send_gift
-- ---------------------------------------------------------------------
create or replace function public.send_gift(
  p_tree_id text, p_kind text, p_look jsonb, p_payload jsonb
) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  g gifts;
begin
  if not exists (select 1 from trees where id = p_tree_id) then
    raise exception 'tree not found';
  end if;
  if (select count(*) from gifts where tree_id = p_tree_id) >= 300 then
    raise exception 'this tree is full';
  end if;
  if octet_length(p_look::text) > 600 then raise exception 'look too large'; end if;
  if octet_length(p_payload::text) > 12000 then raise exception 'message too large'; end if;
  if not (p_payload ? 'epk' and p_payload ? 'iv' and p_payload ? 'ct') then
    raise exception 'payload must be encrypted';
  end if;

  insert into gifts (tree_id, kind, look, payload)
  values (p_tree_id, p_kind, p_look, p_payload)
  returning * into g;

  return jsonb_build_object('id', g.id, 'kind', g.kind, 'look', g.look, 'created_at', g.created_at);
end $$;

-- ---------------------------------------------------------------------
-- get_gifts  (owner only, and only on/after unlock_at)
-- ---------------------------------------------------------------------
create or replace function public.get_gifts(p_tree_id text, p_token text)
returns jsonb
language plpgsql security definer set search_path = public, extensions stable as $$
declare
  t trees;
begin
  select * into t from trees where id = p_tree_id;
  if not found then raise exception 'tree not found'; end if;
  if encode(digest(p_token, 'sha256'), 'hex') <> t.owner_hash then
    raise exception 'not the owner';
  end if;
  if now() < t.unlock_at then
    raise exception 'locked until %', t.unlock_at;
  end if;

  return coalesce((
    select jsonb_agg(jsonb_build_object('id', g.id, 'payload', g.payload) order by g.created_at)
    from gifts g where g.tree_id = t.id
  ), '[]'::jsonb);
end $$;

-- ---------------------------------------------------------------------
-- update_tree  (owner only)
-- ---------------------------------------------------------------------
create or replace function public.update_tree(
  p_tree_id text, p_token text, p_name text, p_config jsonb
) returns boolean
language plpgsql security definer set search_path = public, extensions as $$
begin
  if octet_length(p_config::text) > 4000 then raise exception 'config too large'; end if;
  if p_name is null or char_length(trim(p_name)) = 0 or char_length(p_name) > 40 then
    raise exception 'invalid name';
  end if;
  update trees set name = trim(p_name), config = p_config
  where id = p_tree_id and owner_hash = encode(digest(p_token, 'sha256'), 'hex');
  if not found then raise exception 'not the owner'; end if;
  return true;
end $$;

-- ---------------------------------------------------------------------
-- permissions: anon may ONLY call these functions
-- ---------------------------------------------------------------------
revoke all on function public._short_id(int) from public, anon, authenticated;
grant execute on function public.create_tree(text, jsonb, jsonb, text) to anon, authenticated;
grant execute on function public.get_tree(text)                         to anon, authenticated;
grant execute on function public.send_gift(text, text, jsonb, jsonb)    to anon, authenticated;
grant execute on function public.get_gifts(text, text)                  to anon, authenticated;
grant execute on function public.update_tree(text, text, text, jsonb)   to anon, authenticated;

-- ---------------------------------------------------------------------
-- OPTIONAL: auto-delete everything on Feb 1st every year.
-- Enable "pg_cron" in Database > Extensions first, then run:
-- ---------------------------------------------------------------------
-- select cron.schedule('christmas-cleanup', '0 0 1 2 *', $$ delete from public.trees $$);

