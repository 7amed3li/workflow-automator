// Özel İstisna Sınıfları - Türkçe Hata Yönetimi

export class TemelHata extends Error {
    public durum: number;
    public kod: string;

    constructor(mesaj: string, durum: number = 500, kod: string = 'GENEL_HATA') {
        super(mesaj);
        this.name = this.constructor.name;
        this.durum = durum;
        this.kod = kod;
        Error.captureStackTrace(this, this.constructor);
    }
}

export class DogrulamaHatasi extends TemelHata {
    constructor(mesaj: string = 'Doğrulama hatası') {
        super(mesaj, 400, 'DOGRULAMA_HATASI');
    }
}

export class BulunamadiHatasi extends TemelHata {
    constructor(mesaj: string = 'Kaynak bulunamadı') {
        super(mesaj, 404, 'BULUNAMADI');
    }
}

export class YetkisizHata extends TemelHata {
    constructor(mesaj: string = 'Yetkisiz erişim') {
        super(mesaj, 401, 'YETKISIZ');
    }
}

export class YasaklanmisHata extends TemelHata {
    constructor(mesaj: string = 'Bu işlem için yetkiniz yok') {
        super(mesaj, 403, 'YASAKLANMIS');
    }
}

export class CakismaHatasi extends TemelHata {
    constructor(mesaj: string = 'Kaynak zaten mevcut') {
        super(mesaj, 409, 'CAKISMA');
    }
}

export class SunucuHatasi extends TemelHata {
    constructor(mesaj: string = 'Sunucu hatası') {
        super(mesaj, 500, 'SUNUCU_HATASI');
    }
}

export class IsAkisiHatasi extends TemelHata {
    constructor(mesaj: string = 'İş akışı hatası') {
        super(mesaj, 400, 'IS_AKISI_HATASI');
    }
}

export class SimulasyonHatasi extends TemelHata {
    constructor(mesaj: string = 'Simülasyon hatası') {
        super(mesaj, 400, 'SIMULASYON_HATASI');
    }
}
