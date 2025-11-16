/*
  Warnings:

  - Added the required column `operator` to the `Satellite` table without a default value. This is not possible if the table is not empty.
  - Added the required column `tle_orbit_data` to the `Satellite` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Satellite" ADD COLUMN     "operator" TEXT NOT NULL,
ADD COLUMN     "tle_orbit_data" TEXT NOT NULL;
