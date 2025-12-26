// Doğrulama Motoru - Tüm 12 kuralı çalıştırır

import { GrafSerializator } from '../utils/graph/graphSerializer';
import { DogrulamaHatasi } from './rules/startStateRule';
import { BaslangicDurumuKurali } from './rules/startStateRule';
import { BitisDurumuKurali } from './rules/endStateRule';
import { IzoleDurumlarKurali } from './rules/isolatedStatesRule';
import { ErisilemeyenDurumlarKurali } from './rules/unreachableStatesRule';
import { CikmazDurumlarKurali } from './rules/deadEndStatesRule';
import { TanimsizGecisKurali } from './rules/undefinedTransitionRule';
import { GecisOlayiKurali } from './rules/transitionEventRule';
import { TekrarlayanIsimlerKurali } from './rules/duplicateNamesRule';
import { DaireselDongulerKurali } from './rules/circularLoopsRule';
import { TutarsizYollarKurali } from './rules/inconsistentPathsRule';
import { GecersizGrafYapisiKurali } from './rules/invalidGraphStructureRule';
import { TanimsizDavranislarKurali } from './rules/undefinedBehaviorsRule';
import { AlphabetKurali } from './rules/alphabetRule';

export interface DogrulamaSonucu {
    gecerli: boolean;
    toplamHata: number;
    toplamUyari: number;
    hatalar: DogrulamaHatasi[];
    kuralSonuclari: {
        [kural: string]: {
            gecti: boolean;
            hataSayisi: number;
            uyariSayisi: number;
        };
    };
    ozet: string;
}

