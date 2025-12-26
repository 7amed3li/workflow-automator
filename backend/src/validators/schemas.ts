// Zod Şemaları - Giriş Doğrulama

import { z } from 'zod';

// Kullanıcı Şemaları
export const kullaniciKayitSemasi = z.object({
    email: z.string().email('Geçerli bir e-posta adresi giriniz'),
    sifre: z.string().min(6, 'Şifre en az 6 karakter olmalıdır'),
    adSoyad: z.string().min(2, 'Ad soyad en az 2 karakter olmalıdır'),
});

export const kullaniciGirisSemasi = z.object({
    email: z.string().email('Geçerli bir e-posta adresi giriniz'),
    sifre: z.string().min(1, 'Şifre gereklidir'),
});

// İş Akışı Şemaları
export const isAkisiOlusturmaSemasi = z.object({
    isim: z.string().min(1, 'İş akışı adı gereklidir').max(100, 'İş akışı adı çok uzun'),
    aciklama: z.string().optional().default(''),
    durum: z.enum(['taslak', 'aktif', 'arsivlendi']).default('taslak'),
});

export const isAkisiGuncellemeSemasi = z.object({
    ad: z.string().min(1).max(100).optional(),
    aciklama: z.string().optional(),
    durum: z.enum(['taslak', 'aktif', 'arsivlendi']).optional(),
});

// Durum Şemaları
export const durumOlusturmaSemasi = z.object({
    ad: z.string().min(1, 'Durum adı gereklidir').max(100),
    tip: z.enum(['baslangic', 'ara', 'bitis'], {
        errorMap: () => ({ message: 'Geçersiz durum tipi' }),
    }),
    aciklama: z.string().optional(),
    renk: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Geçersiz renk kodu').optional(),
    pozisyonX: z.number().optional(),
    pozisyonY: z.number().optional(),
    isAkisiId: z.string().uuid('Geçersiz iş akışı ID'),
});

export const durumGuncellemeSemasi = z.object({
    ad: z.string().min(1).max(100).optional(),
    tip: z.enum(['baslangic', 'ara', 'bitis']).optional(),
    aciklama: z.string().optional(),
    renk: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
    pozisyonX: z.number().optional(),
    pozisyonY: z.number().optional(),
});

// Geçiş Şemaları
export const gecisOlusturmaSemasi = z.object({
    ad: z.string().min(1, 'Geçiş adı gereklidir').max(100),
    olay: z.string().min(1, 'Olay gereklidir'),
    kosul: z.string().optional(),
    oncelik: z.number().int().min(0).default(0),
    isAkisiId: z.string().uuid('Geçersiz iş akışı ID'),
    kaynakDurumId: z.string().uuid('Geçersiz kaynak durum ID'),
    hedefDurumId: z.string().uuid('Geçersiz hedef durum ID'),
});

export const gecisGuncellemeSemasi = z.object({
    ad: z.string().min(1).max(100).optional(),
    olay: z.string().min(1).optional(),
    kosul: z.string().optional(),
    oncelik: z.number().int().min(0).optional(),
    kaynakDurumId: z.string().uuid().optional(),
    hedefDurumId: z.string().uuid().optional(),
});

// Simülasyon Şeması
export const simulasyonCalistirmaSemasi = z.object({
    olaylar: z.array(z.string()).min(1, 'En az bir olay gereklidir'),
    baglam: z.record(z.any()).optional(),
});

// Versiyon Şeması
export const versiyonOlusturmaSemasi = z.object({
    aciklama: z.string().optional(),
    etiket: z.string().max(50).optional(),
});

// Graf Yükleme Şeması
export const grafYuklemeSemasi = z.object({
    isAkisiId: z.string().uuid('Geçersiz iş akışı ID'),
    grafResmi: z.string().min(1, 'Graf resmi gereklidir'), // Base64
});

// Sayfalama Şeması
export const sayfalamaSeması = z.object({
    sayfa: z.number().int().min(1).default(1),
    sayfaBoyutu: z.number().int().min(1).max(100).default(10),
});

// UUID Parametresi
export const uuidParametreSemasi = z.object({
    id: z.string().uuid('Geçersiz ID formatı'),
});
