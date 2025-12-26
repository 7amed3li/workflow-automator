import { Request, Response } from 'express';
import { GecisServisi } from '../services/transitionService';
import { asyncWrapper } from '../middleware/asyncWrapper';
import { YanitFormatlayici } from '../utils/responseFormatter';
import { gecisOlusturmaSemasi, gecisGuncellemeSemasi } from '../validators/schemas';

export class GecisController {
    static olustur = asyncWrapper(async (req: Request, res: Response) => {
        const dogrulanmisVeri = gecisOlusturmaSemasi.parse(req.body);
        const gecis = await GecisServisi.ekle(dogrulanmisVeri);
        res.status(201).json(YanitFormatlayici.basarili(gecis, 'Geçiş başarıyla oluşturuldu'));
    });

    static listele = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.query;
        if (!isAkisiId) {
            throw new Error('İş akışı ID gereklidir');
        }
        const gecisler = await GecisServisi.listele(isAkisiId as string);
        res.json(YanitFormatlayici.basarili(gecisler, 'Geçişler başarıyla getirildi'));
    });

    static idIleGetir = asyncWrapper(async (req: Request, res: Response) => {
        const { id } = req.params;
        const gecis = await GecisServisi.idIleGetir(id);
        res.json(YanitFormatlayici.basarili(gecis, 'Geçiş başarıyla getirildi'));
    });

    static guncelle = asyncWrapper(async (req: Request, res: Response) => {
        const { id } = req.params;
        const dogrulanmisVeri = gecisGuncellemeSemasi.parse(req.body);
        const gecis = await GecisServisi.guncelle(id, dogrulanmisVeri);
        res.json(YanitFormatlayici.basarili(gecis, 'Geçiş başarıyla güncellendi'));
    });

    static sil = asyncWrapper(async (req: Request, res: Response) => {
        const { id } = req.params;
        await GecisServisi.sil(id);
        res.json(YanitFormatlayici.basarili(null, 'Geçiş başarıyla silindi'));
    });
}
