-- Insertar los pisos por defecto incluyendo A Coruña
INSERT INTO public.properties (nome, enderezo, renda_mensual_estimada, activo) 
VALUES 
  ('Vilagarcía', 'Rúa Fermín Bouza Brey, nº12, 4º C', 0.00, true),
  ('Lugo', 'Rúa Rof Codina 47, 3ºB', 0.00, true),
  ('Vilalba', 'Rúa Cidade de Lugo 34, 5º 7', 0.00, true),
  ('A Coruña', 'Enderezo A Coruña', 0.00, true)
ON CONFLICT (nome) DO NOTHING;