// BFS (Genişlik Öncelikli Arama) - Graf Gezinme Algoritması

export interface GrafDugum {
    id: string;
    komsular: string[];
}

export class BFS {
    /**
     * Başlangıç düğümünden hedef düğüme kadar olan yolu bulur
     */
    static yolBul(
        baslangic: string,
        hedef: string,
        graf: Map<string, string[]>
    ): string[] | null {
        if (baslangic === hedef) return [baslangic];

        const ziyaretEdildi = new Set<string>();
        const kuyruk: Array<{ dugum: string; yol: string[] }> = [
            { dugum: baslangic, yol: [baslangic] },
        ];

        while (kuyruk.length > 0) {
            const { dugum, yol } = kuyruk.shift()!;

            if (ziyaretEdildi.has(dugum)) continue;
            ziyaretEdildi.add(dugum);

            const komsular = graf.get(dugum) || [];

            for (const komsu of komsular) {
                if (komsu === hedef) {
                    return [...yol, komsu];
                }

                if (!ziyaretEdildi.has(komsu)) {
                    kuyruk.push({ dugum: komsu, yol: [...yol, komsu] });
                }
            }
        }

        return null; // Yol bulunamadı
    }

    /**
     * Başlangıç düğümünden erişilebilen tüm düğümleri bulur
     */
    static erisilebilirDugumler(
        baslangic: string,
        graf: Map<string, string[]>
    ): Set<string> {
        const erisilebilir = new Set<string>();
        const kuyruk: string[] = [baslangic];

        while (kuyruk.length > 0) {
            const dugum = kuyruk.shift()!;

            if (erisilebilir.has(dugum)) continue;
            erisilebilir.add(dugum);

            const komsular = graf.get(dugum) || [];
            for (const komsu of komsular) {
                if (!erisilebilir.has(komsu)) {
                    kuyruk.push(komsu);
                }
            }
        }

        return erisilebilir;
    }

    /**
     * İki düğüm arasındaki en kısa mesafeyi bulur
     */
    static mesafeBul(
        baslangic: string,
        hedef: string,
        graf: Map<string, string[]>
    ): number {
        if (baslangic === hedef) return 0;

        const ziyaretEdildi = new Set<string>();
        const kuyruk: Array<{ dugum: string; mesafe: number }> = [
            { dugum: baslangic, mesafe: 0 },
        ];

        while (kuyruk.length > 0) {
            const { dugum, mesafe } = kuyruk.shift()!;

            if (ziyaretEdildi.has(dugum)) continue;
            ziyaretEdildi.add(dugum);

            const komsular = graf.get(dugum) || [];

            for (const komsu of komsular) {
                if (komsu === hedef) {
                    return mesafe + 1;
                }

                if (!ziyaretEdildi.has(komsu)) {
                    kuyruk.push({ dugum: komsu, mesafe: mesafe + 1 });
                }
            }
        }

        return -1; // Erişilemez
    }
}
