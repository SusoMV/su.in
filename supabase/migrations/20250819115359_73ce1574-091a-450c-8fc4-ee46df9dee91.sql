-- Create storage bucket for contracts
INSERT INTO storage.buckets (id, name, public)
VALUES ('contratos', 'contratos', true);

-- Create RLS policies for contracts bucket
CREATE POLICY "Users can view their property contracts"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'contratos' AND
  EXISTS (
    SELECT 1
    FROM properties p
    WHERE p.id::text = split_part(name, '/', 1) AND
    p.owner_id = auth.uid()
  )
);

CREATE POLICY "Users can upload contracts for their properties"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'contratos' AND
  EXISTS (
    SELECT 1
    FROM properties p
    WHERE p.id::text = split_part(name, '/', 1) AND
    p.owner_id = auth.uid()
  )
);

CREATE POLICY "Users can delete their property contracts"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'contratos' AND
  EXISTS (
    SELECT 1
    FROM properties p
    WHERE p.id::text = split_part(name, '/', 1) AND
    p.owner_id = auth.uid()
  )
);