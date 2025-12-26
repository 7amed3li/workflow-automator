// PDF Servisi - PDF Oluşturma

import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import prisma from '../prisma/client';
import { IsAkisiServisi } from './workflowService';
import { DogrulamaServisi } from './validationService';
import logger from '../utils/logger';
import { Durum, Gecis } from '@prisma/client';

export class PDFServisi {
    private static exportDizini = path.join(process.cwd(), 'exports');

    /**
     * İş akışı PDF raporu oluştur
     */
    static async raporOlustur(isAkisiId: string, grafResmiYolu?: string) {
        const isAkisi = await IsAkisiServisi.idIleGetir(isAkisiId);
        const dogrulamaSonucu = await DogrulamaServisi.sonDogrulamaSonucu(isAkisiId);

        // Export dizinini oluştur
        if (!fs.existsSync(this.exportDizini)) {
            fs.mkdirSync(this.exportDizini, { recursive: true });
        }

        const dosyaAdi = `${isAkisi.ad.replace(/[^a-z0-9]/gi, '_')}_rapor_${Date.now()}.pdf`;
        const dosyaYolu = path.join(this.exportDizini, dosyaAdi);

        const doc = new PDFDocument({ margin: 50 });
        const stream = fs.createWriteStream(dosyaYolu);
        doc.pipe(stream);

        // Başlık
        doc
            .fontSize(24)
            .font('Helvetica-Bold')
            .text('İş Akışı Raporu', { align: 'center' });

        doc.moveDown();

        // İş akışı bilgileri
        doc.fontSize(18).text('İş Akışı Bilgileri', { underline: true });
        doc.moveDown(0.5);

        doc.fontSize(12).font('Helvetica');
        doc.text(`Ad: ${isAkisi.ad}`);
        doc.text(`Durum: ${isAkisi.durum}`);
        doc.text(`Açıklama: ${isAkisi.aciklama || 'Yok'}`);
        doc.text(`Oluşturulma: ${new Date(isAkisi.olusturulmaTarihi).toLocaleString('tr-TR')}`);
        doc.text(`Güncelleme: ${new Date(isAkisi.guncellemeTarihi).toLocaleString('tr-TR')}`);

        doc.moveDown(2);

        // İstatistikler
        doc.fontSize(18).font('Helvetica-Bold').text('İstatistikler', { underline: true });
        doc.moveDown(0.5);

        doc.fontSize(12).font('Helvetica');
        doc.text(`Toplam Durum Sayısı: ${isAkisi.durumlar.length}`);
        doc.text(`Başlangıç Durumu: ${isAkisi.durumlar.filter((d: Durum) => d.tip === 'baslangic').length}`);
        doc.text(`Ara Durum: ${isAkisi.durumlar.filter((d: Durum) => d.tip === 'ara').length}`);
        doc.text(`Bitiş Durumu: ${isAkisi.durumlar.filter((d: Durum) => d.tip === 'bitis').length}`);
        doc.text(`Toplam Geçiş Sayısı: ${isAkisi.gecisler.length}`);

        doc.moveDown(2);

        // Durumlar tablosu
        doc.fontSize(18).font('Helvetica-Bold').text('Durumlar', { underline: true });
        doc.moveDown(0.5);

        doc.fontSize(10).font('Helvetica');
        isAkisi.durumlar.forEach((durum: Durum, index: number) => {
            doc.text(`${index + 1}. ${durum.ad} (${durum.tip})`);
            if (durum.aciklama) {
                doc.fontSize(9).fillColor('gray').text(`   ${durum.aciklama}`);
                doc.fillColor('black').fontSize(10);
            }
        });

        doc.addPage();

        // Geçişler tablosu
        doc.fontSize(18).font('Helvetica-Bold').text('Geçişler', { underline: true });
        doc.moveDown(0.5);

        doc.fontSize(10).font('Helvetica');
        isAkisi.gecisler.forEach((gecis: Gecis, index: number) => {
            const kaynakAd = isAkisi.durumlar.find((d: Durum) => d.id === gecis.kaynakDurumId)?.ad || 'Bilinmeyen';
            const hedefAd = isAkisi.durumlar.find((d: Durum) => d.id === gecis.hedefDurumId)?.ad || 'Bilinmeyen';

            doc.text(`${index + 1}. ${gecis.ad}`);
            doc.fontSize(9).fillColor('gray');
            doc.text(`   Olay: ${gecis.olay}`);
            doc.text(`   ${kaynakAd} → ${hedefAd}`);
            if (gecis.kosul) {
                doc.text(`   Koşul: ${gecis.kosul}`);
            }
            doc.fillColor('black').fontSize(10);
            doc.moveDown(0.3);
        });

        doc.addPage();

        // Doğrulama sonuçları
        if (dogrulamaSonucu) {
            doc.fontSize(18).font('Helvetica-Bold').text('Doğrulama Sonuçları', { underline: true });
            doc.moveDown(0.5);

            doc.fontSize(12).font('Helvetica');
            doc.text(`Durum: ${dogrulamaSonucu.gecerli ? '✓ Geçerli' : '✗ Geçersiz'}`);
            doc.text(`Hata Sayısı: ${dogrulamaSonucu.hatalar.filter((h: any) => h.seviye === 'HATA').length}`);
            doc.text(`Uyarı Sayısı: ${dogrulamaSonucu.uyarilar.length}`);

            doc.moveDown();

            if (dogrulamaSonucu.hatalar.length > 0) {
                doc.fontSize(14).font('Helvetica-Bold').text('Hatalar ve Uyarılar:');
                doc.moveDown(0.5);

                doc.fontSize(10).font('Helvetica');
                dogrulamaSonucu.hatalar.forEach((hata: any) => {
                    const simge = hata.seviye === 'HATA' ? '✗' : '⚠';
                    doc.text(`${simge} ${hata.mesaj}`);
                });
            }

            doc.addPage();
        }

        // Graf resmi (eğer varsa)
        if (grafResmiYolu && fs.existsSync(grafResmiYolu)) {
            doc.fontSize(18).font('Helvetica-Bold').text('İş Akışı Grafiği', { underline: true });
            doc.moveDown();

            try {
                doc.image(grafResmiYolu, {
                    fit: [500, 400],
                    align: 'center',
                });
            } catch (hata) {
                logger.uyari('Graf resmi PDF\'e eklenemedi', hata);
                doc.fontSize(12).text('Graf resmi yüklenemedi');
            }
        }

        // Alt bilgi
        doc
            .fontSize(10)
            .fillColor('gray')
            .text(
                `Rapor oluşturulma tarihi: ${new Date().toLocaleString('tr-TR')}`,
                50,
                doc.page.height - 50,
                { align: 'center' }
            );

        doc.end();

        // Stream'in bitmesini bekle
        await new Promise<void>((resolve) => stream.on('finish', () => resolve()));

        // Kayıt oluştur
        await prisma.disaAktarimGecmisi.create({
            data: {
                isAkisiId,
                format: 'PDF',
                dosyaYolu,
                dosyaBoyutu: fs.statSync(dosyaYolu).size,
                basarili: true,
            },
        });

        logger.bilgi(`PDF raporu oluşturuldu: ${isAkisi.ad}`, { dosyaYolu });

        return {
            dosyaYolu,
            dosyaAdi,
            boyut: fs.statSync(dosyaYolu).size,
        };
    }
}
