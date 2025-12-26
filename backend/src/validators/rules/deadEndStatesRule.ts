// Kural 5: Çıkmaz Durumlar Kontrolü
// Bitiş durumuna ulaşamayan durumları tespit eder

import { GrafYapisi } from '../../utils/graph/graphSerializer';
import { DogrulamaHatasi } from './startStateRule';
import { CikmazBulucu } from '../../utils/graph/deadEndFinder';

export class CikmazDurumlarKurali {
    static dogrula(graf: GrafYapisi): DogrulamaHatasi[] {
        const hatalar: DogrulamaHatasi[] = [];

        if (graf.bitisDurumlari.length === 0) {
            // Bitiş durumu yoksa bu kural atlanır (kural 2 yakalayacak)
            return hatalar;
        }

        const tumDurumlar = Array.from(graf.durumlar.keys());
        const tersGraf = CikmazBulucu.tersGrafOlustur(graf.dugumler);
        const cikmazlar = CikmazBulucu.cikmazDurumlariBul(
            graf.bitisDurumlari,
            tumDurumlar,
            tersGraf
        );

        if (cikmazlar.length > 0) {
            hatalar.push({
                kural: 'CIKMAZ_DURUMLAR',
                seviye: 'HATA',
                mesaj: `${cikmazlar.length} adet çıkmaz durum bulundu (bitiş durumuna ulaşamıyor)`,
                etkilenenDurumlar: cikmazlar,
            });
        }

        return hatalar;
    }
}
