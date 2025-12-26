// DFS (Derinlik Öncelikli Arama) - Graf Gezinme Algoritması

export class DFS {
    /**
     * Derinlik öncelikli arama ile tüm düğümleri ziyaret eder
     */
    static tumDugumleriGez(
        baslangic: string,
        graf: Map<string, string[]>,
        ziyaretCallback?: (dugum: string) => void
    ): string[] {
        const ziyaretEdildi = new Set<string>();
        const sonuc: string[] = [];

        const dfs = (dugum: string) => {
            if (ziyaretEdildi.has(dugum)) return;

            ziyaretEdildi.add(dugum);
            sonuc.push(dugum);

            if (ziyaretCallback) {
                ziyaretCallback(dugum);
            }

            const komsular = graf.get(dugum) || [];
            for (const komsu of komsular) {
                dfs(komsu);
            }
        };

        dfs(baslangic);
        return sonuc;
    }

    /**
     * Grafte döngü olup olmadığını kontrol eder
     */
    static donguVarMi(graf: Map<string, string[]>): boolean {
        const ziyaretEdildi = new Set<string>();
        const yiginDa = new Set<string>();

        const donguKontrol = (dugum: string): boolean => {
            ziyaretEdildi.add(dugum);
            yiginDa.add(dugum);

            const komsular = graf.get(dugum) || [];

            for (const komsu of komsular) {
                if (!ziyaretEdildi.has(komsu)) {
                    if (donguKontrol(komsu)) {
                        return true;
                    }
                } else if (yiginDa.has(komsu)) {
                    // Döngü bulundu
                    return true;
                }
            }

            yiginDa.delete(dugum);
            return false;
        };

        // Tüm düğümleri kontrol et (bağlantısız bileşenler için)
        for (const dugum of graf.keys()) {
            if (!ziyaretEdildi.has(dugum)) {
                if (donguKontrol(dugum)) {
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * Topolojik sıralama yapar (DAG için)
     */
    static topolojikSirala(graf: Map<string, string[]>): string[] | null {
        // Önce döngü kontrolü
        if (this.donguVarMi(graf)) {
            return null; // Döngü varsa topolojik sıralama yapılamaz
        }

        const ziyaretEdildi = new Set<string>();
        const yigin: string[] = [];

        const dfs = (dugum: string) => {
            ziyaretEdildi.add(dugum);

            const komsular = graf.get(dugum) || [];
            for (const komsu of komsular) {
                if (!ziyaretEdildi.has(komsu)) {
                    dfs(komsu);
                }
            }

            yigin.push(dugum);
        };

        for (const dugum of graf.keys()) {
            if (!ziyaretEdildi.has(dugum)) {
                dfs(dugum);
            }
        }

        return yigin.reverse();
    }

    /**
     * Belirli bir düğümden başlayarak döngü yolu bulur
     */
    static donguYoluBul(
        baslangic: string,
        graf: Map<string, string[]>
    ): string[] | null {
        const ziyaretEdildi = new Set<string>();
        const yiginDa = new Set<string>();
        const ebeveyn = new Map<string, string>();

        const donguBul = (dugum: string): string[] | null => {
            ziyaretEdildi.add(dugum);
            yiginDa.add(dugum);

            const komsular = graf.get(dugum) || [];

            for (const komsu of komsular) {
                if (!ziyaretEdildi.has(komsu)) {
                    ebeveyn.set(komsu, dugum);
                    const dongu = donguBul(komsu);
                    if (dongu) return dongu;
                } else if (yiginDa.has(komsu)) {
                    // Döngü bulundu, yolu oluştur
                    const yol: string[] = [komsu];
                    let mevcut = dugum;

                    while (mevcut !== komsu) {
                        yol.unshift(mevcut);
                        mevcut = ebeveyn.get(mevcut)!;
                    }

                    yol.unshift(komsu);
                    return yol;
                }
            }

            yiginDa.delete(dugum);
            return null;
        };

        return donguBul(baslangic);
    }
}
