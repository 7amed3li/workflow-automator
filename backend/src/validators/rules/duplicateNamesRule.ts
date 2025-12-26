// Kural 8: Tekrarlanan İsimler Kontrolü
// Durum ve geçiş isimlerinin benzersiz olduğunu kontrol eder

import { GrafYapisi } from '../../utils/graph/graphSerializer';
import { DogrulamaHatasi } from './startStateRule';

export class TekrarlayanIsimlerKurali {
    static dogrula(graf: GrafYapisi): DogrulamaHatasi[] {
        const hatalar: DogrulamaHatasi[] = [];

        // Durum isimleri kontrolü
        const durumIsimleri = new Map<string, string[]>();
        for (const [id, durum] of graf.durumlar.entries()) {
            const ad = durum.ad.toLowerCase().trim();
            if (!durumIsimleri.has(ad)) {
                durumIsimleri.set(ad, []);
            }
            durumIsimleri.get(ad)!.push(id);
        }

        for (const [ad, idler] of durumIsimleri.entries()) {
            if (idler.length > 1) {
                hatalar.push({
                    kural: 'TEKRARLAYAN_ISIMLER',
                    seviye: 'UYARI',
                    mesaj: `Tekrarlayan durum ismi: '${ad}' (${idler.length} adet)`,
                    etkilenenDurumlar: idler,
                });
            }
        }

        // Geçiş isimleri kontrolü
        const gecisIsimleri = new Map<string, string[]>();
        for (const gecis of graf.gecisler) {
            const ad = gecis.ad.toLowerCase().trim();
            if (!gecisIsimleri.has(ad)) {
                gecisIsimleri.set(ad, []);
            }
            gecisIsimleri.get(ad)!.push(gecis.id);
        }

        for (const [ad, idler] of gecisIsimleri.entries()) {
            if (idler.length > 1) {
                hatalar.push({
                    kural: 'TEKRARLAYAN_ISIMLER',
                    seviye: 'UYARI',
                    mesaj: `Tekrarlayan geçiş ismi: '${ad}' (${idler.length} adet)`,
                });
            }
        }

        return hatalar;
    }
}
