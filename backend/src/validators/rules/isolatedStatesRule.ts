// Kural 3: İzole Durumlar Kontrolü
// Hiçbir giriş veya çıkış geçişi olmayan durumları tespit eder

import { GrafYapisi } from '../../utils/graph/graphSerializer';
import { DogrulamaHatasi } from './startStateRule';

export class IzoleDurumlarKurali {
    static dogrula(graf: GrafYapisi): DogrulamaHatasi[] {
        const hatalar: DogrulamaHatasi[] = [];
        const izoleDurumlar: string[] = [];

        // Her durum için giriş ve çıkış sayısını hesapla
        const girisSayisi = new Map<string, number>();
        const cikisSayisi = new Map<string, number>();

        // Başlat
        for (const id of graf.durumlar.keys()) {
            girisSayisi.set(id, 0);
            cikisSayisi.set(id, 0);
        }

        // Geçişlerden say
        for (const [kaynak, hedefler] of graf.dugumler.entries()) {
            cikisSayisi.set(kaynak, hedefler.length);
            for (const hedef of hedefler) {
                girisSayisi.set(hedef, (girisSayisi.get(hedef) || 0) + 1);
            }
        }

        // İzole durumları bul (başlangıç ve bitiş hariç)
        for (const [id, durum] of graf.durumlar.entries()) {
            const giris = girisSayisi.get(id) || 0;
            const cikis = cikisSayisi.get(id) || 0;

            // Başlangıç durumu giriş olmadan olabilir
            // Bitiş durumu çıkış olmadan olabilir
            const baslangiçMi = durum.tip === 'baslangic';
            const bitisMi = durum.tip === 'bitis';

            if (!baslangiçMi && !bitisMi && giris === 0 && cikis === 0) {
                izoleDurumlar.push(id);
            }
        }

        if (izoleDurumlar.length > 0) {
            hatalar.push({
                kural: 'IZOLE_DURUMLAR',
                seviye: 'HATA',
                mesaj: `${izoleDurumlar.length} adet izole durum bulundu (hiçbir geçişi yok)`,
                etkilenenDurumlar: izoleDurumlar,
            });
        }

        return hatalar;
    }
}
