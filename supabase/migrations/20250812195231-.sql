-- Create helper function to keep updated_at current
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create table monthly_register if not exists
CREATE TABLE IF NOT EXISTS public.monthly_register (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  year int NOT NULL CHECK (year BETWEEN 1900 AND 2100),
  month int NOT NULL CHECK (month BETWEEN 1 AND 12),

  aluguer numeric(12,2) DEFAULT 0.00, aluguer_pagado boolean DEFAULT false,
  hipoteca numeric(12,2) DEFAULT 0.00, hipoteca_pagado boolean DEFAULT false,
  comunidade numeric(12,2) DEFAULT 0.00, comunidade_pagado boolean DEFAULT false,
  luz numeric(12,2) DEFAULT 0.00, luz_pagado boolean DEFAULT false,
  gas numeric(12,2) DEFAULT 0.00, gas_pagado boolean DEFAULT false,
  internet numeric(12,2) DEFAULT 0.00, internet_pagado boolean DEFAULT false,
  auga numeric(12,2) DEFAULT 0.00, auga_pagado boolean DEFAULT false,
  outros numeric(12,2) DEFAULT 0.00, outros_pagado boolean DEFAULT false,
  seguro numeric(12,2) DEFAULT 0.00, seguro_pagado boolean DEFAULT false,
  ibi numeric(12,2) DEFAULT 0.00, ibi_pagado boolean DEFAULT false,

  updated_at timestamptz DEFAULT now(),
  UNIQUE(property_id, year, month)
);

-- Helpful index for queries
CREATE INDEX IF NOT EXISTS idx_monthly_register_prop_year_month ON public.monthly_register(property_id, year, month);

-- Trigger to update updated_at
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'trg_monthly_register_updated_at'
  ) THEN
    CREATE TRIGGER trg_monthly_register_updated_at
    BEFORE UPDATE ON public.monthly_register
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- Ensure the app works without auth: disable RLS and grant anon basic DML
ALTER TABLE public.monthly_register DISABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.monthly_register TO anon;