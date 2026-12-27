-- NOBTI: safe public queue position lookup and explicit WhatsApp consent.

alter table public.queue_entries
  add column if not exists whatsapp_opt_in boolean not null default false;

create or replace function public.set_ticket_whatsapp_optin(p_token text, p_opt_in boolean)
returns boolean
language sql
security definer
set search_path = public
as $function$
  with changed as (
    update public.queue_entries
    set whatsapp_opt_in = coalesce(p_opt_in, false)
    where public_token = p_token
    returning 1
  )
  select exists(select 1 from changed);
$function$;

revoke all on function public.set_ticket_whatsapp_optin(text, boolean) from public;
grant execute on function public.set_ticket_whatsapp_optin(text, boolean) to anon, authenticated;

-- NOBTI: safe public queue position lookup by unguessable ticket token.
-- Run this migration in Supabase SQL Editor after the existing shops/queue_entries tables exist.

create or replace function public.get_ticket_position(p_token text)
returns table (
  ticket_number integer,
  status text,
  people_ahead integer,
  estimated_wait_minutes integer
)
language sql
security definer
set search_path = public
as $function$$
  select
    q.ticket_number,
    q.status::text,
    case
      when q.status = 'waiting' then
        (
          select count(*)::integer
          from public.queue_entries ahead
          where ahead.shop_id = q.shop_id
            and ahead.status = 'waiting'
            and ahead.ticket_number < q.ticket_number
        )
        +
        (
          select count(*)::integer
          from public.queue_entries active
          where active.shop_id = q.shop_id
            and active.status = 'serving'
            and active.ticket_number < q.ticket_number
        )
      else 0
    end as people_ahead,
    case
      when q.status = 'waiting' then
        (
          (
            select count(*)::integer
            from public.queue_entries ahead
            where ahead.shop_id = q.shop_id
              and ahead.status = 'waiting'
              and ahead.ticket_number < q.ticket_number
          )
          +
          (
            select count(*)::integer
            from public.queue_entries active
            where active.shop_id = q.shop_id
              and active.status = 'serving'
              and active.ticket_number < q.ticket_number
          )
        ) * coalesce(
          case
            when s.settings->>'avg_service_minutes' ~ '^[0-9]{1,3}$'
              then (s.settings->>'avg_service_minutes')::integer
            else null
          end,
          10
        )
      else 0
    end as estimated_wait_minutes
  from public.queue_entries q
  join public.shops s on s.id = q.shop_id
  where q.public_token = p_token
  limit 1;
$$;

revoke all on function public.get_ticket_position(text) from public;
grant execute on function public.get_ticket_position(text) to anon, authenticated;
