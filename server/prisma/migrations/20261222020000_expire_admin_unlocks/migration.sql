-- AlterTable
ALTER TABLE "stock_receipt_unlocks" ADD COLUMN "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "stock_dispatches" ADD COLUMN "admin_unlocked_at" TIMESTAMP(3);

-- Entries already unlocked stay open until the next 3 AM IST after this migration.
UPDATE "stock_dispatches" SET "admin_unlocked_at" = (NOW() AT TIME ZONE 'UTC') WHERE "is_admin_unlocked";
