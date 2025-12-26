// Versiyon Servisi - İş Akışı Versiyonlama

import prisma from '../prisma/client';
import { IsAkisiServisi } from './workflowService';
import { BulunamadiHatasi } from '../utils/exceptions';
import logger from '../utils/logger';
import { Durum, Gecis, IsAkisiVersiyon } from '@prisma/client';

export class VersiyonServisi {
    /**
     * İş akışının anlık görüntüsünü al (snapshot)
     */
    static async anlıkGoruntuOlustur(isAkisiId: string, veri?: {
        aciklama?: string;
        etiket?: string;
    }) {
        const isAkisi = await IsAkisiServisi.idIleGetir(isAkisiId);

        // Mevcut versiyon sayısını al
        const mevcutVersiyonSayisi = await prisma.isAkisiVersiyon.count({
            where: {
                isAkisiId,
                silinmeTarihi: null,
            },
        });

        // Tam snapshot oluştur (metadata + durumlar + geçişler)
        const snapshot = {
            metadata: {
                id: isAkisi.id,
                ad: isAkisi.ad,
                aciklama: isAkisi.aciklama,
                durum: isAkisi.durum,
                olusturulmaTarihi: isAkisi.olusturulmaTarihi,
                guncellemeTarihi: isAkisi.guncellemeTarihi,
            },
            durumlar: isAkisi.durumlar.map((d: Durum) => ({
                id: d.id,
                ad: d.ad,
                tip: d.tip,
                aciklama: d.aciklama,
                renk: d.renk,
                pozisyonX: d.pozisyonX,
                pozisyonY: d.pozisyonY,
            })),
            gecisler: isAkisi.gecisler.map((g: Gecis) => ({
                id: g.id,
                ad: g.ad,
                olay: g.olay,
                kosul: g.kosul,
                oncelik: g.oncelik,
                kaynakDurumId: g.kaynakDurumId,
                hedefDurumId: g.hedefDurumId,
            })),
            snapshotTarihi: new Date().toISOString(),
        };

        const versiyon = await prisma.isAkisiVersiyon.create({
            data: {
                isAkisiId,
                versiyonNumarasi: mevcutVersiyonSayisi + 1,
                aciklama: veri?.aciklama,
                anlikGoruntu: JSON.stringify(snapshot),
                etiket: veri?.etiket,
            },
        });

        logger.bilgi(`Yeni versiyon oluşturuldu: ${isAkisi.ad} v${versiyon.versiyonNumarasi}`, {
            versiyonId: versiyon.id,
        });

        return versiyon;
    }

    /**
     * Tüm versiyonları listele
     */
    static async versiyonlariListele(isAkisiId: string) {
        const versiyonlar = await prisma.isAkisiVersiyon.findMany({
            where: {
                isAkisiId,
                silinmeTarihi: null,
            },
            orderBy: {
                versiyonNumarasi: 'desc',
            },
        });

        return versiyonlar.map((v: IsAkisiVersiyon) => ({
            id: v.id,
            versiyonNumarasi: v.versiyonNumarasi,
            aciklama: v.aciklama,
            etiket: v.etiket,
            olusturulmaTarihi: v.olusturulmaTarihi,
        }));
    }

    /**
     * Versiyon detaylarını getir
     */
    static async versiyonDetay(versiyonId: string) {
        const versiyon = await prisma.isAkisiVersiyon.findFirst({
            where: {
                id: versiyonId,
                silinmeTarihi: null,
            },
        });

        if (!versiyon) {
            throw new BulunamadiHatasi('Versiyon bulunamadı');
        }

        const snapshot = JSON.parse(versiyon.anlikGoruntu);

        return {
            id: versiyon.id,
            versiyonNumarasi: versiyon.versiyonNumarasi,
            aciklama: versiyon.aciklama,
            etiket: versiyon.etiket,
            olusturulmaTarihi: versiyon.olusturulmaTarihi,
            snapshot,
        };
    }

