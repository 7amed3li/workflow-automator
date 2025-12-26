/*
  Warnings:

  - You are about to drop the column `anlıkGoruntu` on the `is_akisi_versiyonlari` table. All the data in the column will be lost.
  - You are about to drop the column `kullanilanlayOlaylar` on the `simulasyon_loglari` table. All the data in the column will be lost.
  - Added the required column `anlikGoruntu` to the `is_akisi_versiyonlari` table without a default value. This is not possible if the table is not empty.
  - Added the required column `kullanilanOlaylar` to the `simulasyon_loglari` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "is_akisi_versiyonlari" DROP COLUMN "anlıkGoruntu",
ADD COLUMN     "anlikGoruntu" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "is_akislari" ADD COLUMN     "alfabe" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "simulasyon_loglari" DROP COLUMN "kullanilanlayOlaylar",
ADD COLUMN     "kullanilanOlaylar" TEXT NOT NULL;
