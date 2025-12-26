// Erişilemeyen Durum Bulucu

import { BFS } from './bfs';

export class ErisilemeyenBulucu {
    /**
     * Başlangıç durumundan erişilemeyen durumları bulur
     */
    static erisilemeyenDurumlariBul(
        baslangicDurumId: string,
        tumDurumlar: string[],
        graf: Map<string, string[]>
    ): string[] {
        // Başlangıçtan erişilebilen tüm durumları bul
        const erisilebilir = BFS.erisilebilirDugumler(baslangicDurumId, graf);

        // Erişilemeyen durumları filtrele
        const erisilemeyenler = tumDurumlar.filter(
            (durum) => !erisilebilir.has(durum)
        );

        return erisilemeyenler;
    }

    /**
     * Her durumun erişilebilirlik durumunu kontrol eder
     */
    static erisebilirlikHaritasi(
        baslangicDurumId: string,
        tumDurumlar: string[],
        graf: Map<string, string[]>
    ): Map<string, boolean> {
        const harita = new Map<string, boolean>();
        const erisilebilir = BFS.erisilebilirDugumler(baslangicDurumId, graf);

        for (const durum of tumDurumlar) {
            harita.set(durum, erisilebilir.has(durum));
        }

        return harita;
    }

    /**
     * Erişilemeyen durumların detaylı raporunu oluşturur
     */
    static detayliRapor(
        baslangicDurumId: string,
        tumDurumlar: string[],
        durumAdlari: Map<string, string>,
        graf: Map<string, string[]>
    ): {
        erisilebilirSayisi: number;
        erisilemeyenSayisi: number;
        erisilemeyenler: Array<{ id: string; ad: string }>;
    } {
        const erisilemeyenler = this.erisilemeyenDurumlariBul(
            baslangicDurumId,
            tumDurumlar,
            graf
        );

        return {
            erisilebilirSayisi: tumDurumlar.length - erisilemeyenler.length,
            erisilemeyenSayisi: erisilemeyenler.length,
            erisilemeyenler: erisilemeyenler.map((id) => ({
                id,
                ad: durumAdlari.get(id) || 'Bilinmeyen',
            })),
        };
    }
}
