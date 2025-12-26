// Döngü Tespit Edici - Dairesel Döngüleri Bulur

import { DFS } from './dfs';

export interface DonguSonucu {
    donguVar: boolean;
    donguYolu?: string[];
    mesaj: string;
}

export class DonguTespitEdici {
    /**
     * İş akışında döngü olup olmadığını kontrol eder
     */
    static donguKontrol(graf: Map<string, string[]>): DonguSonucu {
        const donguVar = DFS.donguVarMi(graf);

        if (!donguVar) {
            return {
                donguVar: false,
                mesaj: 'İş akışında döngü bulunamadı',
            };
        }

        // Döngü yolunu bul
        for (const dugum of graf.keys()) {
            const donguYolu = DFS.donguYoluBul(dugum, graf);
            if (donguYolu) {
                return {
                    donguVar: true,
                    donguYolu,
                    mesaj: `Döngü tespit edildi: ${donguYolu.join(' → ')}`,
                };
            }
        }

        return {
            donguVar: true,
            mesaj: 'Döngü tespit edildi ancak yol belirlenemedi',
        };
    }

    /**
     * Tüm döngüleri bulur
     */
    static tumDonguleriBul(graf: Map<string, string[]>): string[][] {
        const donguler: string[][] = [];
        const ziyaretEdildi = new Set<string>();

        for (const dugum of graf.keys()) {
            if (!ziyaretEdildi.has(dugum)) {
                const donguYolu = DFS.donguYoluBul(dugum, graf);
                if (donguYolu) {
                    donguler.push(donguYolu);
                    // Döngüdeki düğümleri ziyaret edildi olarak işaretle
                    donguYolu.forEach((d) => ziyaretEdildi.add(d));
                }
            }
        }

        return donguler;
    }

    /**
     * Kendi kendine döngü kontrolü (self-loop)
     */
    static kendiKendineDonguKontrol(graf: Map<string, string[]>): string[] {
        const kendiKendineDonguler: string[] = [];

        for (const [dugum, komsular] of graf.entries()) {
            if (komsular.includes(dugum)) {
                kendiKendineDonguler.push(dugum);
            }
        }

        return kendiKendineDonguler;
    }
}
