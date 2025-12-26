// Kural 11: Geçersiz Graf Yapısı Kontrolü
// Genel graf yapısının geçerliliğini kontrol eder

import { GrafYapisi } from '../../utils/graph/graphSerializer';
import { DogrulamaHatasi } from './startStateRule';

export class GecersizGrafYapisiKurali {
    static dogrula(graf: GrafYapisi): DogrulamaHatasi[] {
        const hatalar: DogrulamaHatasi[] = [];

        // Boş graf kontrolü
        if (graf.durumlar.size === 0) {
            hatalar.push({
                kural: 'GECERSIZ_GRAF_YAPISI',
                seviye: 'HATA',
                mesaj: 'İş akışında hiç durum yok',
            });
            return hatalar;
        }

        // Geçişsiz graf kontrolü (başlangıç ve bitiş hariç)
        if (graf.gecisler.length === 0 && graf.durumlar.size > 1) {
            hatalar.push({
                kural: 'GECERSIZ_GRAF_YAPISI',
                seviye: 'HATA',
                mesaj: 'İş akışında hiç geçiş yok',
            });
        }

        // Bağlantısız bileşen kontrolü
        const baglantisizBilesenler = this.baglantisizBilesenleriBul(graf);
        if (baglantisizBilesenler.length > 1) {
            hatalar.push({
                kural: 'GECERSIZ_GRAF_YAPISI',
                seviye: 'UYARI',
                mesaj: `İş akışı ${baglantisizBilesenler.length} bağlantısız bileşene ayrılmış`,
            });
        }

        // Çok fazla durum uyarısı (performans)
        if (graf.durumlar.size > 100) {
            hatalar.push({
                kural: 'GECERSIZ_GRAF_YAPISI',
                seviye: 'UYARI',
                mesaj: `İş akışında çok fazla durum var (${graf.durumlar.size}), performans sorunları yaşanabilir`,
            });
        }

        return hatalar;
    }

    private static baglantisizBilesenleriBul(graf: GrafYapisi): string[][] {
        const ziyaretEdildi = new Set<string>();
        const bilesenler: string[][] = [];

        const dfs = (dugum: string, bilesen: string[]) => {
            if (ziyaretEdildi.has(dugum)) return;
            ziyaretEdildi.add(dugum);
            bilesen.push(dugum);

            const komsular = graf.dugumler.get(dugum) || [];
            for (const komsu of komsular) {
                dfs(komsu, bilesen);
            }

            // Ters yönde de kontrol et
            for (const [kaynak, hedefler] of graf.dugumler.entries()) {
                if (hedefler.includes(dugum) && !ziyaretEdildi.has(kaynak)) {
                    dfs(kaynak, bilesen);
                }
            }
        };

        for (const dugum of graf.durumlar.keys()) {
            if (!ziyaretEdildi.has(dugum)) {
                const bilesen: string[] = [];
                dfs(dugum, bilesen);
                bilesenler.push(bilesen);
            }
        }

        return bilesenler;
    }
}
