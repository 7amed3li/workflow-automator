// Kimlik Doğrulama Servisi - Kayıt ve Giriş

import prisma from '../prisma/client';
import bcrypt from 'bcrypt';
import { JWTYardimci } from '../utils/jwt';
import { YetkisizHata, CakismaHatasi, BulunamadiHatasi } from '../utils/exceptions';
import logger from '../utils/logger';

export class KimlikDogrulamaServisi {
    /**
     * Yeni kullanıcı kaydı
     */
    static async kayitOl(veri: {
        email: string;
        sifre: string;
        adSoyad: string;
    }) {
        // Email kontrolü
        const mevcutKullanici = await prisma.kullanici.findUnique({
            where: { email: veri.email },
        });

        if (mevcutKullanici && !mevcutKullanici.silinmeTarihi) {
            throw new CakismaHatasi('Bu e-posta adresi zaten kullanılıyor');
        }

        // Şifreyi hashle
        const hashlenmisSifre = await bcrypt.hash(veri.sifre, 10);

        // Kullanıcı oluştur
        const kullanici = await prisma.kullanici.create({
            data: {
                email: veri.email,
                sifre: hashlenmisSifre,
                adSoyad: veri.adSoyad,
                rol: 'kullanici',
                aktif: true,
            },
            select: {
                id: true,
                email: true,
                adSoyad: true,
                rol: true,
                olusturulmaTarihi: true,
            },
        });

        // JWT token oluştur
        const token = JWTYardimci.tokenOlustur({
            kullaniciId: kullanici.id,
            email: kullanici.email,
            rol: kullanici.rol,
        });

        logger.bilgi(`Yeni kullanıcı kaydı: ${kullanici.email}`, { id: kullanici.id });

        return {
            kullanici,
            token,
        };
    }

    /**
     * Kullanıcı girişi
     */
    static async girisYap(veri: { email: string; sifre: string }) {
        // Kullanıcıyı bul
        const kullanici = await prisma.kullanici.findFirst({
            where: {
                email: veri.email,
                silinmeTarihi: null,
            },
        });

        if (!kullanici) {
            throw new YetkisizHata('E-posta veya şifre hatalı');
        }

        if (!kullanici.aktif) {
            throw new YetkisizHata('Hesabınız devre dışı bırakılmış');
        }

        // Şifre kontrolü
        const sifreGecerli = await bcrypt.compare(veri.sifre, kullanici.sifre);

        if (!sifreGecerli) {
            throw new YetkisizHata('E-posta veya şifre hatalı');
        }

        // JWT token oluştur
        const token = JWTYardimci.tokenOlustur({
            kullaniciId: kullanici.id,
            email: kullanici.email,
            rol: kullanici.rol,
        });

        logger.bilgi(`Kullanıcı girişi: ${kullanici.email}`, { id: kullanici.id });

        return {
            kullanici: {
                id: kullanici.id,
                email: kullanici.email,
                adSoyad: kullanici.adSoyad,
                rol: kullanici.rol,
            },
            token,
        };
    }

    /**
     * Token doğrula ve kullanıcı bilgilerini getir
     */
    static async tokenDogrula(token: string) {
        const payload = JWTYardimci.tokenDogrula(token);

        const kullanici = await prisma.kullanici.findFirst({
            where: {
                id: payload.kullaniciId,
                silinmeTarihi: null,
                aktif: true,
            },
            select: {
                id: true,
                email: true,
                adSoyad: true,
                rol: true,
            },
        });

        if (!kullanici) {
            throw new YetkisizHata('Kullanıcı bulunamadı veya devre dışı');
        }

        return kullanici;
    }

    /**
     * Kullanıcı profil bilgilerini getir
     */
    static async profilGetir(kullaniciId: string) {
        const kullanici = await prisma.kullanici.findUnique({
            where: { id: kullaniciId },
            select: {
                id: true,
                email: true,
                adSoyad: true,
                rol: true,
            },
        });

        if (!kullanici) {
            throw new BulunamadiHatasi('Kullanıcı bulunamadı');
        }

        return kullanici;
    }

    /**
     * Kullanıcı profili güncelleme
     */
    static async profilGuncelle(kullaniciId: string, veri: { adSoyad?: string; sifre?: string }) {
        const kullanici = await prisma.kullanici.findUnique({
            where: { id: kullaniciId },
        });

        if (!kullanici) {
            throw new BulunamadiHatasi('Kullanıcı bulunamadı');
        }

        const guncellenecekVeri: any = {};

        if (veri.adSoyad) {
            guncellenecekVeri.adSoyad = veri.adSoyad;
        }

        if (veri.sifre) {
            guncellenecekVeri.sifre = await bcrypt.hash(veri.sifre, 10);
        }

        const guncellenmisKullanici = await prisma.kullanici.update({
            where: { id: kullaniciId },
            data: guncellenecekVeri,
            select: {
                id: true,
                email: true,
                adSoyad: true,
                rol: true,
            },
        });

        logger.bilgi(`Kullanıcı profili güncellendi: ${kullanici.email}`, { id: kullanici.id });

        return guncellenmisKullanici;
    }
}
