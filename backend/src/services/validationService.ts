// Doğrulama Servisi - İş Akışı Doğrulama

import prisma from '../prisma/client';
import { DogrulamaMotoru } from '../validators/validatorEngine';
import { IsAkisiServisi } from './workflowService';
import logger from '../utils/logger';
import { DogrulamaSonucu } from '@prisma/client';

export class DogrulamaServisi {
    /**
     * İş akışını doğrula ve sonuçları kaydet
     */
    static async isAkisiniDogrula(isAkisiId: string) {
        // İş akışını getir
        const isAkisi = await IsAkisiServisi.idIleGetir(isAkisiId);

        // Doğrulama motorunu çalıştır (alfabeyi geç)
        const sonuc = await DogrulamaMotoru.isAkisiniDogrula(
            isAkisi.durumlar,
            isAkisi.gecisler,
            isAkisi.alfabe || []
        );

        // Sonuçları veritabanına kaydet
        await prisma.dogrulamaSonucu.create({
            data: {
                isAkisiId,
                gecerli: sonuc.gecerli,
                hatalar: JSON.stringify(sonuc.hatalar),
                uyarilar: JSON.stringify(
                    sonuc.hatalar.filter((h) => h.seviye === 'UYARI')
                ),
                kuralSonuclari: JSON.stringify(sonuc.kuralSonuclari),
            },
        });

        logger.bilgi(`İş akışı doğrulandı: ${isAkisi.ad}`, {
            id: isAkisiId,
            gecerli: sonuc.gecerli,
            hataSayisi: sonuc.toplamHata,
            uyariSayisi: sonuc.toplamUyari,
        });

        return sonuc;
    }

    /**
     * Son doğrulama sonucunu getir
     */
    static async sonDogrulamaSonucu(isAkisiId: string) {
        const sonuc = await prisma.dogrulamaSonucu.findFirst({
            where: {
                isAkisiId,
                silinmeTarihi: null,
            },
            orderBy: {
                olusturulmaTarihi: 'desc',
            },
        });

        if (!sonuc) {
            return null;
        }

        return {
            id: sonuc.id,
            gecerli: sonuc.gecerli,
            hatalar: JSON.parse(sonuc.hatalar),
            uyarilar: sonuc.uyarilar ? JSON.parse(sonuc.uyarilar) : [],
            kuralSonuclari: JSON.parse(sonuc.kuralSonuclari),
            tarih: sonuc.olusturulmaTarihi,
        };
    }

    /**
     * Tüm doğrulama geçmişini getir
     */
    static async dogrulamaGecmisi(isAkisiId: string) {
        const sonuclar = await prisma.dogrulamaSonucu.findMany({
            where: {
                isAkisiId,
                silinmeTarihi: null,
            },
            orderBy: {
                olusturulmaTarihi: 'desc',
            },
            take: 10,
        });

        return sonuclar.map((s: DogrulamaSonucu) => ({
            id: s.id,
            gecerli: s.gecerli,
            hataSayisi: JSON.parse(s.hatalar).filter((h: any) => h.seviye === 'HATA')
                .length,
            uyariSayisi: s.uyarilar ? JSON.parse(s.uyarilar).length : 0,
            tarih: s.olusturulmaTarihi,
        }));
    }
}
