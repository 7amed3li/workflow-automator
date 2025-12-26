// Kural 10: Tutarsız Yollar Kontrolü
// Aynı olayın farklı sonuçlara yol açıp açmadığını kontrol eder

import { GrafYapisi } from '../../utils/graph/graphSerializer';
import { DogrulamaHatasi } from './startStateRule';

export class TutarsizYollarKurali {
    static dogrula(graf: GrafYapisi): DogrulamaHatasi[] {
        const hatalar: DogrulamaHatasi[] = [];

        // Her durumdan çıkan aynı olaylı geçişleri kontrol et
        const durumOlayMap = new Map<string, Map<string, string[]>>();

        for (const gecis of graf.gecisler) {
            if (!durumOlayMap.has(gecis.kaynakDurumId)) {
                durumOlayMap.set(gecis.kaynakDurumId, new Map());
            }

            const olayMap = durumOlayMap.get(gecis.kaynakDurumId)!;
            if (!olayMap.has(gecis.olay)) {
                olayMap.set(gecis.olay, []);
            }

            olayMap.get(gecis.olay)!.push(gecis.hedefDurumId);
        }

        // Aynı olayın farklı hedeflere gittiği durumları bul
        for (const [durumId, olayMap] of durumOlayMap.entries()) {
            for (const [olay, hedefler] of olayMap.entries()) {
                const benzersizHedefler = new Set(hedefler);

                if (benzersizHedefler.size > 1) {
                    const durumAdi = graf.durumlar.get(durumId)?.ad || durumId;
                    hatalar.push({
                        kural: 'TUTARSIZ_YOLLAR',
                        seviye: 'HATA',
                        mesaj: `Durum '${durumAdi}' için '${olay}' olayı ${benzersizHedefler.size} farklı hedefe yönlendiriyor (koşullu geçiş olabilir)`,
                        etkilenenDurumlar: [durumId],
                    });
                }
            }
        }

        return hatalar;
    }
}
