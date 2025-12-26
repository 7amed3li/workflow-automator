// Kural 2: Bitiş Durumu Kontrolü
// En az bir bitiş durumu olmalı

import { GrafYapisi } from '../../utils/graph/graphSerializer';
import { DogrulamaHatasi } from './startStateRule';

export class BitisDurumuKurali {
    static dogrula(graf: GrafYapisi): DogrulamaHatasi[] {
        const hatalar: DogrulamaHatasi[] = [];
        const bitisDurumlari: string[] = [];

        // Bitiş durumlarını bul
        for (const [id, durum] of graf.durumlar.entries()) {
            if (durum.tip === 'bitis') {
                bitisDurumlari.push(id);
            }
        }

        // Kontrol
        if (bitisDurumlari.length === 0) {
            hatalar.push({
                kural: 'BITIS_DURUMU',
                seviye: 'HATA',
                mesaj: 'İş akışında en az bir bitiş durumu olmalıdır',
            });
        }

        return hatalar;
    }
}
