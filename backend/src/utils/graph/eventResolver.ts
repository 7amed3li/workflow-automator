// Olay Çözümleyici - Geçiş olaylarını işler ve doğrular

export interface OlayCozumleme {
    gecerli: boolean;
    mesaj: string;
    eslesenGecis?: string;
}

export class OlayCozumleyici {
    /**
     * Belirli bir olayın mevcut durumdan geçerli olup olmadığını kontrol eder
     */
    static olayCozumle(
        mevcutDurumId: string,
        olay: string,
        gecisler: Array<{
            id: string;
            kaynakDurumId: string;
            hedefDurumId: string;
            olay: string;
            kosul?: string;
        }>,
        baglam?: any
    ): OlayCozumleme {
        // Mevcut durumdan çıkan geçişleri filtrele
        const uygunGecisler = gecisler.filter(
            (g) => g.kaynakDurumId === mevcutDurumId && g.olay === olay
        );

        if (uygunGecisler.length === 0) {
            return {
                gecerli: false,
                mesaj: `'${olay}' olayı mevcut durumda geçerli değil`,
            };
        }

        // Olası geçerli geçişleri topla
        const gecerliGecisler = [];

        for (const gecis of uygunGecisler) {
            if (!gecis.kosul) {
                gecerliGecisler.push(gecis);
            } else {
                const kosulGecerli = this.kosuluDegerlendir(gecis.kosul, baglam);
                if (kosulGecerli) {
                    gecerliGecisler.push(gecis);
                }
            }
        }

        // 1. Hiç geçerli geçiş yoksa
        if (gecerliGecisler.length === 0) {
            return {
                gecerli: false,
                mesaj: `'${olay}' olayı için hiçbir koşul sağlanmadı`,
            };
        }

        // 2. Birden fazla geçerli geçiş varsa (Non-determinism hatası!)
        if (gecerliGecisler.length > 1) {
            return {
                gecerli: false,
                mesaj: `'${olay}' olayı için ${gecerliGecisler.length} farklı yol bulundu (Belirsiz Davranış/Non-determinism). Lütfen koşulları kontrol edin.`,
            };
        }

        // 3. Tek bir geçerli geçiş varsa
        return {
            gecerli: true,
            mesaj: `'${olay}' olayı başarıyla çözümlendi`,
            eslesenGecis: gecerliGecisler[0].id,
        };
    }

    /**
     * Koşul ifadesini değerlendirir (basit JSON koşulları)
     */
    private static kosuluDegerlendir(kosul: string, baglam?: any): boolean {
        try {
            const kosulObj = JSON.parse(kosul);

            // Basit eşitlik kontrolü
            if (kosulObj.type === 'equals') {
                const deger = baglam?.[kosulObj.field];
                return deger === kosulObj.value;
            }

            // Büyüktür kontrolü
            if (kosulObj.type === 'greaterThan') {
                const deger = baglam?.[kosulObj.field];
                return deger > kosulObj.value;
            }

            // Küçüktür kontrolü
            if (kosulObj.type === 'lessThan') {
                const deger = baglam?.[kosulObj.field];
                return deger < kosulObj.value;
            }

            // Varsayılan: koşul geçerli kabul edilir
            return true;
        } catch {
            // JSON parse hatası, koşul geçersiz
            return false;
        }
    }

    /**
     * Bir durumdan mümkün olan tüm olayları listeler
     */
    static mumkunOlaylariListele(
        durumId: string,
        gecisler: Array<{
            kaynakDurumId: string;
            olay: string;
        }>
    ): string[] {
        const olaylar = gecisler
            .filter((g) => g.kaynakDurumId === durumId)
            .map((g) => g.olay);

        // Tekrarları kaldır
        return Array.from(new Set(olaylar));
    }

    /**
     * Olay zincirini doğrular
     */
    static olayZinciriDogrula(
        baslangicDurumId: string,
        olaylar: string[],
        gecisler: Array<{
            id: string;
            kaynakDurumId: string;
            hedefDurumId: string;
            olay: string;
            kosul?: string;
        }>
    ): {
        gecerli: boolean;
        izlenenYol: string[];
        hataMesaji?: string;
    } {
        let mevcutDurum = baslangicDurumId;
        const izlenenYol: string[] = [mevcutDurum];

        for (let i = 0; i < olaylar.length; i++) {
            const olay = olaylar[i];
            const cozumleme = this.olayCozumle(mevcutDurum, olay, gecisler);

            if (!cozumleme.gecerli) {
                return {
                    gecerli: false,
                    izlenenYol,
                    hataMesaji: `Olay ${i + 1} (${olay}): ${cozumleme.mesaj}`,
                };
            }

            // Sonraki duruma geç
            const gecis = gecisler.find((g) => g.id === cozumleme.eslesenGecis);
            if (gecis) {
                mevcutDurum = gecis.hedefDurumId;
                izlenenYol.push(mevcutDurum);
            }
        }

        return {
            gecerli: true,
            izlenenYol,
        };
    }
}
