-- CreateEnum
CREATE TYPE "LockerSize" AS ENUM ('SMALL', 'MEDIUM', 'LARGE');

-- CreateEnum
CREATE TYPE "LockerStatus" AS ENUM ('AVAILABLE', 'OCCUPIED');

-- CreateEnum
CREATE TYPE "PackageSize" AS ENUM ('SMALL', 'MEDIUM', 'LARGE');

-- CreateEnum
CREATE TYPE "PackageStatus" AS ENUM ('STORED', 'RETRIEVED');

-- CreateEnum
CREATE TYPE "PickupStatus" AS ENUM ('ACTIVE', 'USED');

-- CreateTable
CREATE TABLE "Lockers" (
    "Id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "Name" TEXT NOT NULL,
    "Size" "LockerSize" NOT NULL,
    "Status" "LockerStatus" NOT NULL DEFAULT 'AVAILABLE',
    "CreatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lockers_pkey" PRIMARY KEY ("Id")
);

-- CreateTable
CREATE TABLE "Packages" (
    "Id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "TrackingId" TEXT NOT NULL,
    "Size" "PackageSize" NOT NULL,
    "recipient_id" TEXT NOT NULL,
    "Status" "PackageStatus" NOT NULL DEFAULT 'STORED',
    "LockerId" UUID,
    "StoredAt" TIMESTAMP(3),
    "RetrievedAt" TIMESTAMP(3),
    "CreatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Packages_pkey" PRIMARY KEY ("Id")
);

-- CreateTable
CREATE TABLE "PickupCodes" (
    "Id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "Code" TEXT NOT NULL,
    "Status" "PickupStatus" NOT NULL DEFAULT 'ACTIVE',
    "PackageId" UUID NOT NULL,
    "LockerId" UUID NOT NULL,
    "CreatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "UpdatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PickupCodes_pkey" PRIMARY KEY ("Id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Lockers_Name_key" ON "Lockers"("Name");

-- CreateIndex
CREATE UNIQUE INDEX "Packages_TrackingId_key" ON "Packages"("TrackingId");

-- CreateIndex
CREATE UNIQUE INDEX "PickupCodes_Code_key" ON "PickupCodes"("Code");

-- CreateIndex
CREATE INDEX "PickupCodes_LockerId_Code_idx" ON "PickupCodes"("LockerId", "Code");

-- AddForeignKey
ALTER TABLE "Packages" ADD CONSTRAINT "Packages_LockerId_fkey" FOREIGN KEY ("LockerId") REFERENCES "Lockers"("Id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PickupCodes" ADD CONSTRAINT "PickupCodes_PackageId_fkey" FOREIGN KEY ("PackageId") REFERENCES "Packages"("Id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PickupCodes" ADD CONSTRAINT "PickupCodes_LockerId_fkey" FOREIGN KEY ("LockerId") REFERENCES "Lockers"("Id") ON DELETE RESTRICT ON UPDATE CASCADE;
