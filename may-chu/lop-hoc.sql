-- Lớp học và quyền giáo viên của Nam Giang English (Supabase). Chạy sau csdl.sql, chỉ thêm mới, không đổi bảng cũ.
-- Bốn bảng dưới đây không cấp quyền trực tiếp cho ai: trang web chỉ dùng được qua các hàm ở cuối tệp,
-- và mỗi hàm tự kiểm tra người gọi. Hàm báo lỗi bằng {"error": "..."} để bộ đếm thử sai không bị huỷ theo.

create table public.teachers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  admin boolean not null default false,          -- admin được tạo mã mời giáo viên khác
  created_at timestamptz not null default now()
);

-- Mã mời giáo viên: chỉ lưu bản băm, dùng một lần, có hạn
create table public.teacher_codes (
  hash text primary key,
  admin boolean not null default false,
  created_by uuid references auth.users(id) on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz
);
create index teacher_codes_created_by on public.teacher_codes (created_by);

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.teachers(user_id) on delete cascade,
  name text not null check (length(name) between 1 and 40),
  code text not null unique,
  created_at timestamptz not null default now()
);
create index classes_teacher on public.classes (teacher_id);

create table public.members (
  class_id uuid not null references public.classes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, user_id)
);
create index members_user on public.members (user_id);

alter table public.teachers enable row level security;
alter table public.teacher_codes enable row level security;
alter table public.classes enable row level security;
alter table public.members enable row level security;
revoke all on public.teachers, public.teacher_codes, public.classes, public.members from public, anon, authenticated;
grant all on public.teachers, public.teacher_codes, public.classes, public.members to service_role;

/* ---------- Hàm nội bộ, trang web không gọi được ---------- */
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create function private.clean_code(c text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(upper(left(coalesce(c, ''), 60)), '[^A-Z0-9]', '', 'g') $$;

create function private.new_code(n integer) returns text language plpgsql volatile set search_path = '' as $$
declare abc constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; r text := ''; b integer;
begin
  while length(r) < n loop
    b := get_byte(decode(replace(gen_random_uuid()::text, '-', ''), 'hex'), 0);
    if b < 248 then r := r || substr(abc, b % 31 + 1, 1); end if;   -- 248 = 31 * 8, bỏ phần dư để các chữ đều nhau
  end loop;
  return r;
end $$;

create function private.hash_code(c text) returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to('giaovien:' || c, 'UTF8')), 'hex') $$;

create function private.is_teacher() returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.teachers where user_id = auth.uid()) $$;

create function private.owns(cid uuid) returns boolean language sql stable set search_path = '' as $$
  select exists (select 1 from public.classes where id = cid and teacher_id = auth.uid()) $$;

-- Lấy một phần tiến độ; dữ liệu do máy học sinh gửi nên phần nào sai kiểu hoặc quá lớn thì bỏ, không làm hỏng cả bảng
create function private.part(d jsonb, k text) returns jsonb language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(d -> k) = 'object' and length((d -> k)::text) <= 60000 then d -> k else '{}'::jsonb end $$;

create function private.num(d jsonb, k text) returns numeric language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(d -> k) = 'number' then least(greatest((d ->> k)::numeric, 0), 99999999) else 0 end $$;

/* ---------- Giáo viên ---------- */
create function public.teacher_me() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('teacher', t.user_id is not null, 'admin', coalesce(t.admin, false))
  from (select 1) x left join public.teachers t on t.user_id = auth.uid() $$;

create function public.teacher_claim(code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); a boolean;
begin
  if me is null then return '{"error":"login"}'; end if;
  if private.is_teacher() then return '{"ok":true}'; end if;
  if not public.allow_try('gv:' || me, 8, 3600) then return '{"error":"slow"}'; end if;
  update public.teacher_codes set used_at = now()
    where hash = private.hash_code(private.clean_code(code)) and used_at is null and expires_at > now() returning admin into a;
  if not found then return '{"error":"tcode"}'; end if;
  insert into public.teachers (user_id, admin) values (me, a) on conflict (user_id) do nothing;
  return '{"ok":true}';
end $$;

create function public.teacher_invite() returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); c text;
begin
  if not exists (select 1 from public.teachers where user_id = me and admin) then return '{"error":"denied"}'; end if;
  if not public.allow_try('moi:' || me, 30, 86400) then return '{"error":"slow"}'; end if;
  c := private.new_code(16);
  insert into public.teacher_codes (hash, created_by, expires_at) values (private.hash_code(c), me, now() + interval '7 days');
  return jsonb_build_object('code', c);
end $$;

create function public.class_list() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'code', c.code,
    'n', (select count(*) from public.members m where m.class_id = c.id)) order by c.created_at), '[]')
  from public.classes c where c.teacher_id = auth.uid() $$;

create function public.class_create(name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); nm text := left(btrim(regexp_replace(coalesce(name, ''), '[[:cntrl:]<>]', '', 'g')), 40); i uuid;
begin
  if not private.is_teacher() then return '{"error":"denied"}'; end if;
  if nm = '' then return '{"error":"cname"}'; end if;
  if (select count(*) from public.classes where teacher_id = me) >= 40 then return '{"error":"many"}'; end if;
  insert into public.classes (teacher_id, name, code) values (me, nm, private.new_code(8)) returning id into i;
  return jsonb_build_object('id', i);
