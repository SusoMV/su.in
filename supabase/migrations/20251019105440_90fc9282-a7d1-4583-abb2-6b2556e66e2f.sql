-- Transfer all properties to the new user ripjesus33@gmail.com
-- This will make all related data (monthly_register, mortgages, invoices, etc.) 
-- accessible to this user through existing RLS policies

UPDATE properties 
SET owner_id = 'e0957fa0-3dd1-4308-a33a-a6d708d95109'
WHERE owner_id = '87104e5f-6757-4d26-9b43-178972c47d7c';