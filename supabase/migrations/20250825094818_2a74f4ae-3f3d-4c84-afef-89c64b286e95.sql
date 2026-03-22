-- Create storage bucket for ad images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('ad-images', 'ad-images', true);

-- Create storage policies for ad images
CREATE POLICY "Public access to ad images" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'ad-images');

CREATE POLICY "Users can upload ad images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'ad-images' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can update their ad images" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'ad-images' AND auth.uid() IS NOT NULL);

CREATE POLICY "Users can delete their ad images" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'ad-images' AND auth.uid() IS NOT NULL);

-- Add an images column to the listings table to store image URLs
ALTER TABLE public.listings 
ADD COLUMN IF NOT EXISTS images JSONB DEFAULT '[]';

-- Check what values are allowed for estado
SELECT unnest(enum_range(NULL::listings_estado_enum)) as allowed_values;