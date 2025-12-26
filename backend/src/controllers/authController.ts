// Kimlik Doğrulama Controller

import { Request, Response } from 'express';
import { KimlikDogrulamaServisi } from '../services/authService';
import { asyncWrapper } from '../middleware/asyncWrapper';
import { YanitFormatlayici } from '../utils/responseFormatter';
import { kullaniciKayitSemasi, kullaniciGirisSemasi } from '../validators/schemas';
import { z } from 'zod';

const profilGuncellemeSemasi = z.object({
    adSoyad: z.string().min(2).optional(),
    sifre: z.string().min(6).optional(),
});

export class KimlikDogrulamaController {
    static kayitOl = asyncWrapper(async (req: Request, res: Response) => {
        const dogrulanmisVeri = kullaniciKayitSemasi.parse(req.body);
        const sonuc = await KimlikDogrulamaServisi.kayitOl(dogrulanmisVeri);

        res.status(201).json(
            YanitFormatlayici.basarili(sonuc, 'Kayıt başarılı')
        );
    });

    static girisYap = asyncWrapper(async (req: Request, res: Response) => {
        const dogrulanmisVeri = kullaniciGirisSemasi.parse(req.body);
        const sonuc = await KimlikDogrulamaServisi.girisYap(dogrulanmisVeri);

        res.json(
            YanitFormatlayici.basarili(sonuc, 'Giriş başarılı')
        );
    });

    static profil = asyncWrapper(async (req: Request, res: Response) => {
        // Token'dan gelen ID ile güncel veriyi çek
        const kullaniciId = (req as any).kullanici.kullaniciId;
        const guncelKullanici = await KimlikDogrulamaServisi.profilGetir(kullaniciId);

        res.json(
            YanitFormatlayici.basarili(guncelKullanici, 'Profil bilgileri')
        );
    });

    static profilGuncelle = asyncWrapper(async (req: Request, res: Response) => {
        const dogrulanmisVeri = profilGuncellemeSemasi.parse(req.body);
        const sonuc = await KimlikDogrulamaServisi.profilGuncelle((req as any).kullanici.kullaniciId, dogrulanmisVeri);

        res.json(
            YanitFormatlayici.basarili(sonuc, 'Profil güncellendi')
        );
    });
}
