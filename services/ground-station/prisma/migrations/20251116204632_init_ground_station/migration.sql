-- CreateTable
CREATE TABLE "GroundStation" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "antennas" INTEGER NOT NULL,
    "supportedFrequencies" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "GroundStation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PassWindow" (
    "id" TEXT NOT NULL,
    "satelliteId" TEXT NOT NULL,
    "groundStationId" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PassWindow_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PassWindow_satelliteId_idx" ON "PassWindow"("satelliteId");

-- CreateIndex
CREATE INDEX "PassWindow_groundStationId_idx" ON "PassWindow"("groundStationId");
