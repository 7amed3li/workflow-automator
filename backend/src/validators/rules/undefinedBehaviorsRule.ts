// Kural 12: Tanımsız Davranışlar Kontrolü
// Belirsiz veya tanımsız durumları tespit eder

import { GrafYapisi } from '../../utils/graph/graphSerializer';
import { DogrulamaHatasi } from './startStateRule';

export class TanimsizDavranislarKurali {
    static dogrula(graf: GrafYapisi): DogrulamaHatasi[] {
        const hatalar: DogrulamaHatasi[] = [];

        // Bitiş durumundan çıkan geçiş kontrolü
        for (const [durumId, durum] of graf.durumlar.entries()) {
            if (durum.tip === 'bitis') {
                const cikislar = graf.dugumler.get(durumId) || [];
                if (cikislar.length > 0) {
                    hatalar.push({
                        kural: 'TANIMSIZ_DAVRANISLAR',
                        seviye: 'UYARI',
                        mesaj: `Bitiş durumu '${durum.ad}' çıkış geçişine sahip (beklenmeyen davranış)`,
                        etkilenenDurumlar: [durumId],
                    });
                }
            }
        }

        // Başlangıç durumuna gelen geçiş kontrolü
        if (graf.baslangicDurumu) {
            for (const [kaynak, hedefler] of graf.dugumler.entries()) {
                if (hedefler.includes(graf.baslangicDurumu)) {
                    const kaynakDurum = graf.durumlar.get(kaynak);
                    hatalar.push({
                        kural: 'TANIMSIZ_DAVRANISLAR',
                        seviye: 'UYARI',
                        mesaj: `Başlangıç durumuna '${kaynakDurum?.ad || kaynak}' durumundan geçiş var (beklenmeyen davranış)`,
                        etkilenenDurumlar: [kaynak, graf.baslangicDurumu],
                    });
                }
            }
        }

        // Hiç çıkışı olmayan ara durumlar (çıkmaz değil ama şüpheli)
        for (const [durumId, durum] of graf.durumlar.entries()) {
            if (durum.tip === 'ara') {
                const cikislar = graf.dugumler.get(durumId) || [];
                if (cikislar.length === 0) {
                    hatalar.push({
                        kural: 'TANIMSIZ_DAVRANISLAR',
                        seviye: 'UYARI',
                        mesaj: `Ara durum '${durum.ad}' hiç çıkış geçişine sahip değil`,
                        etkilenenDurumlar: [durumId],
                    });
                }
            }
        }

        // Geçersiz JSON koşulları kontrolü
        for (const gecis of graf.gecisler) {
            const gecisKosul = (gecis as any).kosul;
            if (gecisKosul) {
                try {
                    JSON.parse(gecisKosul);
                } catch {
                    hatalar.push({
                        kural: 'TANIMSIZ_DAVRANISLAR',
                        seviye: 'HATA',
                        mesaj: `Geçiş '${gecis.ad}' geçersiz JSON koşulu içeriyor`,
                    });
                }
            }
        }

        return hatalar;
    }
}
