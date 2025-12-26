// İş Akışı Servisi - CRUD ve İş Mantığı

import prisma from '../prisma/client';
import { BulunamadiHatasi } from '../utils/exceptions';
import logger from '../utils/logger';

export class IsAkisiServisi {
    /**
     * Yeni iş akışı oluştur
     */
    static async olustur(veri: {
        ad: string;
        aciklama?: string;
        durum?: string;
        kullaniciId?: string;
    }) {
        try {
            const dataToCreate: any = {
                ad: veri.ad,
                aciklama: veri.aciklama,
                durum: veri.durum || 'taslak',
            };

            if (veri.kullaniciId) {
                dataToCreate.kullaniciId = veri.kullaniciId;
            }

            const isAkisi = await prisma.isAkisi.create({
                data: dataToCreate,
                include: {
                    durumlar: true,
                    gecisler: true,
                },
            });

            logger.bilgi(`Yeni iş akışı oluşturuldu: ${isAkisi.ad}`, { id: isAkisi.id });
            return isAkisi;
        } catch (hata) {
            logger.hata('İş akışı oluşturma hatası', hata);
            throw hata;
        }
    }

    /**
     * İş akışını ID ile getir
     */
    static async idIleGetir(id: string) {
        const isAkisi = await prisma.isAkisi.findFirst({
            where: {
                id,
                silinmeTarihi: null,
            },
            include: {
                durumlar: {
                    where: { silinmeTarihi: null },
                    orderBy: { olusturulmaTarihi: 'asc' },
                },
                gecisler: {
                    where: { silinmeTarihi: null },
                    orderBy: { oncelik: 'desc' },
                },
                kullanici: {
                    select: {
                        id: true,
                        email: true,
                        adSoyad: true,
                    },
                },
            },
        });

        if (!isAkisi) {
            throw new BulunamadiHatasi('İş akışı bulunamadı');
        }

        return isAkisi;
    }

    /**
     * Tüm iş akışlarını listele
     */
    static async listele(filtre: {
        kullaniciId?: string;
        durum?: string;
        sayfa?: number;
        sayfaBoyutu?: number;
    }) {
        const sayfa = filtre.sayfa || 1;
        const sayfaBoyutu = filtre.sayfaBoyutu || 10;
        const atla = (sayfa - 1) * sayfaBoyutu;

        const where: any = {
            silinmeTarihi: null,
        };

        if (filtre.kullaniciId) {
            where.kullaniciId = filtre.kullaniciId;
        }

        if (filtre.durum) {
            where.durum = filtre.durum;
        }

        const [isAkislari, toplam] = await Promise.all([
            prisma.isAkisi.findMany({
                where,
                skip: atla,
                take: sayfaBoyutu,
                include: {
                    durumlar: {
                        where: { silinmeTarihi: null },
                    },
                    gecisler: {
                        where: { silinmeTarihi: null },
                    },
                    kullanici: {
                        select: {
                            id: true,
                            email: true,
                            adSoyad: true,
                        },
                    },
                    _count: {
                        select: { simulasyonLoglari: true }
                    }
                },
                orderBy: {
                    olusturulmaTarihi: 'desc',
                },
            }),
            prisma.isAkisi.count({ where }),
        ]);

        return {
            veri: isAkislari,
            toplam,
            sayfa,
            sayfaBoyutu,
            toplamSayfa: Math.ceil(toplam / sayfaBoyutu),
        };
    }

    /**
     * İş akışını güncelle
     */
    static async guncelle(id: string, veri: {
        ad?: string;
        aciklama?: string;
        durum?: string;
    }) {
        await this.idIleGetir(id);

        const guncellenmis = await prisma.isAkisi.update({
            where: { id },
            data: {
                ad: veri.ad,
                aciklama: veri.aciklama,
                durum: veri.durum,
            },
            include: {
                durumlar: {
                    where: { silinmeTarihi: null },
                },
                gecisler: {
                    where: { silinmeTarihi: null },
                },
            },
        });

        logger.bilgi(`İş akışı güncellendi: ${guncellenmis.ad}`, { id });
        return guncellenmis;
    }

    /**
     * İş akışını sil (soft delete)
     */
    static async sil(id: string) {
        const mevcutIsAkisi = await this.idIleGetir(id);
        const now = new Date();

        await prisma.$transaction([
            // Soft delete workflow
            prisma.isAkisi.update({
                where: { id },
                data: { silinmeTarihi: now },
            }),
            // Soft delete states
            prisma.durum.updateMany({
                where: { isAkisiId: id, silinmeTarihi: null },
                data: { silinmeTarihi: now },
            }),
            // Soft delete transitions
            prisma.gecis.updateMany({
                where: { isAkisiId: id, silinmeTarihi: null },
                data: { silinmeTarihi: now },
            }),
            // Soft delete simulation logs
            prisma.simulasyonLog.updateMany({
                where: { isAkisiId: id, silinmeTarihi: null },
                data: { silinmeTarihi: now },
            }),
            // Soft delete validation results
            prisma.dogrulamaSonucu.updateMany({
                where: { isAkisiId: id, silinmeTarihi: null },
                data: { silinmeTarihi: now },
            })
        ]);

        logger.bilgi(`İş akışı silindi: ${mevcutIsAkisi.ad}`, { id });
        return { mesaj: 'İş akışı başarıyla silindi' };
    }

    /**
     * İş akışı istatistikleri
     */
    static async istatistikler(id: string) {
        const isAkisi = await this.idIleGetir(id);

        const durumSayilari = {
            baslangic: isAkisi.durumlar.filter((d: any) => d.tip === 'baslangic').length,
            ara: isAkisi.durumlar.filter((d: any) => d.tip === 'ara').length,
            bitis: isAkisi.durumlar.filter((d: any) => d.tip === 'bitis').length,
            toplam: isAkisi.durumlar.length,
        };

        return {
            id: isAkisi.id,
            ad: isAkisi.ad,
            durum: isAkisi.durum,
            durumSayilari,
            gecisSayisi: isAkisi.gecisler.length,
            olusturulmaTarihi: isAkisi.olusturulmaTarihi,
            guncellemeTarihi: isAkisi.guncellemeTarihi,
        };
    }
}
