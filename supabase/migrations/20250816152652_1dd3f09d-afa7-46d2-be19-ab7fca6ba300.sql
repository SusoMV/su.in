-- Temporarily remove RLS policies to allow public access to properties
-- This is a quick fix to make properties visible without authentication
DROP POLICY IF EXISTS "Insert properties sets owner" ON public.properties;
DROP POLICY IF EXISTS "Select properties by owner" ON public.properties;
DROP POLICY IF EXISTS "Update properties by owner" ON public.properties;
DROP POLICY IF EXISTS "Delete properties by owner" ON public.properties;

-- Disable RLS temporarily on properties table
ALTER TABLE public.properties DISABLE ROW LEVEL SECURITY;

-- Create simple policies that allow basic operations
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read properties
CREATE POLICY "Allow public read properties" ON public.properties
  FOR SELECT USING (true);

-- Allow anyone to insert properties (for demo purposes)
CREATE POLICY "Allow public insert properties" ON public.properties
  FOR INSERT WITH CHECK (true);

-- Allow anyone to update properties
CREATE POLICY "Allow public update properties" ON public.properties
  FOR UPDATE USING (true);

-- Allow anyone to delete properties (set activo to false)
CREATE POLICY "Allow public delete properties" ON public.properties
  FOR DELETE USING (true);