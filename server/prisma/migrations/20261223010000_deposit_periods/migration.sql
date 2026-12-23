-- Keep on/off history instead of a single start date, so switching deposit off never changes past days.
-- NULL (all existing rows) means the current switch applies to every date.
ALTER TABLE "brands" DROP COLUMN "deposit_from", ADD COLUMN "deposit_periods" JSONB;
ALTER TABLE "categories" DROP COLUMN "deposit_from", ADD COLUMN "deposit_periods" JSONB;
ALTER TABLE "products" DROP COLUMN "deposit_from", ADD COLUMN "deposit_periods" JSONB;
