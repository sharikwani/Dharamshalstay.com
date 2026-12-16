-- migration-v61: whole-property sold out. Run once in the Supabase SQL editor. Safe to re-run.
-- sold_out_until = the first date guests can check in again; null = open. Bookings and enquiries with an
-- earlier check-in are refused, and the hotel page shows a notice. Set from Admin > Properties > Availability.
ALTER TABLE properties ADD COLUMN IF NOT EXISTS sold_out_until DATE;
