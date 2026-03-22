-- Add columns to track which expenses are charged to tenants (repercutir ao inquilino)
ALTER TABLE public.monthly_register ADD COLUMN IF NOT EXISTS hipoteca_repercutir boolean DEFAULT false;
ALTER TABLE public.monthly_register ADD COLUMN IF NOT EXISTS comunidade_repercutir boolean DEFAULT false;
ALTER TABLE public.monthly_register ADD COLUMN IF NOT EXISTS luz_repercutir boolean DEFAULT false;
ALTER TABLE public.monthly_register ADD COLUMN IF NOT EXISTS gas_repercutir boolean DEFAULT false;
ALTER TABLE public.monthly_register ADD COLUMN IF NOT EXISTS internet_repercutir boolean DEFAULT false;
ALTER TABLE public.monthly_register ADD COLUMN IF NOT EXISTS auga_repercutir boolean DEFAULT false;
ALTER TABLE public.monthly_register ADD COLUMN IF NOT EXISTS outros_repercutir boolean DEFAULT false;
ALTER TABLE public.monthly_register ADD COLUMN IF NOT EXISTS seguro_repercutir boolean DEFAULT false;
ALTER TABLE public.monthly_register ADD COLUMN IF NOT EXISTS ibi_repercutir boolean DEFAULT false;