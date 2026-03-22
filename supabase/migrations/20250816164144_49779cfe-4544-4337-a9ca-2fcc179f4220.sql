-- Phase 1: Critical Database Security Fixes

-- 1. First, ensure all properties have an owner_id set to the current authenticated user
UPDATE public.properties 
SET owner_id = '87104e5f-6757-4d26-9b43-178972c47d7c' 
WHERE owner_id IS NULL;

-- 2. Drop the existing public policies on properties table
DROP POLICY IF EXISTS "Allow public read properties" ON public.properties;
DROP POLICY IF EXISTS "Allow public insert properties" ON public.properties;
DROP POLICY IF EXISTS "Allow public update properties" ON public.properties;
DROP POLICY IF EXISTS "Allow public delete properties" ON public.properties;

-- 3. Create secure owner-only policies for properties
CREATE POLICY "Users can view their own properties" 
ON public.properties 
FOR SELECT 
USING (auth.uid() = owner_id);

CREATE POLICY "Users can create their own properties" 
ON public.properties 
FOR INSERT 
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own properties" 
ON public.properties 
FOR UPDATE 
USING (auth.uid() = owner_id)
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can delete their own properties" 
ON public.properties 
FOR DELETE 
USING (auth.uid() = owner_id);

-- 4. Enable RLS on monthly_register table and add owner-based policies
ALTER TABLE public.monthly_register ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their property monthly records" 
ON public.monthly_register 
FOR SELECT 
USING (EXISTS (
  SELECT 1 FROM public.properties p 
  WHERE p.id = monthly_register.property_id 
  AND p.owner_id = auth.uid()
));

CREATE POLICY "Users can create their property monthly records" 
ON public.monthly_register 
FOR INSERT 
WITH CHECK (EXISTS (
  SELECT 1 FROM public.properties p 
  WHERE p.id = monthly_register.property_id 
  AND p.owner_id = auth.uid()
));

CREATE POLICY "Users can update their property monthly records" 
ON public.monthly_register 
FOR UPDATE 
USING (EXISTS (
  SELECT 1 FROM public.properties p 
  WHERE p.id = monthly_register.property_id 
  AND p.owner_id = auth.uid()
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.properties p 
  WHERE p.id = monthly_register.property_id 
  AND p.owner_id = auth.uid()
));

CREATE POLICY "Users can delete their property monthly records" 
ON public.monthly_register 
FOR DELETE 
USING (EXISTS (
  SELECT 1 FROM public.properties p 
  WHERE p.id = monthly_register.property_id 
  AND p.owner_id = auth.uid()
));

-- 5. Add server-side email validation trigger
CREATE OR REPLACE FUNCTION public.validate_allowed_email()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only allow the specific email address
  IF NEW.email != 'ripjesus33@gmail.com' THEN
    RAISE EXCEPTION 'Access restricted to authorized email only';
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger on auth.users table for email validation
CREATE TRIGGER validate_email_on_signup
  BEFORE INSERT OR UPDATE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_allowed_email();

-- 6. Fix database function security by updating search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_owner_id()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.owner_id IS NULL THEN
    NEW.owner_id = auth.uid();
  END IF;
  RETURN NEW;
END;
$$;

-- Add trigger to automatically set owner_id on property creation
CREATE TRIGGER set_property_owner
  BEFORE INSERT ON public.properties
  FOR EACH ROW
  EXECUTE FUNCTION public.set_owner_id();