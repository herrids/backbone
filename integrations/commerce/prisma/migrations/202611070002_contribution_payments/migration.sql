ALTER TABLE "ContributionPayment" ADD COLUMN "stripePaymentIntentId" TEXT;
ALTER TABLE "ContributionPayment" ADD COLUMN "isInitial" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "ContributionPayment" ADD COLUMN "refunded" INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX "ContributionPayment_stripePaymentIntentId_key" ON "ContributionPayment"("stripePaymentIntentId");
ALTER TABLE "ContributionPayment" ADD CONSTRAINT "ContributionPayment_refund_invariant" CHECK ("refunded" >= 0 AND "refunded" <= "amount");
