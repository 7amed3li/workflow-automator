// API Yanıt Formatlayıcı - Standart JSON Yanıtları

export interface BasariYaniti<T = any> {
    basarili: true;
    mesaj: string;
    veri: T;
    zaman: string;
}

export interface HataYaniti {
    basarili: false;
    mesaj: string;
    hata: {
        kod: string;
        detaylar?: any;
    };
    zaman: string;
}

export class YanitFormatlayici {
    static basarili<T>(veri: T, mesaj: string = 'İşlem başarılı'): BasariYaniti<T> {
        return {
            basarili: true,
            mesaj,
            veri,
            zaman: new Date().toISOString(),
        };
    }

    static hata(
        mesaj: string,
        kod: string = 'HATA',
        detaylar?: any
    ): HataYaniti {
        return {
            basarili: false,
            mesaj,
            hata: {
                kod,
                detaylar,
            },
            zaman: new Date().toISOString(),
        };
    }

    static sayfalanmis<T>(
        veri: T[],
        toplam: number,
        sayfa: number,
        sayfaBoyutu: number,
        mesaj: string = 'Veriler başarıyla getirildi'
    ) {
        return {
            basarili: true,
            mesaj,
            veri,
            sayfalama: {
                toplam,
                sayfa,
                sayfaBoyutu,
                toplamSayfa: Math.ceil(toplam / sayfaBoyutu),
            },
            zaman: new Date().toISOString(),
        };
    }
}
