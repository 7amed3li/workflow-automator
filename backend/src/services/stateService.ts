// Durum Servisi - Durum Yönetimi

import prisma from '../prisma/client';
import { BulunamadiHatasi } from '../utils/exceptions';
import logger from '../utils/logger';

export class DurumServisi {
    /**
     * Yeni durum ekle
     */
    static async ekle(veri: {
        ad: string;
        tip: string;
        aciklama?: string;
        renk?: string;
        pozisyonX?: number;
        pozisyonY?: number;
        isAkisiId: string;
    }) {
        // İş akışının varlığını kontrol et
        const isAkisi = await prisma.isAkisi.findFirst({
            where: { id: veri.isAkisiId, silinmeTarihi: null },
        });

        if (!isAkisi) {
            throw new BulunamadiHatasi('İş akışı bulunamadı');
        }

        const durum = await prisma.durum.create({
            data: {
                ad: veri.ad,
                tip: veri.tip,
                aciklama: veri.aciklama,
                renk: veri.renk || '#3B82F6',
                pozisyonX: veri.pozisyonX,
                pozisyonY: veri.pozisyonY,
                isAkisiId: veri.isAkisiId,
            },
        });

        logger.bilgi(`Yeni durum eklendi: ${durum.ad}`, { id: durum.id, tip: durum.tip });
        return durum;
    }

    /**
     * Durumu güncelle
     */
    static async guncelle(id: string, veri: {
        ad?: string;
        tip?: string;
        aciklama?: string;
        renk?: string;
        pozisyonX?: number;
        pozisyonY?: number;
    }) {
        const mevcutDurum = await prisma.durum.findFirst({
            where: { id, silinmeTarihi: null },
        });

        if (!mevcutDurum) {
            throw new BulunamadiHatasi('Durum bulunamadı');
        }

        const guncellenmis = await prisma.durum.update({
            where: { id },
            data: veri,
        });

        logger.bilgi(`Durum güncellendi: ${guncellenmis.ad}`, { id });
        return guncellenmis;
    }

    /**
     * Durumu sil (soft delete)
     */
    static async sil(id: string) {
        const mevcutDurum = await prisma.durum.findFirst({
            where: { id, silinmeTarihi: null },
        });

        if (!mevcutDurum) {
            throw new BulunamadiHatasi('Durum bulunamadı');
        }

        // Bu duruma bağlı geçişleri de sil
        await prisma.gecis.updateMany({
            where: {
                OR: [{ kaynakDurumId: id }, { hedefDurumId: id }],
                silinmeTarihi: null,
            },
            data: {
                silinmeTarihi: new Date(),
            },
        });

        await prisma.durum.update({
            where: { id },
            data: {
                silinmeTarihi: new Date(),
            },
        });

        logger.bilgi(`Durum silindi: ${mevcutDurum.ad}`, { id });
        return { mesaj: 'Durum ve ilgili geçişler başarıyla silindi' };
    }

    /**
     * İş akışının tüm durumlarını listele
     */
    static async listele(isAkisiId: string) {
        const durumlar = await prisma.durum.findMany({
            where: {
                isAkisiId,
                silinmeTarihi: null,
            },
            orderBy: {
                olusturulmaTarihi: 'asc',
            },
        });

        return durumlar;
    }

    /**
     * Durum detaylarını getir
     */
    static async idIleGetir(id: string) {
        const durum = await prisma.durum.findFirst({
            where: { id, silinmeTarihi: null },
            include: {
                cikisGecisleri: {
                    where: { silinmeTarihi: null },
                },
                girisGecisleri: {
                    where: { silinmeTarihi: null },
                },
            },
        });

        if (!durum) {
            throw new BulunamadiHatasi('Durum bulunamadı');
        }

        return durum;
    }
}
