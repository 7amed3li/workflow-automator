// Kural 7: Geçiş Olayı Kontrolü
// Tüm geçişlerin olay tanımı olmalı

import { GrafYapisi } from '../../utils/graph/graphSerializer';
import { DogrulamaHatasi } from './startStateRule';

export class GecisOlayiKurali {
    static dogrula(graf: GrafYapisi): DogrulamaHatasi[] {
        const hatalar: DogrulamaHatasi[] = [];
        const olaysizGecisler: string[] = [];

        for (const gecis of graf.gecisler) {
            if (!gecis.olay || gecis.olay.trim() === '') {
                olaysizGecisler.push(gecis.id);
                hatalar.push({
                    kural: 'GECIS_OLAYI',
                    seviye: 'HATA',
                    mesaj: `Geçiş '${gecis.ad}' için olay tanımlanmamış`,
                });
            }
        }

        return hatalar;
    }
}
