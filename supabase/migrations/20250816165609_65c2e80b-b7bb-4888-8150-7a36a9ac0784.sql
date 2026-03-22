-- Ensure properties automatically get owner_id on insert
DROP TRIGGER IF EXISTS set_properties_owner ON public.properties;
CREATE TRIGGER set_properties_owner
BEFORE INSERT ON public.properties
FOR EACH ROW
EXECUTE FUNCTION public.set_owner_id();

-- Assign proper owner_id to legacy properties using the owner of 'A Coruña'
WITH corunna AS (
  SELECT owner_id FROM public.properties WHERE nome = 'A Coruña' LIMIT 1
)
UPDATE public.properties p
SET owner_id = (SELECT owner_id FROM corunna)
WHERE p.owner_id IS NULL OR p.owner_id = '00000000-0000-0000-0000-000000000000';

-- Make sure all properties are active
UPDATE public.properties SET activo = true WHERE activo = false;