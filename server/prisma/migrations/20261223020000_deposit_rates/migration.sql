-- Rate history, so a new deposit rate applies from the day it is saved. NULL = current rate for every date.
ALTER TABLE "brands" ADD COLUMN "deposit_rates" JSONB;
