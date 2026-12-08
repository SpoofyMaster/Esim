-- SEO mission T9: where each sale came from.
ALTER TABLE "Order" ADD COLUMN "heardFrom" TEXT, ADD COLUMN "attribution" JSONB;
