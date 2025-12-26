// Kural 9: Dairesel Döngüler Kontrolü
// İş akışında döngü olup olmadığını kontrol eder

import { GrafYapisi } from '../../utils/graph/graphSerializer';
import { DogrulamaHatasi } from './startStateRule';
import { DonguTespitEdici } from '../../utils/graph/cycleDetector';

export class DaireselDongulerKurali {
    static dogrula(graf: GrafYapisi): DogrulamaHatasi[] {
        const hatalar: DogrulamaHatasi[] = [];

        const sonuc = DonguTespitEdici.donguKontrol(graf.dugumler);

        if (sonuc.donguVar) {
            const yolStr = sonuc.donguYolu
                ? ` (${sonuc.donguYolu.join(' → ')})`
                : '';

            hatalar.push({
                kural: 'DAIRESEL_DONGULER',
                seviye: 'UYARI',
                mesaj: `İş akışında dairesel döngü tespit edildi${yolStr}`,
                etkilenenDurumlar: sonuc.donguYolu,
            });
        }

        // Kendi kendine döngü kontrolü
        const kendiKendineDonguler = DonguTespitEdici.kendiKendineDonguKontrol(
            graf.dugumler
        );

        if (kendiKendineDonguler.length > 0) {
            hatalar.push({
                kural: 'DAIRESEL_DONGULER',
                seviye: 'HATA',
                mesaj: `${kendiKendineDonguler.length} adet kendi kendine döngü bulundu`,
                etkilenenDurumlar: kendiKendineDonguler,
            });
        }

        return hatalar;
    }
}
