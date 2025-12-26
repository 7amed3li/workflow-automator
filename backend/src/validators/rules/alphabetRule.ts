// Kural 13: Alfabe Kontrolü
// Σ (alphabet) boş olmamalı ve tüm geçiş olayları Σ'de olmalı

import { DogrulamaHatasi } from './startStateRule';
import { GrafYapisi } from '../../utils/graph/graphSerializer';

export class AlphabetKurali {
    /**
     * Alfabe kontrolü yap
     */
    static dogrula(graf: GrafYapisi, alfabe: string[]): DogrulamaHatasi[] {
        const hatalar: DogrulamaHatasi[] = [];

        // Check if alphabet is empty
        if (!alfabe || alfabe.length === 0) {
            hatalar.push({
                seviye: 'HATA',
                mesaj: 'Alfabe (Σ) tanımlanmamış veya boş. En az bir sembol eklemelisiniz.',
                kural: 'KURAL_13_ALFABE',
            });
            return hatalar;
        }

        // Check if all transition events are in the alphabet
        for (const gecis of graf.gecisler) {
            const event = gecis.olay;

            if (!event || event.trim() === '') {
                hatalar.push({
                    seviye: 'HATA',
                    mesaj: `Geçiş "${gecis.ad}" için olay tanımlanmamış`,
                    kural: 'KURAL_13_ALFABE',
                    etkilenenDurumlar: [gecis.kaynakDurumId],
                });
                continue;
            }

            if (!alfabe.includes(event)) {
                hatalar.push({
                    seviye: 'HATA',
                    mesaj: `Geçiş olayı "${event}" alfabe (Σ) içinde bulunamadı. Geçerli semboller: [${alfabe.join(', ')}]`,
                    kural: 'KURAL_13_ALFABE',
                    etkilenenDurumlar: [gecis.kaynakDurumId],
                });
            }
        }

        // Warning if alphabet seems too large
        if (alfabe.length > 20) {
            hatalar.push({
                seviye: 'UYARI',
                mesaj: `Alfabe çok büyük (${alfabe.length} sembol). Bu karmaşık bir model yaratabilir.`,
                kural: 'KURAL_13_ALFABE',
            });
        }

        return hatalar;
    }
}
