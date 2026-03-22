-- Reactivar el piso de A Coruña que estaba marcado como inactivo
UPDATE public.properties 
SET activo = true 
WHERE nome = 'A Coruña' AND activo = false;