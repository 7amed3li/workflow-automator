import { Request, Response } from 'express';
import { DurumServisi } from '../services/stateService';
import { asyncWrapper } from '../middleware/asyncWrapper';
import { YanitFormatlayici } from '../utils/responseFormatter';
import { durumOlusturmaSemasi, durumGuncellemeSemasi } from '../validators/schemas';

export class DurumController {
    static olustur = asyncWrapper(async (req: Request, res: Response) => {
        const dogrulanmisVeri = durumOlusturmaSemasi.parse(req.body);
        const durum = await DurumServisi.ekle(dogrulanmisVeri);
        res.status(201).json(YanitFormatlayici.basarili(durum, 'Durum başarıyla oluşturuldu'));
    });

    static listele = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.query;
        if (!isAkisiId) {
            throw new Error('İş akışı ID gereklidir');
        }
        const durumlar = await DurumServisi.listele(isAkisiId as string);
        res.json(YanitFormatlayici.basarili(durumlar, 'Durumlar başarıyla getirildi'));
    });

    static idIleGetir = asyncWrapper(async (req: Request, res: Response) => {
        const { id } = req.params;
        const durum = await DurumServisi.idIleGetir(id);
        res.json(YanitFormatlayici.basarili(durum, 'Durum başarıyla getirildi'));
    });

    static guncelle = asyncWrapper(async (req: Request, res: Response) => {
        const { id } = req.params;
        const dogrulanmisVeri = durumGuncellemeSemasi.parse(req.body);
        const durum = await DurumServisi.guncelle(id, dogrulanmisVeri);
        res.json(YanitFormatlayici.basarili(durum, 'Durum başarıyla güncellendi'));
    });

    static sil = asyncWrapper(async (req: Request, res: Response) => {
        const { id } = req.params;
        await DurumServisi.sil(id);
        res.json(YanitFormatlayici.basarili(null, 'Durum başarıyla silindi'));
    });
}
