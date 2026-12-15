-- AlterTable
ALTER TABLE "Return" ADD COLUMN     "details" TEXT,
ADD COLUMN     "resolutionNote" TEXT;

-- CreateIndex
CREATE INDEX "Return_orderId_idx" ON "Return"("orderId");
