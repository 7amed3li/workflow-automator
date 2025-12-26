// Simülasyon Servisi - Durum Makinesi Simülasyonu

import prisma from '../prisma/client';
import { IsAkisiServisi } from './workflowService';
import { OlayCozumleyici } from '../utils/graph/eventResolver';
import { SimulasyonHatasi } from '../utils/exceptions';
import logger from '../utils/logger';
import { Durum, Gecis, SimulasyonLog } from '@prisma/client';

export class SimulasyonServisi {
    /**
     * İş akışı simülasyonu çalıştır
     */
    static async calistir(isAkisiId: string, veri: {
        olaylar: string[];
        baglam?: any;
    }) {
        const baslamaZamani = Date.now();

        // İş akışını getir
        const isAkisi = await IsAkisiServisi.idIleGetir(isAkisiId);

        // Alfabeyi kontrol et
        const alfabe = isAkisi.alfabe || [];
        if (alfabe.length === 0) {
            throw new SimulasyonHatasi('Alfabe (Σ) tanımlanmamış. Lütfen önce alfabe ekleyin.');
        }

        // Olayların alfabede olup olmadığını kontrol et
        for (const olay of veri.olaylar) {
            if (!alfabe.includes(olay)) {
                throw new SimulasyonHatasi(
                    `Olay "${olay}" alfabe (Σ) içinde bulunamadı. Geçerli semboller: [${alfabe.join(', ')}]`
                );
            }
        }

        // Başlangıç durumunu bul (Support both Turkish and English)
        const baslangicDurumu = isAkisi.durumlar.find((d: Durum) =>
            d.tip === 'baslangic' || d.tip === 'start'
        );
        if (!baslangicDurumu) {
            throw new SimulasyonHatasi('Başlangıç durumu bulunamadı');
        }

        // Bitiş durumlarını bul (Support both Turkish and English)
        const bitisDurumlari = isAkisi.durumlar
            .filter((d: Durum) => d.tip === 'bitis' || d.tip === 'end')
            .map((d: Durum) => d.id);

        if (bitisDurumlari.length === 0) {
            throw new SimulasyonHatasi('Bitiş durumu bulunamadı');
        }

        // Olay zincirini doğrula
        const sonuc = OlayCozumleyici.olayZinciriDogrula(
            baslangicDurumu.id,
            veri.olaylar,
            isAkisi.gecisler.map((g: Gecis) => ({
                id: g.id,
                kaynakDurumId: g.kaynakDurumId,
                hedefDurumId: g.hedefDurumId,
                olay: g.olay,
                kosul: g.kosul || undefined,
            }))
        );

        const bitisZamani = Date.now();
        const sure = bitisZamani - baslamaZamani;

        // Son durumu kontrol et
        const sonDurum = sonuc.izlenenYol[sonuc.izlenenYol.length - 1];
        const bitisDurumundaMi = bitisDurumlari.includes(sonDurum);

        // Simülasyon logunu kaydet
        await prisma.simulasyonLog.create({
            data: {
                isAkisiId,
                basarili: sonuc.gecerli && bitisDurumundaMi,
                baslangicDurumu: baslangicDurumu.id,
                bitisDurumu: bitisDurumundaMi ? sonDurum : null,
                izlenenYol: JSON.stringify(sonuc.izlenenYol),
                kullanilanOlaylar: JSON.stringify(veri.olaylar),
                hataMesaji: sonuc.hataMesaji,
                sureMilisaniye: sure,
            },
        });

        // Durum adlarını ekle
        const durumAdlari = new Map(
            isAkisi.durumlar.map((d: Durum) => [d.id, d.ad])
        );

        const izlenenYolAdlari = sonuc.izlenenYol.map(
            (id) => durumAdlari.get(id) || id
        );

        logger.bilgi(`Simülasyon tamamlandı: ${isAkisi.ad}`, {
            basarili: sonuc.gecerli && bitisDurumundaMi,
            sure: `${sure}ms`,
        });

        return {
            basarili: sonuc.gecerli && bitisDurumundaMi,
            alfabe: alfabe, // Include alphabet in result
            baslangicDurumu: {
                id: baslangicDurumu.id,
                ad: baslangicDurumu.ad,
            },
            bitisDurumu: bitisDurumundaMi
                ? {
                    id: sonDurum,
                    ad: durumAdlari.get(sonDurum),
                }
                : null,
            izlenenYol: sonuc.izlenenYol.map((id) => ({
                id,
                ad: durumAdlari.get(id) || 'Bilinmeyen',
            })),
            izlenenYolAdlari,
            kullanilanOlaylar: veri.olaylar,
            hataMesaji: sonuc.hataMesaji,
            sureMilisaniye: sure,
            uyari: bitisDurumundaMi
                ? null
                : 'Simülasyon bitiş durumunda sonlanmadı',
        };
    }

