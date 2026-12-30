-- Phiếu đánh giá in cho phụ huynh, lưu theo tài khoản giáo viên. Chạy sau lop-hoc.sql, chỉ thêm mới.
-- Không ai đọc thẳng được bảng này: trang web chỉ dùng các hàm dưới đây, và mỗi giáo viên chỉ chạm được phiếu của mình.

create table public.slips (
  teacher_id uuid not null references public.teachers(user_id) on delete cascade,
  id text not null check (id ~ '^[A-Za-z0-9]{1,40}$'),
  rev integer not null default 1,
  data jsonb not null check (jsonb_typeof(data) = 'object' and length(data::text) <= 200000),
  updated_at timestamptz not null default now(),
  primary key (teacher_id, id)
);
alter table public.slips enable row level security;
revoke all on public.slips from public, anon, authenticated;
grant all on public.slips to service_role;

create function public.slip_list() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_teacher() then return '{"error":"denied"}'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'rev', s.rev)) from public.slips s where s.teacher_id = auth.uid()), '[]');
end $$;

create function public.slip_get(ids text[]) returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_teacher() then return '{"error":"denied"}'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'rev', s.rev, 'data', s.data)) from public.slips s where s.teacher_id = auth.uid() and s.id = any(ids[1:100])), '[]');
end $$;

-- base là số bản mà máy đang có. Máy khác đã sửa trước thì báo conflict, không ghi đè. Phiếu đã bị xoá mà máy này còn sửa thì tạo lại
create function public.slip_save(sid text, base integer, data jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r integer; old jsonb;
begin
  if not private.is_teacher() then return '{"error":"denied"}'; end if;
  if sid is null or sid !~ '^[A-Za-z0-9]{1,40}$' or data is null or jsonb_typeof(data) <> 'object' or length(data::text) > 200000 then return '{"error":"bad"}'; end if;
  update public.slips s set data = slip_save.data, rev = s.rev + 1, updated_at = now() where s.teacher_id = me and s.id = sid and s.rev = base returning s.rev into r;
  if found then return jsonb_build_object('rev', r); end if;
  if (select count(*) from public.slips s where s.teacher_id = me) < 2000 then
    insert into public.slips (teacher_id, id, rev, data) values (me, sid, least(greatest(coalesce(base, 0), 0), 1000000) + 1, slip_save.data) on conflict (teacher_id, id) do nothing returning rev into r;
    if found then return jsonb_build_object('rev', r); end if;
  end if;
  select s.rev, s.data into r, old from public.slips s where s.teacher_id = me and s.id = sid;
  if not found then return '{"error":"toomany"}'; end if;
  if old = slip_save.data then return jsonb_build_object('rev', r); end if;   -- lần ghi trước đã tới nơi nhưng máy không nhận được trả lời
  return '{"error":"conflict"}';
end $$;

-- Chỉ xoá khi chưa ai sửa thêm từ bản mà máy đang có
create function public.slip_delete(sid text, base integer) returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_teacher() then return '{"error":"denied"}'; end if;
  delete from public.slips s where s.teacher_id = auth.uid() and s.id = sid and s.rev = base;
  return jsonb_build_object('gone', not exists (select 1 from public.slips s where s.teacher_id = auth.uid() and s.id = sid));
end $$;

revoke execute on function public.slip_list(), public.slip_get(text[]), public.slip_save(text, integer, jsonb), public.slip_delete(text, integer) from public, anon;
grant execute on function public.slip_list(), public.slip_get(text[]), public.slip_save(text, integer, jsonb), public.slip_delete(text, integer) to authenticated;
