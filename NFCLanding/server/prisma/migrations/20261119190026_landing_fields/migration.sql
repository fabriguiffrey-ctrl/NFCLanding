-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Business" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "ownerId" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT '',
    "tagline" TEXT NOT NULL DEFAULT '',
    "description" TEXT NOT NULL DEFAULT '',
    "logoEmoji" TEXT NOT NULL DEFAULT '🏪',
    "brandColor" TEXT NOT NULL DEFAULT '#4d5bd3',
    "brandDark" TEXT NOT NULL DEFAULT '#2a1710',
    "brandAccent" TEXT NOT NULL DEFAULT '',
    "commerceEnabled" BOOLEAN NOT NULL DEFAULT true,
    "feedbackEnabled" BOOLEAN NOT NULL DEFAULT true,
    "fulfillmentModes" TEXT NOT NULL DEFAULT '["pickup"]',
    "feedbackTitle" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL DEFAULT '',
    "whatsapp" TEXT NOT NULL DEFAULT '',
    "instagram" TEXT NOT NULL DEFAULT '',
    "address" TEXT NOT NULL DEFAULT '',
    "hours" TEXT NOT NULL DEFAULT '',
    "reviewUrl" TEXT NOT NULL DEFAULT '',
    "mapUrl" TEXT NOT NULL DEFAULT '',
    "plan" TEXT NOT NULL DEFAULT 'FREE',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Business_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Business" ("address", "brandColor", "category", "createdAt", "description", "hours", "id", "instagram", "logoEmoji", "mapUrl", "name", "ownerId", "phone", "plan", "reviewUrl", "slug", "status", "tagline", "updatedAt", "whatsapp") SELECT "address", "brandColor", "category", "createdAt", "description", "hours", "id", "instagram", "logoEmoji", "mapUrl", "name", "ownerId", "phone", "plan", "reviewUrl", "slug", "status", "tagline", "updatedAt", "whatsapp" FROM "Business";
DROP TABLE "Business";
ALTER TABLE "new_Business" RENAME TO "Business";
CREATE UNIQUE INDEX "Business_ownerId_key" ON "Business"("ownerId");
CREATE UNIQUE INDEX "Business_slug_key" ON "Business"("slug");
CREATE INDEX "Business_ownerId_idx" ON "Business"("ownerId");
CREATE INDEX "Business_status_idx" ON "Business"("status");
CREATE INDEX "Business_plan_idx" ON "Business"("plan");
CREATE TABLE "new_Point" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "businessId" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'NFC',
    "location" TEXT NOT NULL DEFAULT '',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "overrides" TEXT NOT NULL DEFAULT '{"actions":{}}',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Point_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Point" ("active", "businessId", "createdAt", "id", "location", "name", "publicId", "type", "updatedAt") SELECT "active", "businessId", "createdAt", "id", "location", "name", "publicId", "type", "updatedAt" FROM "Point";
DROP TABLE "Point";
ALTER TABLE "new_Point" RENAME TO "Point";
CREATE UNIQUE INDEX "Point_publicId_key" ON "Point"("publicId");
CREATE INDEX "Point_businessId_idx" ON "Point"("businessId");
CREATE INDEX "Point_active_idx" ON "Point"("active");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
