/*
  Warnings:

  - You are about to drop the `ErrorLog` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ExportHistory` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `SimulationLog` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `State` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Transition` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `ValidatorResult` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Workflow` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `WorkflowVersion` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "ExportHistory" DROP CONSTRAINT "ExportHistory_workflowId_fkey";

-- DropForeignKey
ALTER TABLE "SimulationLog" DROP CONSTRAINT "SimulationLog_workflowId_fkey";

-- DropForeignKey
ALTER TABLE "State" DROP CONSTRAINT "State_workflowId_fkey";

-- DropForeignKey
ALTER TABLE "Transition" DROP CONSTRAINT "Transition_fromStateId_fkey";

-- DropForeignKey
ALTER TABLE "Transition" DROP CONSTRAINT "Transition_toStateId_fkey";

-- DropForeignKey
ALTER TABLE "Transition" DROP CONSTRAINT "Transition_workflowId_fkey";

-- DropForeignKey
ALTER TABLE "ValidatorResult" DROP CONSTRAINT "ValidatorResult_workflowId_fkey";

-- DropForeignKey
ALTER TABLE "Workflow" DROP CONSTRAINT "Workflow_userId_fkey";

-- DropForeignKey
ALTER TABLE "WorkflowVersion" DROP CONSTRAINT "WorkflowVersion_workflowId_fkey";

-- DropTable
DROP TABLE "ErrorLog";

-- DropTable
DROP TABLE "ExportHistory";

-- DropTable
DROP TABLE "SimulationLog";

-- DropTable
DROP TABLE "State";

-- DropTable
DROP TABLE "Transition";

-- DropTable
DROP TABLE "User";

-- DropTable
DROP TABLE "ValidatorResult";

-- DropTable
DROP TABLE "Workflow";

-- DropTable
DROP TABLE "WorkflowVersion";

-- CreateTable
CREATE TABLE "kullanicilar" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "sifre" TEXT NOT NULL,
    "adSoyad" TEXT NOT NULL,
    "rol" TEXT NOT NULL DEFAULT 'kullanici',
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "olusturulmaTarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "guncellemeTarihi" TIMESTAMP(3) NOT NULL,
    "silinmeTarihi" TIMESTAMP(3),

    CONSTRAINT "kullanicilar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "is_akislari" (
    "id" TEXT NOT NULL,
    "ad" TEXT NOT NULL,
    "aciklama" TEXT,
    "durum" TEXT NOT NULL DEFAULT 'taslak',
    "kullaniciId" TEXT NOT NULL,
    "olusturulmaTarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "guncellemeTarihi" TIMESTAMP(3) NOT NULL,
    "silinmeTarihi" TIMESTAMP(3),

    CONSTRAINT "is_akislari_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "durumlar" (
    "id" TEXT NOT NULL,
    "ad" TEXT NOT NULL,
    "tip" TEXT NOT NULL,
    "aciklama" TEXT,
    "renk" TEXT DEFAULT '#3B82F6',
    "pozisyonX" DOUBLE PRECISION,
    "pozisyonY" DOUBLE PRECISION,
    "isAkisiId" TEXT NOT NULL,
    "olusturulmaTarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "guncellemeTarihi" TIMESTAMP(3) NOT NULL,
    "silinmeTarihi" TIMESTAMP(3),

    CONSTRAINT "durumlar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "gecisler" (
    "id" TEXT NOT NULL,
    "ad" TEXT NOT NULL,
    "olay" TEXT NOT NULL,
    "kosul" TEXT,
    "oncelik" INTEGER NOT NULL DEFAULT 0,
    "isAkisiId" TEXT NOT NULL,
    "kaynakDurumId" TEXT NOT NULL,
    "hedefDurumId" TEXT NOT NULL,
    "olusturulmaTarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "guncellemeTarihi" TIMESTAMP(3) NOT NULL,
    "silinmeTarihi" TIMESTAMP(3),

    CONSTRAINT "gecisler_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dogrulama_sonuclari" (
    "id" TEXT NOT NULL,
    "isAkisiId" TEXT NOT NULL,
    "gecerli" BOOLEAN NOT NULL,
    "hatalar" TEXT NOT NULL,
    "uyarilar" TEXT,
    "kuralSonuclari" TEXT NOT NULL,
    "olusturulmaTarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "guncellemeTarihi" TIMESTAMP(3) NOT NULL,
    "silinmeTarihi" TIMESTAMP(3),

    CONSTRAINT "dogrulama_sonuclari_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "simulasyon_loglari" (
    "id" TEXT NOT NULL,
    "isAkisiId" TEXT NOT NULL,
    "basarili" BOOLEAN NOT NULL,
    "baslangicDurumu" TEXT NOT NULL,
    "bitisDurumu" TEXT,
    "izlenenYol" TEXT NOT NULL,
    "kullanilanlayOlaylar" TEXT NOT NULL,
    "hataMesaji" TEXT,
    "sureMilisaniye" INTEGER,
    "olusturulmaTarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "guncellemeTarihi" TIMESTAMP(3) NOT NULL,
    "silinmeTarihi" TIMESTAMP(3),

    CONSTRAINT "simulasyon_loglari_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "is_akisi_versiyonlari" (
    "id" TEXT NOT NULL,
    "isAkisiId" TEXT NOT NULL,
    "versiyonNumarasi" INTEGER NOT NULL,
    "aciklama" TEXT,
    "anlıkGoruntu" TEXT NOT NULL,
    "etiket" TEXT,
    "olusturulmaTarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "guncellemeTarihi" TIMESTAMP(3) NOT NULL,
    "silinmeTarihi" TIMESTAMP(3),

    CONSTRAINT "is_akisi_versiyonlari_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disa_aktarim_gecmisi" (
    "id" TEXT NOT NULL,
    "isAkisiId" TEXT NOT NULL,
    "format" TEXT NOT NULL,
    "dosyaYolu" TEXT,
    "dosyaBoyutu" INTEGER,
    "basarili" BOOLEAN NOT NULL DEFAULT true,
    "hataMesaji" TEXT,
    "olusturulmaTarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "guncellemeTarihi" TIMESTAMP(3) NOT NULL,
    "silinmeTarihi" TIMESTAMP(3),

    CONSTRAINT "disa_aktarim_gecmisi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hata_loglari" (
    "id" TEXT NOT NULL,
    "seviye" TEXT NOT NULL,
    "mesaj" TEXT NOT NULL,
    "yigin" TEXT,
    "kaynak" TEXT,
    "kullaniciId" TEXT,
    "istekYolu" TEXT,
    "istekMetodu" TEXT,
    "olusturulmaTarihi" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "guncellemeTarihi" TIMESTAMP(3) NOT NULL,
    "silinmeTarihi" TIMESTAMP(3),

    CONSTRAINT "hata_loglari_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "kullanicilar_email_key" ON "kullanicilar"("email");

-- AddForeignKey
ALTER TABLE "is_akislari" ADD CONSTRAINT "is_akislari_kullaniciId_fkey" FOREIGN KEY ("kullaniciId") REFERENCES "kullanicilar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "durumlar" ADD CONSTRAINT "durumlar_isAkisiId_fkey" FOREIGN KEY ("isAkisiId") REFERENCES "is_akislari"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gecisler" ADD CONSTRAINT "gecisler_isAkisiId_fkey" FOREIGN KEY ("isAkisiId") REFERENCES "is_akislari"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gecisler" ADD CONSTRAINT "gecisler_kaynakDurumId_fkey" FOREIGN KEY ("kaynakDurumId") REFERENCES "durumlar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "gecisler" ADD CONSTRAINT "gecisler_hedefDurumId_fkey" FOREIGN KEY ("hedefDurumId") REFERENCES "durumlar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dogrulama_sonuclari" ADD CONSTRAINT "dogrulama_sonuclari_isAkisiId_fkey" FOREIGN KEY ("isAkisiId") REFERENCES "is_akislari"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "simulasyon_loglari" ADD CONSTRAINT "simulasyon_loglari_isAkisiId_fkey" FOREIGN KEY ("isAkisiId") REFERENCES "is_akislari"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "is_akisi_versiyonlari" ADD CONSTRAINT "is_akisi_versiyonlari_isAkisiId_fkey" FOREIGN KEY ("isAkisiId") REFERENCES "is_akislari"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disa_aktarim_gecmisi" ADD CONSTRAINT "disa_aktarim_gecmisi_isAkisiId_fkey" FOREIGN KEY ("isAkisiId") REFERENCES "is_akislari"("id") ON DELETE CASCADE ON UPDATE CASCADE;
