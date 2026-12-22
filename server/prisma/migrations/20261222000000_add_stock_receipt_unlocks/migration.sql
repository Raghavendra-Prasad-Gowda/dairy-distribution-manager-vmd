-- CreateTable
CREATE TABLE "stock_receipt_unlocks" (
    "id" SERIAL NOT NULL,
    "brand_id" INTEGER NOT NULL,
    "receipt_date" DATE NOT NULL,
    "unlocked_by" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stock_receipt_unlocks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "stock_receipt_unlocks_brand_id_receipt_date_key" ON "stock_receipt_unlocks"("brand_id", "receipt_date");

-- AddForeignKey
ALTER TABLE "stock_receipt_unlocks" ADD CONSTRAINT "stock_receipt_unlocks_brand_id_fkey" FOREIGN KEY ("brand_id") REFERENCES "brands"("id") ON DELETE CASCADE ON UPDATE CASCADE;
