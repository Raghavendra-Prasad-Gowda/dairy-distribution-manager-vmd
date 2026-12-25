CREATE TABLE "salesperson_payment_locks" (
    "id" SERIAL NOT NULL,
    "salesperson_id" INTEGER NOT NULL,
    "payment_date" DATE NOT NULL,
    "is_locked" BOOLEAN NOT NULL,
    "changed_by" TEXT NOT NULL,
    "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "salesperson_payment_locks_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "salesperson_payment_locks_salesperson_id_payment_date_key"
    ON "salesperson_payment_locks"("salesperson_id", "payment_date");

ALTER TABLE "salesperson_payment_locks" ADD CONSTRAINT "salesperson_payment_locks_salesperson_id_fkey"
    FOREIGN KEY ("salesperson_id") REFERENCES "salespeople"("id") ON DELETE CASCADE ON UPDATE CASCADE;
