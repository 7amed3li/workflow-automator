// Çıkmaz Durum Bulucu - Bitiş durumuna ulaşamayan durumları bulur

import { BFS } from './bfs';

export class CikmazBulucu {
    /**
     * Bitiş durumlarına ulaşamayan durumları bulur
     */
    static cikmazDurumlariBul(
        bitisDurumlari: string[],
        tumDurumlar: string[],
        tersGraf: Map<string, string[]>
    ): string[] {
        // Tüm bitiş durumlarından geriye doğru erişilebilen durumları bul
        const bitisDurumundanErisilebilir = new Set<string>();

        for (const bitisDurumu of bitisDurumlari) {
            const erisilebilir = BFS.erisilebilirDugumler(bitisDurumu, tersGraf);
            erisilebilir.forEach((durum) => bitisDurumundanErisilebilir.add(durum));
        }

        // Bitiş durumuna ulaşamayan durumları filtrele
        const cikmazlar = tumDurumlar.filter(
            (durum) =>
                !bitisDurumundanErisilebilir.has(durum) &&
                !bitisDurumlari.includes(durum)
        );

        return cikmazlar;
    }

    /**
     * Ters graf oluşturur (geçişleri tersine çevirir)
     */
    static tersGrafOlustur(graf: Map<string, string[]>): Map<string, string[]> {
        const tersGraf = new Map<string, string[]>();

        // Tüm düğümleri başlat
        for (const dugum of graf.keys()) {
            if (!tersGraf.has(dugum)) {
                tersGraf.set(dugum, []);
            }
        }

        // Kenarları tersine çevir
        for (const [kaynak, hedefler] of graf.entries()) {
            for (const hedef of hedefler) {
                if (!tersGraf.has(hedef)) {
                    tersGraf.set(hedef, []);
                }
                tersGraf.get(hedef)!.push(kaynak);
            }
        }

        return tersGraf;
    }

    /**
     * Çıkmaz durumların detaylı raporunu oluşturur
     */
    static detayliRapor(
        bitisDurumlari: string[],
        tumDurumlar: string[],
        durumAdlari: Map<string, string>,
        graf: Map<string, string[]>
    ): {
        normalDurumSayisi: number;
        cikmazSayisi: number;
        cikmazlar: Array<{ id: string; ad: string }>;
    } {
        const tersGraf = this.tersGrafOlustur(graf);
        const cikmazlar = this.cikmazDurumlariBul(
            bitisDurumlari,
            tumDurumlar,
            tersGraf
        );

        return {
            normalDurumSayisi: tumDurumlar.length - cikmazlar.length,
            cikmazSayisi: cikmazlar.length,
            cikmazlar: cikmazlar.map((id) => ({
                id,
                ad: durumAdlari.get(id) || 'Bilinmeyen',
            })),
        };
    }

    /**
     * Belirli bir durumun çıkmaz olup olmadığını kontrol eder
     */
    static cikmazMi(
        durumId: string,
        bitisDurumlari: string[],
        graf: Map<string, string[]>
    ): boolean {
        // Bitiş durumu ise çıkmaz değildir
        if (bitisDurumlari.includes(durumId)) {
            return false;
        }

        // Bu durumdan herhangi bir bitiş durumuna yol var mı kontrol et
        for (const bitisDurumu of bitisDurumlari) {
            const yol = BFS.yolBul(durumId, bitisDurumu, graf);
            if (yol) {
                return false; // Yol bulundu, çıkmaz değil
            }
        }

        return true; // Hiçbir bitiş durumuna yol yok, çıkmaz
    }
}
