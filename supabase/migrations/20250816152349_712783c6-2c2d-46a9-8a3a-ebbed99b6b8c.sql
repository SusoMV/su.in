-- Assign a default owner_id to existing properties
UPDATE properties 
SET owner_id = '00000000-0000-0000-0000-000000000000'::uuid 
WHERE owner_id IS NULL;