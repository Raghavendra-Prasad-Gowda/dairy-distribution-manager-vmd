-- First stock date a crate deposit counts for. NULL (all existing rows) means every date, as before.
ALTER TABLE "brands" ADD COLUMN "deposit_from" DATE;
ALTER TABLE "categories" ADD COLUMN "deposit_from" DATE;
ALTER TABLE "products" ADD COLUMN "deposit_from" DATE;