    /**
     * Simülasyon sonucunu kaydet
     */
    static async saveHistory(isAkisiId: string, result: any) {
        const saved = await prisma.simulasyonLog.create({
            data: {
                isAkisiId,
                basarili: result.basarili || false,
                baslangicDurumu: result.baslangicDurumu?.id || '',
                bitisDurumu: result.bitisDurumu?.id || null,
                izlenenYol: JSON.stringify(result.izlenenYol?.map((item: any) => item.id) || []),
                kullanilanOlaylar: JSON.stringify(result.kullanilanOlaylar || []),
                hataMesaji: result.hataMesaji || null,
                sureMilisaniye: result.sureMilisaniye || 0,
            },
        });

        logger.bilgi(`Simülasyon geçmişi kaydedildi: ${isAkisiId}`, {
            simulasyonId: saved.id,
        });

        return saved;
    }

    /**
     * Simülasyon geçmişini getir
     */
    static async gecmis(isAkisiId: string) {
        const loglar = await prisma.simulasyonLog.findMany({
            where: {
                isAkisiId,
                silinmeTarihi: null,
            },
            orderBy: {
                olusturulmaTarihi: 'desc',
            },
            take: 20,
        });

        return loglar.map((log: SimulasyonLog) => ({
            id: log.id,
            basarili: log.basarili,
            baslangicDurumu: log.baslangicDurumu,
            bitisDurumu: log.bitisDurumu,
            olaylar: JSON.parse(log.kullanilanOlaylar),
            sureMilisaniye: log.sureMilisaniye,
            tarih: log.olusturulmaTarihi,
        }));
    }

    /**
     * Tüm simülasyon geçmişini getir (Dashboard için)
     */
    static async genelGecmis() {
        const loglar = await prisma.simulasyonLog.findMany({
            where: {
                silinmeTarihi: null,
                isAkisi: {
                    silinmeTarihi: null
                }
            },
            include: {
                isAkisi: {
                    select: {
                        ad: true,
                        aciklama: true
                    }
                }
            },
            orderBy: {
                olusturulmaTarihi: 'desc'
            },
            take: 50
        });

        return loglar.map((log: any) => ({
            id: log.id,
            basarili: log.basarili,
            baslangicDurumu: log.baslangicDurumu,
            bitisDurumu: log.bitisDurumu,
            olaylar: JSON.parse(log.kullanilanOlaylar),
            sureMilisaniye: log.sureMilisaniye,
            tarih: log.olusturulmaTarihi,
            workflow: {
                isim: log.isAkisi.ad,
                aciklama: log.isAkisi.aciklama || ''
            }
        }));
    }

    /**
     * Simülasyon detaylarını getir
     */
    static async detay(simulasyonId: string) {
        const log = await prisma.simulasyonLog.findFirst({
            where: {
                id: simulasyonId,
                silinmeTarihi: null,
            },
            include: {
                isAkisi: {
                    include: {
                        durumlar: true,
                    },
                },
            },
        });

        if (!log) {
            throw new SimulasyonHatasi('Simülasyon logu bulunamadı');
        }

        const durumAdlari = new Map(
            log.isAkisi.durumlar.map((d: Durum) => [d.id, d.ad])
        );

        const izlenenYol = JSON.parse(log.izlenenYol);

        return {
            id: log.id,
            basarili: log.basarili,
            izlenenYol: izlenenYol.map((id: string) => ({
                id,
                ad: durumAdlari.get(id) || 'Bilinmeyen',
            })),
            olaylar: JSON.parse(log.kullanilanOlaylar),
            hataMesaji: log.hataMesaji,
            sureMilisaniye: log.sureMilisaniye,
            tarih: log.olusturulmaTarihi,
        };
    }
}
