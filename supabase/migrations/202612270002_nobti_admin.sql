-- NOBTI owner admin access and shop activation controls.
create table if not exists public.nobti_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.nobti_admins enable row level security;
revoke all on public.nobti_admins from anon, authenticated;
grant select on public.nobti_admins to authenticated;

-- Initial platform owner account (existing NOBTI auth user).
insert into public.nobti_admins(user_id)
select id from auth.users where email = 'anaslaghouasli@nobti.local'
on conflict (user_id) do nothing;

create or replace function public.is_nobti_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.nobti_admins a where a.user_id = (select auth.uid()));
$$;
revoke all on function public.is_nobti_admin() from public;
grant execute on function public.is_nobti_admin() to authenticated;

drop policy if exists "NOBTI admins view all shops" on public.shops;
create policy "NOBTI admins view all shops" on public.shops
for select to authenticated using ((select public.is_nobti_admin()));

drop policy if exists "NOBTI admins update shop activation" on public.shops;
create policy "NOBTI admins update shop activation" on public.shops
for update to authenticated using ((select public.is_nobti_admin()))
with check ((select public.is_nobti_admin()));

create or replace function public.nobti_admin_shop_stats()
returns table (shop_id uuid, waiting_count bigint, serving_count bigint, done_count bigint)
language plpgsql stable security definer set search_path = ''
as $$
begin
  if not public.is_nobti_admin() then raise exception 'غير مسموح'; end if;
  return query
    select s.id,
      count(q.id) filter (where q.status = 'waiting'),
      count(q.id) filter (where q.status = 'serving'),
      count(q.id) filter (where q.status = 'done')
    from public.shops s left join public.queue_entries q on q.shop_id = s.id
    group by s.id;
end;
$$;
revoke all on function public.nobti_admin_shop_stats() from public;
grant execute on function public.nobti_admin_shop_stats() to authenticated;
