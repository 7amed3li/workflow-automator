// Kural 1: Başlangıç Durumu Kontrolü
// Tam olarak bir başlangıç durumu olmalı

import { GrafYapisi } from '../../utils/graph/graphSerializer';

export interface DogrulamaHatasi {
    kural: string;
    seviye: 'HATA' | 'UYARI';
    mesaj: string;
    etkilenenDurumlar?: string[];
}

export class BaslangicDurumuKurali {
    static dogrula(graf: GrafYapisi): DogrulamaHatasi[] {
        const hatalar: DogrulamaHatasi[] = [];
        const baslangicDurumlari: string[] = [];

        // Başlangıç durumlarını bul
        for (const [id, durum] of graf.durumlar.entries()) {
            if (durum.tip === 'baslangic') {
                baslangicDurumlari.push(id);
            }
        }

        // Kontroller
        if (baslangicDurumlari.length === 0) {
            hatalar.push({
                kural: 'BASLANGIC_DURUMU',
                seviye: 'HATA',
                mesaj: 'İş akışında başlangıç durumu bulunamadı',
            });
        } else if (baslangicDurumlari.length > 1) {
            hatalar.push({
                kural: 'BASLANGIC_DURUMU',
                seviye: 'HATA',
                mesaj: `İş akışında birden fazla başlangıç durumu var (${baslangicDurumlari.length} adet)`,
                etkilenenDurumlar: baslangicDurumlari,
            });
        }

        return hatalar;
    }
}
