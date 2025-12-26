// Kural 4: Erişilemeyen Durumlar Kontrolü
// Başlangıç durumundan erişilemeyen durumları tespit eder

import { GrafYapisi } from '../../utils/graph/graphSerializer';
import { DogrulamaHatasi } from './startStateRule';
import { ErisilemeyenBulucu } from '../../utils/graph/unreachableFinder';

export class ErisilemeyenDurumlarKurali {
    static dogrula(graf: GrafYapisi): DogrulamaHatasi[] {
        const hatalar: DogrulamaHatasi[] = [];

        if (!graf.baslangicDurumu) {
            // Başlangıç durumu yoksa bu kural atlanır (kural 1 yakalayacak)
            return hatalar;
        }

        const tumDurumlar = Array.from(graf.durumlar.keys());
        const erisilemeyenler = ErisilemeyenBulucu.erisilemeyenDurumlariBul(
            graf.baslangicDurumu,
            tumDurumlar,
            graf.dugumler
        );

        if (erisilemeyenler.length > 0) {
            hatalar.push({
                kural: 'ERISILEMEY EN_DURUMLAR',
                seviye: 'HATA',
                mesaj: `${erisilemeyenler.length} adet durum başlangıçtan erişilemiyor`,
                etkilenenDurumlar: erisilemeyenler,
            });
        }

        return hatalar;
    }
}
