// Kural 6: Tanımsız Geçiş Hedefi Kontrolü
// Tüm geçiş hedeflerinin var olduğunu doğrular

import { GrafYapisi } from '../../utils/graph/graphSerializer';
import { DogrulamaHatasi } from './startStateRule';

export class TanimsizGecisKurali {
    static dogrula(graf: GrafYapisi): DogrulamaHatasi[] {
        const hatalar: DogrulamaHatasi[] = [];
        const tanimsizHedefler: string[] = [];

        for (const gecis of graf.gecisler) {
            // Kaynak durum kontrolü
            if (!graf.durumlar.has(gecis.kaynakDurumId)) {
                hatalar.push({
                    kural: 'TANIMSIZ_GECIS',
                    seviye: 'HATA',
                    mesaj: `Geçiş '${gecis.ad}' tanımsız kaynak duruma işaret ediyor: ${gecis.kaynakDurumId}`,
                });
            }

            // Hedef durum kontrolü
            if (!graf.durumlar.has(gecis.hedefDurumId)) {
                if (!tanimsizHedefler.includes(gecis.hedefDurumId)) {
                    tanimsizHedefler.push(gecis.hedefDurumId);
                }
                hatalar.push({
                    kural: 'TANIMSIZ_GECIS',
                    seviye: 'HATA',
                    mesaj: `Geçiş '${gecis.ad}' tanımsız hedef duruma işaret ediyor: ${gecis.hedefDurumId}`,
                });
            }
        }

        return hatalar;
    }
}
