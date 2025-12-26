// Geçiş Servisi - Geçiş Yönetimi

import prisma from '../prisma/client';
import { BulunamadiHatasi } from '../utils/exceptions';
import logger from '../utils/logger';

export class GecisServisi {
    /**
     * Yeni geçiş ekle
     */
    static async ekle(veri: {
        ad: string;
        olay: string;
        kosul?: string;
        oncelik?: number;
        isAkisiId: string;
        kaynakDurumId: string;
        hedefDurumId: string;
    }) {
        // İş akışının varlığını kontrol et
        const isAkisi = await prisma.isAkisi.findFirst({
            where: { id: veri.isAkisiId, silinmeTarihi: null },
        });

        if (!isAkisi) {
            throw new BulunamadiHatasi('İş akışı bulunamadı');
        }

        // Kaynak ve hedef durumların varlığını kontrol et
        const [kaynakDurum, hedefDurum] = await Promise.all([
            prisma.durum.findFirst({
                where: { id: veri.kaynakDurumId },
            }),
            prisma.durum.findFirst({
                where: { id: veri.hedefDurumId },
            }),
        ]);

        if (!kaynakDurum || kaynakDurum.silinmeTarihi) {
            throw new BulunamadiHatasi('Kaynak durum bulunamadı');
        }

        if (!hedefDurum || hedefDurum.silinmeTarihi) {
            throw new BulunamadiHatasi('Hedef durum bulunamadı');
        }

        const gecis = await prisma.gecis.create({
            data: {
                ad: veri.ad,
                olay: veri.olay,
                kosul: veri.kosul,
                oncelik: veri.oncelik || 0,
                isAkisiId: veri.isAkisiId,
                kaynakDurumId: veri.kaynakDurumId,
                hedefDurumId: veri.hedefDurumId,
            },
            include: {
                kaynakDurum: true,
                hedefDurum: true,
            },
        });

        logger.bilgi(`Yeni geçiş eklendi: ${gecis.ad}`, {
            id: gecis.id,
            olay: gecis.olay,
        });
        return gecis;
    }

    /**
     * Geçişi güncelle
     */
    static async guncelle(id: string, veri: {
        ad?: string;
        olay?: string;
        kosul?: string;
        oncelik?: number;
        kaynakDurumId?: string;
        hedefDurumId?: string;
    }) {
        const mevcutGecis = await prisma.gecis.findFirst({
            where: { id, silinmeTarihi: null },
        });

        if (!mevcutGecis) {
            throw new BulunamadiHatasi('Geçiş bulunamadı');
        }

        // Eğer kaynak veya hedef değişiyorsa, durumların varlığını kontrol et
        if (veri.kaynakDurumId) {
            const kaynakDurum = await prisma.durum.findFirst({
                where: { id: veri.kaynakDurumId, silinmeTarihi: null },
            });
            if (!kaynakDurum) {
                throw new BulunamadiHatasi('Kaynak durum bulunamadı');
            }
        }

        if (veri.hedefDurumId) {
            const hedefDurum = await prisma.durum.findFirst({
                where: { id: veri.hedefDurumId, silinmeTarihi: null },
            });
            if (!hedefDurum) {
                throw new BulunamadiHatasi('Hedef durum bulunamadı');
            }
        }

        const guncellenmis = await prisma.gecis.update({
            where: { id },
            data: veri,
            include: {
                kaynakDurum: true,
                hedefDurum: true,
            },
        });

        logger.bilgi(`Geçiş güncellendi: ${guncellenmis.ad}`, { id });
        return guncellenmis;
    }

    /**
     * Geçişi sil (soft delete)
     */
    static async sil(id: string) {
        const mevcutGecis = await prisma.gecis.findFirst({
            where: { id, silinmeTarihi: null },
        });

        if (!mevcutGecis) {
            throw new BulunamadiHatasi('Geçiş bulunamadı');
        }

        await prisma.gecis.update({
            where: { id },
            data: {
                silinmeTarihi: new Date(),
            },
        });

        logger.bilgi(`Geçiş silindi: ${mevcutGecis.ad}`, { id });
        return { mesaj: 'Geçiş başarıyla silindi' };
    }

    /**
     * İş akışının tüm geçişlerini listele
     */
    static async listele(isAkisiId: string) {
        const gecisler = await prisma.gecis.findMany({
            where: {
                isAkisiId,
                silinmeTarihi: null,
            },
            include: {
                kaynakDurum: true,
                hedefDurum: true,
            },
            orderBy: {
                oncelik: 'desc',
            },
        });

        return gecisler;
    }

    /**
     * Geçiş detaylarını getir
     */
    static async idIleGetir(id: string) {
        const gecis = await prisma.gecis.findFirst({
            where: { id, silinmeTarihi: null },
            include: {
                kaynakDurum: true,
                hedefDurum: true,
                isAkisi: true,
            },
        });

        if (!gecis) {
            throw new BulunamadiHatasi('Geçiş bulunamadı');
        }

        return gecis;
    }
}
