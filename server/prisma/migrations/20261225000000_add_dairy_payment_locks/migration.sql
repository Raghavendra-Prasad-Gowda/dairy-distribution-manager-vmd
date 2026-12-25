CREATE TABLE "dairy_payment_locks" (
    "id" SERIAL NOT NULL,
    "brand_id" INTEGER NOT NULL,
    "payment_date" DATE NOT NULL,
    "is_locked" BOOLEAN NOT NULL,
    "changed_by" TEXT NOT NULL,
    "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dairy_payment_locks_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "dairy_payment_locks_brand_id_payment_date_key" ON "dairy_payment_locks"("brand_id", "payment_date");

ALTER TABLE "dairy_payment_locks" ADD CONSTRAINT "dairy_payment_locks_brand_id_fkey"
    FOREIGN KEY ("brand_id") REFERENCES "brands"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Days already finalised before this release are locked for payments too.
INSERT INTO "dairy_payment_locks" ("brand_id", "payment_date", "is_locked", "changed_by", "changed_at")
SELECT "brand_id", "receipt_date", true, "unlocked_by", "changed_at"
FROM "stock_receipt_unlocks" WHERE "is_locked";