export class DogrulamaMotoru {
    /**
     * İş akışını tüm kurallarla doğrular
     */
    static async isAkisiniDogrula(
        durumlar: any[],
        gecisler: any[],
        alfabe?: string[]
    ): Promise<DogrulamaSonucu> {
        // Graf yapısını oluştur
        const graf = GrafSerializator.isAkisindanGrafOlustur(
            durumlar.map((d) => ({
                id: d.id,
                ad: d.ad,
                tip: d.tip,
            })),
            gecisler.map((g) => ({
                id: g.id,
                ad: g.ad,
                kaynakDurumId: g.kaynakDurumId,
                hedefDurumId: g.hedefDurumId,
                olay: g.olay,
                kosul: g.kosul,
            }))
        );

        const tumHatalar: DogrulamaHatasi[] = [];
        const kuralSonuclari: any = {};

        // Kural 1: Başlangıç durumu kontrolü
        const kural1 = BaslangicDurumuKurali.dogrula(graf);
        this.kuralSonucuEkle(kuralSonuclari, 'Kural 1: Başlangıç Durumu', kural1);
        tumHatalar.push(...kural1);

        // Kural 2: Bitiş durumu kontrolü
        const kural2 = BitisDurumuKurali.dogrula(graf);
        this.kuralSonucuEkle(kuralSonuclari, 'Kural 2: Bitiş Durumu', kural2);
        tumHatalar.push(...kural2);

        // Kural 3: İzole durumlar
        const kural3 = IzoleDurumlarKurali.dogrula(graf);
        this.kuralSonucuEkle(kuralSonuclari, 'Kural 3: İzole Durumlar', kural3);
        tumHatalar.push(...kural3);

        // Kural 4: Erişilemeyen durumlar
        const kural4 = ErisilemeyenDurumlarKurali.dogrula(graf);
        this.kuralSonucuEkle(kuralSonuclari, 'Kural 4: Erişilemeyen Durumlar', kural4);
        tumHatalar.push(...kural4);

        // Kural 5: Çıkmaz durumlar
        const kural5 = CikmazDurumlarKurali.dogrula(graf);
        this.kuralSonucuEkle(kuralSonuclari, 'Kural 5: Çıkmaz Durumlar', kural5);
        tumHatalar.push(...kural5);

        // Kural 6: Tanımsız geçiş hedefi
        const kural6 = TanimsizGecisKurali.dogrula(graf);
        this.kuralSonucuEkle(kuralSonuclari, 'Kural 6: Tanımsız Geçiş', kural6);
        tumHatalar.push(...kural6);

        // Kural 7: Geçiş olayı
        const kural7 = GecisOlayiKurali.dogrula(graf);
        this.kuralSonucuEkle(kuralSonuclari, 'Kural 7: Geçiş Olayı', kural7);
        tumHatalar.push(...kural7);

        // Kural 8: Tekrarlayan isimler
        const kural8 = TekrarlayanIsimlerKurali.dogrula(graf);
        this.kuralSonucuEkle(kuralSonuclari, 'Kural 8: Tekrarlayan İsimler', kural8);
        tumHatalar.push(...kural8);

        // Kural 9: Dairesel döngüler
        const kural9 = DaireselDongulerKurali.dogrula(graf);
        this.kuralSonucuEkle(kuralSonuclari, 'Kural 9: Dairesel Döngüler', kural9);
        tumHatalar.push(...kural9);

        // Kural 10: Tutarsız yollar
        const kural10 = TutarsizYollarKurali.dogrula(graf);
        this.kuralSonucuEkle(kuralSonuclari, 'Kural 10: Tutarsız Yollar', kural10);
        tumHatalar.push(...kural10);

        // Kural 11: Geçersiz graf yapısı
        const kural11 = GecersizGrafYapisiKurali.dogrula(graf);
        this.kuralSonucuEkle(kuralSonuclari, 'Kural 11: Geçersiz Graf Yapısı', kural11);
        tumHatalar.push(...kural11);

        // Kural 12: Tanımsız davranışlar
        const kural12 = TanimsizDavranislarKurali.dogrula(graf);
        this.kuralSonucuEkle(kuralSonuclari, 'Kural 12: Tanımsız Davranışlar', kural12);
        tumHatalar.push(...kural12);

        // Kural 13: Alfabe kontrolü (if alphabet provided)
        if (alfabe && alfabe.length >= 0) {
            const kural13 = AlphabetKurali.dogrula(graf, alfabe);
            this.kuralSonucuEkle(kuralSonuclari, 'Kural 13: Alfabe Kontrolü', kural13);
            tumHatalar.push(...kural13);
        }

        // Sonuçları hesapla
        const toplamHata = tumHatalar.filter((h) => h.seviye === 'HATA').length;
        const toplamUyari = tumHatalar.filter((h) => h.seviye === 'UYARI').length;
        const gecerli = toplamHata === 0;

        const ozet = this.ozetOlustur(toplamHata, toplamUyari, gecerli);

        return {
            gecerli,
            toplamHata,
            toplamUyari,
            hatalar: tumHatalar,
            kuralSonuclari,
            ozet,
        };
    }

    private static kuralSonucuEkle(
        kuralSonuclari: any,
        kuralAdi: string,
        hatalar: DogrulamaHatasi[]
    ): void {
        const hataSayisi = hatalar.filter((h) => h.seviye === 'HATA').length;
        const uyariSayisi = hatalar.filter((h) => h.seviye === 'UYARI').length;

        kuralSonuclari[kuralAdi] = {
            gecti: hataSayisi === 0,
            hataSayisi,
            uyariSayisi,
        };
    }

    private static ozetOlustur(
        toplamHata: number,
        toplamUyari: number,
        gecerli: boolean
    ): string {
        if (gecerli && toplamUyari === 0) {
            return '✅ İş akışı tamamen geçerli, hiçbir hata veya uyarı yok';
        } else if (gecerli && toplamUyari > 0) {
            return `✅ İş akışı geçerli, ancak ${toplamUyari} uyarı var`;
        } else {
            return `❌ İş akışı geçersiz: ${toplamHata} hata, ${toplamUyari} uyarı`;
        }
    }
}
