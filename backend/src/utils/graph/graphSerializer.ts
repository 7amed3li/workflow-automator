// Graf Serileştirici - İş akışını graf yapısına dönüştürür

export interface DurumBilgisi {
    id: string;
    ad: string;
    tip: string;
}

export interface GecisBilgisi {
    id: string;
    ad: string;
    kaynakDurumId: string;
    hedefDurumId: string;
    olay: string;
}

export interface GrafYapisi {
    dugumler: Map<string, string[]>; // dugumId -> komşular
    durumlar: Map<string, DurumBilgisi>;
    gecisler: GecisBilgisi[];
    baslangicDurumu?: string;
    bitisDurumlari: string[];
}

export class GrafSerializator {
    /**
     * İş akışı verilerini graf yapısına dönüştürür
     */
    static isAkisindanGrafOlustur(
        durumlar: DurumBilgisi[],
        gecisler: GecisBilgisi[]
    ): GrafYapisi {
        const dugumler = new Map<string, string[]>();
        const durumMap = new Map<string, DurumBilgisi>();
        const baslangicDurumlari: string[] = [];
        const bitisDurumlari: string[] = [];

        // Durumları işle
        for (const durum of durumlar) {
            dugumler.set(durum.id, []);
            durumMap.set(durum.id, durum);

            if (durum.tip === 'baslangic') {
                baslangicDurumlari.push(durum.id);
            } else if (durum.tip === 'bitis') {
                bitisDurumlari.push(durum.id);
            }
        }

        // Geçişleri işle
        for (const gecis of gecisler) {
            const komsular = dugumler.get(gecis.kaynakDurumId) || [];
            komsular.push(gecis.hedefDurumId);
            dugumler.set(gecis.kaynakDurumId, komsular);
        }

        return {
            dugumler,
            durumlar: durumMap,
            gecisler,
            baslangicDurumu: baslangicDurumlari[0],
            bitisDurumlari,
        };
    }

    /**
     * Graf yapısını JSON formatına dönüştürür
     */
    static grafıJSONaDonustur(graf: GrafYapisi): string {
        const jsonObj = {
            baslangicDurumu: graf.baslangicDurumu,
            bitisDurumlari: graf.bitisDurumlari,
            durumlar: Array.from(graf.durumlar.values()),
            gecisler: graf.gecisler,
            komsulukListesi: Object.fromEntries(graf.dugumler),
        };

        return JSON.stringify(jsonObj, null, 2);
    }

    /**
     * Komşuluk matrisi oluşturur
     */
    static komsulukMatrisiOlustur(graf: GrafYapisi): number[][] {
        const durumlar = Array.from(graf.durumlar.keys());
        const n = durumlar.length;
        const matris: number[][] = Array(n)
            .fill(0)
            .map(() => Array(n).fill(0));

        const indeksMap = new Map<string, number>();
        durumlar.forEach((id, indeks) => indeksMap.set(id, indeks));

        for (const [kaynak, hedefler] of graf.dugumler.entries()) {
            const kaynakIndeks = indeksMap.get(kaynak);
            if (kaynakIndeks === undefined) continue;

            for (const hedef of hedefler) {
                const hedefIndeks = indeksMap.get(hedef);
                if (hedefIndeks !== undefined) {
                    matris[kaynakIndeks][hedefIndeks] = 1;
                }
            }
        }

        return matris;
    }

    /**
     * Graf istatistiklerini hesaplar
     */
    static grafIstatistikleri(graf: GrafYapisi): {
        durumSayisi: number;
        gecisSayisi: number;
        baslangicSayisi: number;
        bitisSayisi: number;
        ortalamaDerecelenme: number;
        maksimumGirisDerece: number;
        maksimumCikisDerece: number;
    } {
        const durumSayisi = graf.durumlar.size;
        const gecisSayisi = graf.gecisler.length;

        // Giriş ve çıkış derecelerini hesapla
        const girisDereceleri = new Map<string, number>();
        const cikisDereceleri = new Map<string, number>();

        for (const durumId of graf.durumlar.keys()) {
            girisDereceleri.set(durumId, 0);
            cikisDereceleri.set(durumId, 0);
        }

        for (const [kaynak, hedefler] of graf.dugumler.entries()) {
            cikisDereceleri.set(kaynak, hedefler.length);
            for (const hedef of hedefler) {
                girisDereceleri.set(hedef, (girisDereceleri.get(hedef) || 0) + 1);
            }
        }

        const maksimumGirisDerece = Math.max(...Array.from(girisDereceleri.values()));
        const maksimumCikisDerece = Math.max(...Array.from(cikisDereceleri.values()));
        const ortalamaDerecelenme = gecisSayisi / durumSayisi;

        return {
            durumSayisi,
            gecisSayisi,
            baslangicSayisi: graf.baslangicDurumu ? 1 : 0,
            bitisSayisi: graf.bitisDurumlari.length,
            ortalamaDerecelenme,
            maksimumGirisDerece,
            maksimumCikisDerece,
        };
    }
}
