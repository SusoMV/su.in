-- Ensure table exists with required columns (will no-op if already exists)
create table if not exists public.monthly_register (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null,
  year int not null check (year between 1900 and 2100),
  month int not null check (month between 1 and 12),

  aluguer numeric(12,2) default 0.00, aluguer_pagado boolean default false,
  hipoteca numeric(12,2) default 0.00, hipoteca_pagado boolean default false,
  comunidade numeric(12,2) default 0.00, comunidade_pagado boolean default false,
  luz numeric(12,2) default 0.00, luz_pagado boolean default false,
  gas numeric(12,2) default 0.00, gas_pagado boolean default false,
  internet numeric(12,2) default 0.00, internet_pagado boolean default false,
  auga numeric(12,2) default 0.00, auga_pagado boolean default false,
  outros numeric(12,2) default 0.00, outros_pagado boolean default false,
  seguro numeric(12,2) default 0.00, seguro_pagado boolean default false,
  ibi numeric(12,2) default 0.00, ibi_pagado boolean default false,
  updated_at timestamptz default now(),
  unique(property_id, year, month)
);

-- Ensure unique constraint exists even if table pre-existed
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'monthly_register_unique_prop_year_month'
      AND conrelid = 'public.monthly_register'::regclass
  ) THEN
    ALTER TABLE public.monthly_register
      ADD CONSTRAINT monthly_register_unique_prop_year_month UNIQUE (property_id, year, month);
  END IF;
END$$;

-- Enable RLS and add permissive policy for anon only
alter table public.monthly_register enable row level security;
drop policy if exists anon_all_monthly_register on public.monthly_register;
create policy anon_all_monthly_register on public.monthly_register
for all to anon using (true) with check (true);

-- Optional: grant table privileges (RLS still applies)
grant select, insert, update, delete on public.monthly_register to anon, authenticated;

-- RPC: ensure record exists and return id
create or replace function public.ensure_monthly_register(p_property_id uuid, p_year int, p_month int)
returns uuid language plpgsql set search_path to 'public' as $$
declare v_id uuid;
begin
  select id into v_id from public.monthly_register
   where property_id = p_property_id and year = p_year and month = p_month;
  if v_id is null then
    insert into public.monthly_register(property_id, year, month)
    values (p_property_id, p_year, p_month)
    returning id into v_id;
  end if;
  return v_id;
end $$;

-- RPC: add amount to the correct concept and optionally mark paid
create or replace function public.add_amount_to_concept(
  p_property_id uuid, p_year int, p_month int,
  p_concept text, p_amount numeric, p_paid boolean default false
) returns void language plpgsql set search_path to 'public' as $$
begin
  perform public.ensure_monthly_register(p_property_id, p_year, p_month);
  update public.monthly_register
  set
    hipoteca   = case when lower(p_concept) = 'hipoteca' then coalesce(hipoteca,0) + p_amount else hipoteca end,
    comunidade = case when lower(p_concept) in ('comunidade','comunidad') then coalesce(comunidade,0) + p_amount else comunidade end,
    luz        = case when lower(p_concept) = 'luz' then coalesce(luz,0) + p_amount else luz end,
    gas        = case when lower(p_concept) = 'gas' then coalesce(gas,0) + p_amount else gas end,
    internet   = case when lower(p_concept) = 'internet' then coalesce(internet,0) + p_amount else internet end,
    auga       = case when lower(p_concept) in ('auga','agua') then coalesce(auga,0) + p_amount else auga end,
    outros     = case when lower(p_concept) in ('outros','otros') then coalesce(outros,0) + p_amount else outros end,
    seguro     = case when lower(p_concept) = 'seguro' then coalesce(seguro,0) + p_amount else seguro end,
    ibi        = case when lower(p_concept) = 'ibi' then coalesce(ibi,0) + p_amount else ibi end,

    hipoteca_pagado   = case when lower(p_concept) = 'hipoteca' then hipoteca_pagado or p_paid else hipoteca_pagado end,
    comunidade_pagado = case when lower(p_concept) in ('comunidade','comunidad') then comunidade_pagado or p_paid else comunidade_pagado end,
    luz_pagado        = case when lower(p_concept) = 'luz' then luz_pagado or p_paid else luz_pagado end,
    gas_pagado        = case when lower(p_concept) = 'gas' then gas_pagado or p_paid else gas_pagado end,
    internet_pagado   = case when lower(p_concept) = 'internet' then internet_pagado or p_paid else internet_pagado end,
    auga_pagado       = case when lower(p_concept) in ('auga','agua') then auga_pagado or p_paid else auga_pagado end,
    outros_pagado     = case when lower(p_concept) in ('outros','otros') then outros_pagado or p_paid else outros_pagado end,
    seguro_pagado     = case when lower(p_concept) = 'seguro' then seguro_pagado or p_paid else seguro_pagado end,
    ibi_pagado        = case when lower(p_concept) = 'ibi' then ibi_pagado or p_paid else ibi_pagado end
  where property_id = p_property_id and year = p_year and month = p_month;
end $$;

-- Allow anon/authenticated to call RPCs
grant execute on function public.ensure_monthly_register(uuid,int,int) to anon, authenticated;
grant execute on function public.add_amount_to_concept(uuid,int,int,text,numeric,boolean) to anon, authenticated;