    /**
     * Belirli bir versiyona geri dön (rollback)
     */
    static async geriDon(versiyonId: string) {
        const versiyon = await prisma.isAkisiVersiyon.findFirst({
            where: {
                id: versiyonId,
                silinmeTarihi: null,
            },
        });

        if (!versiyon) {
            throw new BulunamadiHatasi('Versiyon bulunamadı');
        }

        const snapshot = JSON.parse(versiyon.anlikGoruntu);
        const isAkisiId = versiyon.isAkisiId;

        // Mevcut durumları ve geçişleri soft delete yap
        await prisma.durum.updateMany({
            where: {
                isAkisiId,
                silinmeTarihi: null,
            },
            data: {
                silinmeTarihi: new Date(),
            },
        });

        await prisma.gecis.updateMany({
            where: {
                isAkisiId,
                silinmeTarihi: null,
            },
            data: {
                silinmeTarihi: new Date(),
            },
        });

        // Snapshot'tan durumları geri yükle
        for (const durum of snapshot.durumlar) {
            await prisma.durum.upsert({
                where: { id: durum.id },
                update: {
                    ad: durum.ad,
                    tip: durum.tip,
                    aciklama: durum.aciklama,
                    renk: durum.renk,
                    pozisyonX: durum.pozisyonX,
                    pozisyonY: durum.pozisyonY,
                    isAkisiId,
                    silinmeTarihi: null
                },
                create: {
                    id: durum.id,
                    ad: durum.ad,
                    tip: durum.tip,
                    aciklama: durum.aciklama,
                    renk: durum.renk,
                    pozisyonX: durum.pozisyonX,
                    pozisyonY: durum.pozisyonY,
                    isAkisiId,
                },
            });
        }

        // Snapshot'tan geçişleri geri yükle
        for (const gecis of snapshot.gecisler) {
            await prisma.gecis.upsert({
                where: { id: gecis.id },
                update: {
                    ad: gecis.ad,
                    olay: gecis.olay,
                    kosul: gecis.kosul,
                    oncelik: gecis.oncelik,
                    isAkisiId,
                    kaynakDurumId: gecis.kaynakDurumId,
                    hedefDurumId: gecis.hedefDurumId,
                    silinmeTarihi: null
                },
                create: {
                    id: gecis.id,
                    ad: gecis.ad,
                    olay: gecis.olay,
                    kosul: gecis.kosul,
                    oncelik: gecis.oncelik,
                    isAkisiId,
                    kaynakDurumId: gecis.kaynakDurumId,
                    hedefDurumId: gecis.hedefDurumId,
                },
            });
        }

        // İş akışı metadata'sını güncelle
        await prisma.isAkisi.update({
            where: { id: isAkisiId },
            data: {
                ad: snapshot.metadata.ad,
                aciklama: snapshot.metadata.aciklama,
                durum: snapshot.metadata.durum,
            },
        });

        logger.bilgi(`Versiyon geri yüklendi: v${versiyon.versiyonNumarasi}`, {
            isAkisiId,
            versiyonId,
        });

        return {
            mesaj: `Versiyon ${versiyon.versiyonNumarasi} başarıyla geri yüklendi`,
            versiyonNumarasi: versiyon.versiyonNumarasi,
            durumSayisi: snapshot.durumlar.length,
            gecisSayisi: snapshot.gecisler.length,
        };
    }

    /**
     * İki versiyon arasındaki farkları göster
     */
    static async versiyonFarki(versiyon1Id: string, versiyon2Id: string) {
        const [v1, v2] = await Promise.all([
            this.versiyonDetay(versiyon1Id),
            this.versiyonDetay(versiyon2Id),
        ]);

        const farklar = {
            durumFarki: {
                eklenen: v2.snapshot.durumlar.filter(
                    (d2: Durum) => !v1.snapshot.durumlar.find((d1: Durum) => d1.id === d2.id)
                ).length,
                silinen: v1.snapshot.durumlar.filter(
                    (d1: Durum) => !v2.snapshot.durumlar.find((d2: Durum) => d2.id === d1.id)
                ).length,
            },
            gecisFarki: {
                eklenen: v2.snapshot.gecisler.filter(
                    (g2: Gecis) => !v1.snapshot.gecisler.find((g1: Gecis) => g1.id === g2.id)
                ).length,
                silinen: v1.snapshot.gecisler.filter(
                    (g1: Gecis) => !v2.snapshot.gecisler.find((g2: Gecis) => g2.id === g1.id)
                ).length,
            },
        };

        return farklar;
    }
}
