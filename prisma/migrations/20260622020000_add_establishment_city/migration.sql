ALTER TABLE "Establishment" ADD COLUMN "city" TEXT;
CREATE UNIQUE INDEX "Establishment_city_name_key" ON "Establishment"("city", "name");
