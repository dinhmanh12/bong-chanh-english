-- Tài khoản và tiến độ học của Nam Giang English (Supabase).
-- Mỗi người chỉ đọc và sửa được dòng của chính mình nhờ RLS.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9]([._-]?[a-z0-9]){2,23}$' and length(username) <= 24),
  name text not null default '' check (length(name) <= 40),
  cls text not null default '' check (length(cls) <= 20),
  created_at timestamptz not null default now()
);

create table public.progress (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  app text not null check (app in ('en', 'zh')),
  data jsonb not null default '{}' check (jsonb_typeof(data) = 'object' and length(data::text) <= 2500000),
  rev integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, app)
);

-- Mã khôi phục (chỉ lưu bản băm) và bộ đếm chống thử sai: chỉ hàm máy chủ dùng được
create table public.recovery (
  user_id uuid primary key references auth.users(id) on delete cascade,
  hash text not null
);
create table public.attempts (
  key text primary key, n integer not null default 1, since timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.recovery enable row level security;
alter table public.attempts enable row level security;

revoke all on public.profiles, public.progress, public.recovery, public.attempts from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (name, cls) on public.profiles to authenticated;
grant select on public.progress to authenticated;
grant insert (app, data) on public.progress to authenticated;
grant update (data) on public.progress to authenticated;
grant all on public.profiles, public.progress, public.recovery, public.attempts to service_role;

create policy "xem ho so cua minh" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "sua ho so cua minh" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "xem tien do cua minh" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "them tien do cua minh" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "sua tien do cua minh" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Mỗi lần ghi tăng số bản, để hai máy ghi cùng lúc không đè lên nhau
create function public.progress_rev() returns trigger language plpgsql set search_path = '' as $$
begin new.rev := old.rev + 1; new.updated_at := now(); return new; end $$;
create trigger progress_rev before update on public.progress for each row execute function public.progress_rev();
revoke execute on function public.progress_rev() from public, anon, authenticated;

-- Đếm số lần thử trong một khoảng thời gian; trả về false khi vượt mức
create function public.allow_try(k text, max_n integer, secs integer) returns boolean language plpgsql security definer set search_path = '' as $$
declare c integer;
begin
  delete from public.attempts where since < now() - interval '1 day';
  insert into public.attempts as a (key) values (k)
  on conflict (key) do update set
    n = case when a.since < now() - make_interval(secs => secs) then 1 else a.n + 1 end,
    since = case when a.since < now() - make_interval(secs => secs) then now() else a.since end
  returning n into c;
  return c <= max_n;
end $$;
revoke execute on function public.allow_try(text, integer, integer) from public, anon, authenticated;
grant execute on function public.allow_try(text, integer, integer) to service_role;
