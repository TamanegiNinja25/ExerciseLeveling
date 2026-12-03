-- Exercise Leveling: opt-in public leaderboard.
-- Players never sign in. On joining, the app generates a random device secret;
-- its bcrypt hash lives in a non-exposed schema and every write must present it.
-- Only nickname + game progress are stored — never food, photos or body data.

create schema if not exists private;
revoke all on schema private from anon, authenticated;

create table public.leaderboard (
  player_id   uuid primary key,
  nickname    text not null check (char_length(nickname) between 3 and 20),
  level       integer not null check (level between 1 and 999),
  rank        text not null check (rank in ('E', 'D', 'C', 'B', 'A', 'S')),
  total_xp    integer not null check (total_xp between 0 and 100000000),
  streak      integer not null default 0 check (streak between 0 and 100000),
  best_streak integer not null default 0 check (best_streak between 0 and 100000),
  weekly_xp   integer not null default 0 check (weekly_xp between 0 and 10000000),
  app_version text check (char_length(app_version) <= 20),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index leaderboard_nickname_ci on public.leaderboard (lower(nickname));
create index leaderboard_total_xp_idx on public.leaderboard (total_xp desc);
create index leaderboard_weekly_xp_idx on public.leaderboard (weekly_xp desc);

-- Readable by everyone; writable only through the functions below.
alter table public.leaderboard enable row level security;
create policy "Leaderboard is publicly readable" on public.leaderboard
  for select to anon, authenticated using (true);
revoke all on public.leaderboard from anon, authenticated;
grant select on public.leaderboard to anon, authenticated;

create table private.leaderboard_keys (
  player_id   uuid primary key references public.leaderboard (player_id) on delete cascade,
  secret_hash text not null
);
alter table private.leaderboard_keys enable row level security;
revoke all on private.leaderboard_keys from anon, authenticated;

-- Intentionally SECURITY DEFINER: it is the public write API for anonymous
-- players (anon has no write grants). It authorises every call itself by
-- checking the device secret, validates all input, and pins search_path.
create or replace function public.submit_score(
  p_player uuid, p_secret text, p_nickname text, p_level integer, p_rank text,
  p_total_xp integer, p_streak integer, p_best_streak integer, p_weekly_xp integer,
  p_app_version text default null
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hash text;
  v_last timestamptz;
  v_nick text := btrim(coalesce(p_nickname, ''));
begin
  if p_player is null or p_secret is null or char_length(p_secret) < 32 then
    raise exception 'invalid credentials' using errcode = '28000';
  end if;
  if char_length(v_nick) not between 3 and 20 or v_nick ~ '[<>\r\n\t]' then
    raise exception 'nickname must be 3-20 characters' using errcode = '22023';
  end if;
  if p_level not between 1 and 999 or p_rank not in ('E','D','C','B','A','S')
     or p_total_xp not between 0 and 100000000 or p_streak not between 0 and 100000
     or p_best_streak not between 0 and 100000 or p_weekly_xp not between 0 and 10000000 then
    raise exception 'invalid score' using errcode = '22023';
  end if;

  select k.secret_hash into v_hash from private.leaderboard_keys k where k.player_id = p_player;

  if v_hash is null then
    insert into public.leaderboard (player_id, nickname, level, rank, total_xp, streak, best_streak, weekly_xp, app_version)
    values (p_player, v_nick, p_level, p_rank, p_total_xp, p_streak, greatest(p_best_streak, p_streak), p_weekly_xp, left(p_app_version, 20));
    insert into private.leaderboard_keys (player_id, secret_hash)
    values (p_player, extensions.crypt(p_secret, extensions.gen_salt('bf', 8)));
    return 'created';
  end if;

  if v_hash <> extensions.crypt(p_secret, v_hash) then
    raise exception 'invalid credentials' using errcode = '28000';
  end if;

  select l.updated_at into v_last from public.leaderboard l where l.player_id = p_player;
  if v_last > now() - interval '30 seconds' then
    return 'throttled';
  end if;

  update public.leaderboard set
    nickname = v_nick, level = p_level, rank = p_rank, total_xp = p_total_xp, streak = p_streak,
    best_streak = greatest(p_best_streak, p_streak), weekly_xp = p_weekly_xp,
    app_version = left(p_app_version, 20), updated_at = now()
  where player_id = p_player;
  return 'updated';
exception
  when unique_violation then
    raise exception 'nickname taken' using errcode = '23505';
end;
$$;

create or replace function public.leave_leaderboard(p_player uuid, p_secret text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hash text;
begin
  select k.secret_hash into v_hash from private.leaderboard_keys k where k.player_id = p_player;
  if v_hash is null then return false; end if;
  if v_hash <> extensions.crypt(p_secret, v_hash) then
    raise exception 'invalid credentials' using errcode = '28000';
  end if;
  delete from public.leaderboard where player_id = p_player; -- cascades to the key
  return true;
end;
$$;

revoke all on function public.submit_score(uuid, text, text, integer, text, integer, integer, integer, integer, text) from public;
revoke all on function public.leave_leaderboard(uuid, text) from public;
grant execute on function public.submit_score(uuid, text, text, integer, text, integer, integer, integer, integer, text) to anon, authenticated;
grant execute on function public.leave_leaderboard(uuid, text) to anon, authenticated;
