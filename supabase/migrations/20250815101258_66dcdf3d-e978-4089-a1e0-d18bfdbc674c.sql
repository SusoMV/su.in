-- Primero añadir el piso A Coruña a la tabla properties si no existe
INSERT INTO public.properties (id, nome, enderezo, renda_mensual_estimada, activo, owner_id) 
VALUES 
  (gen_random_uuid(), 'A Coruña', 'Enderezo A Coruña', 0.00, true, auth.uid())
ON CONFLICT DO NOTHING;

-- Crear trigger para asignar owner_id automáticamente
CREATE OR REPLACE FUNCTION public.set_owner_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.owner_id IS NULL THEN
    NEW.owner_id = auth.uid();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Aplicar trigger a la tabla properties
CREATE TRIGGER set_properties_owner_id
  BEFORE INSERT ON public.properties
  FOR EACH ROW
  EXECUTE FUNCTION public.set_owner_id();