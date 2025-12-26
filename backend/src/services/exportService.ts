// Dışa Aktarım Servisi - JSON, CSV, PNG

import prisma from '../prisma/client';
import { IsAkisiServisi } from './workflowService';
import logger from '../utils/logger';
import fs from 'fs';
import path from 'path';
import { createObjectCsvWriter } from 'csv-writer';
import { Durum, Gecis } from '@prisma/client';

export class DisaAktarimServisi {
    private static exportDizini = path.join(process.cwd(), 'exports');

    /**
     * Export dizinini oluştur
     */
    private static exportDiziniOlustur() {
        if (!fs.existsSync(this.exportDizini)) {
            fs.mkdirSync(this.exportDizini, { recursive: true });
        }
    }

    /**
     * JSON formatında dışa aktar
     */
    static async jsonaAktar(isAkisiId: string) {
        const isAkisi = await IsAkisiServisi.idIleGetir(isAkisiId);

        const jsonVeri = {
            isAkisi: {
                id: isAkisi.id,
                ad: isAkisi.ad,
                aciklama: isAkisi.aciklama,
                durum: isAkisi.durum,
            },
            durumlar: isAkisi.durumlar.map((d: Durum) => ({
                id: d.id,
                ad: d.ad,
                tip: d.tip,
                aciklama: d.aciklama,
                renk: d.renk,
                pozisyon: {
                    x: d.pozisyonX,
                    y: d.pozisyonY,
                },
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
            meta: {
                aktarimTarihi: new Date().toISOString(),
                durumSayisi: isAkisi.durumlar.length,
                gecisSayisi: isAkisi.gecisler.length,
            },
        };

        this.exportDiziniOlustur();
        const dosyaAdi = `${isAkisi.ad.replace(/[^a-z0-9]/gi, '_')}_${Date.now()}.json`;
        const dosyaYolu = path.join(this.exportDizini, dosyaAdi);

        fs.writeFileSync(dosyaYolu, JSON.stringify(jsonVeri, null, 2), 'utf-8');

        // Kayıt oluştur
        await this.aktarimKaydiOlustur(isAkisiId, 'JSON', dosyaYolu, true);

        logger.bilgi(`JSON dışa aktarım tamamlandı: ${isAkisi.ad}`, { dosyaYolu });

        return {
            dosyaYolu,
            dosyaAdi,
            boyut: fs.statSync(dosyaYolu).size,
            veri: jsonVeri,
        };
    }

    /**
     * CSV formatında dışa aktar (durumlar ve geçişler ayrı dosyalar)
     */
    static async csvaAktar(isAkisiId: string) {
        const isAkisi = await IsAkisiServisi.idIleGetir(isAkisiId);
        this.exportDiziniOlustur();

        const zamanDamgasi = Date.now();
        const temelAd = isAkisi.ad.replace(/[^a-z0-9]/gi, '_');

        // Durumlar CSV
        const durumlarDosyaAdi = `${temelAd}_durumlar_${zamanDamgasi}.csv`;
        const durumlarDosyaYolu = path.join(this.exportDizini, durumlarDosyaAdi);

        const durumlarYazici = createObjectCsvWriter({
            path: durumlarDosyaYolu,
            header: [
                { id: 'id', title: 'ID' },
                { id: 'ad', title: 'Ad' },
                { id: 'tip', title: 'Tip' },
                { id: 'aciklama', title: 'Açıklama' },
                { id: 'renk', title: 'Renk' },
                { id: 'pozisyonX', title: 'Pozisyon X' },
                { id: 'pozisyonY', title: 'Pozisyon Y' },
            ],
        });

        await durumlarYazici.writeRecords(
            isAkisi.durumlar.map((d: Durum) => ({
                id: d.id,
                ad: d.ad,
                tip: d.tip,
                aciklama: d.aciklama || '',
                renk: d.renk || '',
                pozisyonX: d.pozisyonX || '',
                pozisyonY: d.pozisyonY || '',
            }))
        );

        // Geçişler CSV
        const gecislerDosyaAdi = `${temelAd}_gecisler_${zamanDamgasi}.csv`;
        const gecislerDosyaYolu = path.join(this.exportDizini, gecislerDosyaAdi);

        const gecislerYazici = createObjectCsvWriter({
            path: gecislerDosyaYolu,
            header: [
                { id: 'id', title: 'ID' },
                { id: 'ad', title: 'Ad' },
                { id: 'olay', title: 'Olay' },
                { id: 'kosul', title: 'Koşul' },
                { id: 'oncelik', title: 'Öncelik' },
                { id: 'kaynakDurumId', title: 'Kaynak Durum ID' },
                { id: 'hedefDurumId', title: 'Hedef Durum ID' },
            ],
        });

        await gecislerYazici.writeRecords(
            isAkisi.gecisler.map((g: Gecis) => ({
                id: g.id,
                ad: g.ad,
                olay: g.olay,
                kosul: g.kosul || '',
                oncelik: g.oncelik,
                kaynakDurumId: g.kaynakDurumId,
                hedefDurumId: g.hedefDurumId,
            }))
        );

        // Kayıt oluştur
        await this.aktarimKaydiOlustur(isAkisiId, 'CSV', durumlarDosyaYolu, true);

        logger.bilgi(`CSV dışa aktarım tamamlandı: ${isAkisi.ad}`);

        return {
            durumlarDosyasi: {
                dosyaYolu: durumlarDosyaYolu,
                dosyaAdi: durumlarDosyaAdi,
                boyut: fs.statSync(durumlarDosyaYolu).size,
            },
            gecislerDosyasi: {
                dosyaYolu: gecislerDosyaYolu,
                dosyaAdi: gecislerDosyaAdi,
                boyut: fs.statSync(gecislerDosyaYolu).size,
            },
        };
    }

    /**
     * Graf resmini kaydet (React Flow'dan gelen Base64)
     */
    static async grafResmiKaydet(isAkisiId: string, base64Resim: string) {
        this.exportDiziniOlustur();

        const isAkisi = await IsAkisiServisi.idIleGetir(isAkisiId);
        const dosyaAdi = `${isAkisi.ad.replace(/[^a-z0-9]/gi, '_')}_graf_${Date.now()}.png`;
        const dosyaYolu = path.join(this.exportDizini, dosyaAdi);

        // Base64'ü decode et ve kaydet
        const base64Veri = base64Resim.replace(/^data:image\/\w+;base64,/, '');
        const buffer = Buffer.from(base64Veri, 'base64');
        fs.writeFileSync(dosyaYolu, buffer);

        // Kayıt oluştur
        await this.aktarimKaydiOlustur(isAkisiId, 'PNG', dosyaYolu, true);

        logger.bilgi(`Graf resmi kaydedildi: ${isAkisi.ad}`, { dosyaYolu });

        return {
            dosyaYolu,
            dosyaAdi,
            boyut: fs.statSync(dosyaYolu).size,
        };
    }

    /**
     * Dışa aktarım kaydı oluştur
     */
    private static async aktarimKaydiOlustur(
        isAkisiId: string,
        format: string,
        dosyaYolu: string,
        basarili: boolean,
        hataMesaji?: string
    ) {
        const dosyaBoyutu = basarili ? fs.statSync(dosyaYolu).size : null;

        await prisma.disaAktarimGecmisi.create({
            data: {
                isAkisiId,
                format,
                dosyaYolu,
                dosyaBoyutu,
                basarili,
                hataMesaji,
            },
        });
    }

    /**
     * Dışa aktarım geçmişini getir
     */
    static async gecmis(isAkisiId: string) {
        const gecmis = await prisma.disaAktarimGecmisi.findMany({
            where: {
                isAkisiId,
                silinmeTarihi: null,
            },
            orderBy: {
                olusturulmaTarihi: 'desc',
            },
            take: 20,
        });

        return gecmis;
    }
}
