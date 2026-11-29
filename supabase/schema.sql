-- Pakkana Panchayat. Run once in the Supabase SQL editor.
-- The app talks to these tables with the service role key only.
-- Row level security is on and there are no policies, so the anon key cannot read citizen mobiles.

create table if not exists fund_receipts (
  id text primary key,
  financial_year text not null,
  fund_source text not null,
  sanction_order_no text not null,
  amount bigint not null check (amount > 0 and amount <= 10000000000),
  received_date date not null,
  remarks text not null default ''
);

create table if not exists expenditures (
  id text primary key,
  financial_year text not null,
  fund_source text not null,
  project_title text not null,
  category text not null,
  ward_number int not null check (ward_number between 1 and 8),
  contractor_name text not null,
  allocated_amount bigint not null check (allocated_amount > 0 and allocated_amount <= 10000000000),
  spent_amount bigint not null check (spent_amount >= 0 and spent_amount <= 10000000000),
  status text not null check (status in ('IN_PROGRESS', 'COMPLETED')),
  voucher_or_photo_url text not null default '',
  created_at timestamptz not null,
  check (spent_amount <= allocated_amount)
);

create table if not exists grievances (
  id text primary key,
  ticket_id text not null unique,
  citizen_name text not null,
  mobile_number text not null,
  ward_number int not null check (ward_number between 1 and 8),
  category text not null,
  subject text not null,
  description text not null,
  photo_url text not null default '',
  status text not null check (status in ('SUBMITTED', 'VERIFIED', 'IN_PROGRESS', 'RESOLVED')),
  admin_reply text,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

create table if not exists ticket_counters (
  year int primary key,
  n int not null check (n >= 0)
);

create table if not exists rate_hits (
  bucket text primary key,
  n int not null,
  reset_at timestamptz not null
);

create index if not exists fund_receipts_fy_idx on fund_receipts (financial_year);
create index if not exists expenditures_fy_idx on expenditures (financial_year);
create index if not exists grievances_mobile_idx on grievances (mobile_number);

alter table fund_receipts enable row level security;
alter table expenditures enable row level security;
alter table grievances enable row level security;
alter table ticket_counters enable row level security;
alter table rate_hits enable row level security;

revoke all on fund_receipts, expenditures, grievances, ticket_counters, rate_hits from anon, authenticated;
grant select, insert, update, delete on fund_receipts, expenditures, grievances, ticket_counters, rate_hits to service_role;

-- Next GRV-<year>-<nnn>. Atomic, so two submissions cannot take the same number.
create or replace function public.next_ticket(p_year int)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v int;
begin
  if p_year < 2000 or p_year > 2100 then
    raise exception 'bad year';
  end if;
  insert into ticket_counters as c (year, n)
  values (p_year, 1)
  on conflict (year) do update set n = c.n + 1
  returning n into v;
  return 'GRV-' || p_year::text || '-' || lpad(v::text, 3, '0');
end;
$$;

-- Sliding counter. Resets when reset_at is in the past.
create or replace function public.hit_rate(p_bucket text, p_ttl int)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v int;
begin
  if p_ttl < 1 or p_ttl > 604800 or length(p_bucket) < 1 or length(p_bucket) > 200 then
    raise exception 'bad rate limit';
  end if;
  insert into rate_hits as h (bucket, n, reset_at)
  values (p_bucket, 1, now() + (p_ttl * interval '1 second'))
  on conflict (bucket) do update
    set n = case when h.reset_at <= now() then 1 else h.n + 1 end,
        reset_at = case when h.reset_at <= now() then now() + (p_ttl * interval '1 second') else h.reset_at end
  returning n into v;
  return v;
end;
$$;

revoke all on function public.next_ticket(int) from public, anon, authenticated;
revoke all on function public.hit_rate(text, int) from public, anon, authenticated;
grant execute on function public.next_ticket(int) to service_role;
grant execute on function public.hit_rate(text, int) to service_role;
