ALTER TABLE "Product" ALTER COLUMN "minimumAge" DROP NOT NULL;
ALTER TABLE "Product" ALTER COLUMN "minimumAge" DROP DEFAULT;
UPDATE "Product" SET "minimumAge" = NULL WHERE "containsAlcohol" = false;
ALTER TABLE "Product" ADD CONSTRAINT "Product_minimum_age_range" CHECK ("minimumAge" IS NULL OR ("minimumAge" >= 1 AND "minimumAge" <= 99));