end $$;

create function public.class_rename(cid uuid, name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare nm text := left(btrim(regexp_replace(coalesce(name, ''), '[[:cntrl:]<>]', '', 'g')), 40);
begin
  if not private.owns(cid) then return '{"error":"denied"}'; end if;
  if nm = '' then return '{"error":"cname"}'; end if;
  update public.classes c set name = nm where c.id = cid;
  return '{"ok":true}';
end $$;

create function public.class_newcode(cid uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c text := private.new_code(8);
begin
  if not private.owns(cid) then return '{"error":"denied"}'; end if;
  update public.classes set code = c where id = cid;
  return jsonb_build_object('code', c);
end $$;

create function public.class_delete(cid uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not private.owns(cid) then return '{"error":"denied"}'; end if;
  delete from public.classes where id = cid;
  return '{"ok":true}';
end $$;

create function public.class_kick(cid uuid, sid uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not private.owns(cid) then return '{"error":"denied"}'; end if;
  delete from public.members where class_id = cid and user_id = sid;
  return '{"ok":true}';
end $$;

-- Bảng cả lớp: điểm, sao và điểm theo thời gian trong 14 ngày. Không trả về bài viết hay từ đang ôn của học sinh
create function public.class_progress(cid uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.owns(cid) then return '{"error":"denied"}'; end if;
  return jsonb_build_object('students', coalesce((
    select jsonb_agg(jsonb_build_object('id', m.user_id, 'u', p.username, 'name', p.name, 'cls', p.cls, 'joined', m.joined_at,
      'apps', coalesce((select jsonb_object_agg(g.app, jsonb_build_object(
          'xp', private.num(g.data, 'xp'), 'stars', private.part(g.data, 'stars'), 'best', private.part(g.data, 'best'),
          'last', (select max(h.key) from jsonb_each(private.part(g.data, 'hist')) h where h.key ~ '^[0-9]{13}$'),
          'hist', coalesce((select jsonb_object_agg(h.key, h.value -> 0) from jsonb_each(private.part(g.data, 'hist')) h
            where h.key ~ '^[0-9]{13}$' and h.key >= ((extract(epoch from now()) * 1000)::bigint - 1209600000)::text), '{}')))
        from public.progress g where g.user_id = m.user_id), '{}')))
    from public.members m join public.profiles p on p.id = m.user_id where m.class_id = cid), '[]'));
end $$;

-- Nhật ký học của một em, chỉ khi em đang ở trong lớp của người gọi
create function public.student_history(cid uuid, sid uuid) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.owns(cid) or not exists (select 1 from public.members where class_id = cid and user_id = sid) then return '{"error":"denied"}'; end if;
  return coalesce((select jsonb_object_agg(g.app, private.part(g.data, 'hist')) from public.progress g where g.user_id = sid), '{}');
end $$;

/* ---------- Học sinh ---------- */
create function public.my_classes() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'teacher', coalesce(nullif(p.name, ''), p.username)) order by m.joined_at), '[]')
  from public.members m join public.classes c on c.id = m.class_id join public.profiles p on p.id = c.teacher_id where m.user_id = auth.uid() $$;

create function public.class_join(code text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); c public.classes; k text := private.clean_code(code);
begin
  if me is null then return '{"error":"login"}'; end if;
  if not public.allow_try('vl:' || me, 15, 3600) then return '{"error":"slow"}'; end if;
  select * into c from public.classes x where x.code = k for update;
  if not found then return '{"error":"ccode"}'; end if;
  if c.teacher_id = me then return '{"error":"own"}'; end if;
  if not exists (select 1 from public.members where class_id = c.id and user_id = me) then
    if (select count(*) from public.members where class_id = c.id) >= 120 then return '{"error":"full"}'; end if;
    if (select count(*) from public.members where user_id = me) >= 10 then return '{"error":"many"}'; end if;
    insert into public.members (class_id, user_id) values (c.id, me) on conflict do nothing;
  end if;
  return jsonb_build_object('id', c.id, 'name', c.name);
end $$;

create function public.class_leave(cid uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  delete from public.members where class_id = cid and user_id = auth.uid();
  return '{"ok":true}';
end $$;

/* ---------- Quyền gọi: chỉ người đã đăng nhập ---------- */
revoke execute on all functions in schema private from public, anon, authenticated;
revoke execute on function public.teacher_me(), public.teacher_claim(text), public.teacher_invite(), public.class_list(), public.class_create(text),
  public.class_rename(uuid, text), public.class_newcode(uuid), public.class_delete(uuid), public.class_kick(uuid, uuid), public.class_progress(uuid),
  public.student_history(uuid, uuid), public.my_classes(), public.class_join(text), public.class_leave(uuid) from public, anon;
grant execute on function public.teacher_me(), public.teacher_claim(text), public.teacher_invite(), public.class_list(), public.class_create(text),
  public.class_rename(uuid, text), public.class_newcode(uuid), public.class_delete(uuid), public.class_kick(uuid, uuid), public.class_progress(uuid),
  public.student_history(uuid, uuid), public.my_classes(), public.class_join(text), public.class_leave(uuid) to authenticated;
