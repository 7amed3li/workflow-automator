// İş Akışı Controller

import { Request, Response } from 'express';
import { IsAkisiServisi } from '../services/workflowService';
import { asyncWrapper } from '../middleware/asyncWrapper';
import { YanitFormatlayici } from '../utils/responseFormatter';
import { isAkisiOlusturmaSemasi, isAkisiGuncellemeSemasi } from '../validators/schemas';

export class IsAkisiController {
    static olustur = asyncWrapper(async (req: Request, res: Response) => {
        const dogrulanmisVeri = isAkisiOlusturmaSemasi.parse(req.body);
        const kullaniciId = req.kullanici?.kullaniciId || req.body.kullaniciId;

        const isAkisi = await IsAkisiServisi.olustur({
            ad: dogrulanmisVeri.isim,
            aciklama: dogrulanmisVeri.aciklama,
            durum: dogrulanmisVeri.durum,
            ...(kullaniciId && { kullaniciId }),
        });

        res.status(201).json(
            YanitFormatlayici.basarili(isAkisi, 'İş akışı başarıyla oluşturuldu')
        );
    });

    static listele = asyncWrapper(async (req: Request, res: Response) => {
        const kullaniciId = req.kullanici?.kullaniciId;
        const { durum, sayfa, sayfaBoyutu } = req.query;

        const sonuc = await IsAkisiServisi.listele({
            kullaniciId,
            durum: durum as string,
            sayfa: sayfa ? parseInt(sayfa as string) : undefined,
            sayfaBoyutu: sayfaBoyutu ? parseInt(sayfaBoyutu as string) : undefined,
        });

        res.json(
            YanitFormatlayici.sayfalanmis(
                sonuc.veri,
                sonuc.toplam,
                sonuc.sayfa,
                sonuc.sayfaBoyutu,
                'İş akışları başarıyla getirildi'
            )
        );
    });

    static idIleGetir = asyncWrapper(async (req: Request, res: Response) => {
        const { id } = req.params;
        const isAkisi = await IsAkisiServisi.idIleGetir(id);

        res.json(
            YanitFormatlayici.basarili(isAkisi, 'İş akışı başarıyla getirildi')
        );
    });

    static guncelle = asyncWrapper(async (req: Request, res: Response) => {
        const { id } = req.params;
        const dogrulanmisVeri = isAkisiGuncellemeSemasi.parse(req.body);

        const isAkisi = await IsAkisiServisi.guncelle(id, dogrulanmisVeri);

        res.json(
            YanitFormatlayici.basarili(isAkisi, 'İş akışı başarıyla güncellendi')
        );
    });

    static sil = asyncWrapper(async (req: Request, res: Response) => {
        const { id } = req.params;
        const sonuc = await IsAkisiServisi.sil(id);

        res.json(YanitFormatlayici.basarili(sonuc, 'İş akışı başarıyla silindi'));
    });

    static istatistikler = asyncWrapper(async (req: Request, res: Response) => {
        const { id } = req.params;
        const istatistikler = await IsAkisiServisi.istatistikler(id);

        res.json(
            YanitFormatlayici.basarili(istatistikler, 'İstatistikler başarıyla getirildi')
        );
    });
}
