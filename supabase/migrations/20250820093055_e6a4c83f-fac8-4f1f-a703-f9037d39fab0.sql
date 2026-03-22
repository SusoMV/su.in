-- Create storage bucket for contracts
INSERT INTO storage.buckets (id, name, public)
VALUES ('contratos', 'contratos', true);

-- Create RLS policies for contracts bucket
CREATE POLICY "Users can view contract files"
ON storage.objects
FOR SELECT
USING (bucket_id = 'contratos');

CREATE POLICY "Users can upload contract files"
ON storage.objects
FOR INSERT
WITH CHECK (bucket_id = 'contratos');

CREATE POLICY "Users can delete contract files"
ON storage.objects
FOR DELETE
USING (bucket_id = 'contratos');