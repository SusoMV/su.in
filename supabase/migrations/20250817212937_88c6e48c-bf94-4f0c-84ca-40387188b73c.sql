-- Add data_apertura column to mortgages table
ALTER TABLE public.mortgages 
ADD COLUMN data_apertura DATE;