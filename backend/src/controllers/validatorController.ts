// Doğrulama Controller

import { Request, Response } from 'express';
import { DogrulamaServisi } from '../services/validationService';
import { asyncWrapper } from '../middleware/asyncWrapper';
import { YanitFormatlayici } from '../utils/responseFormatter';

export class DogrulamaController {
    static dogrula = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.params;
        const sonuc = await DogrulamaServisi.isAkisiniDogrula(isAkisiId);

        res.json(
            YanitFormatlayici.basarili(sonuc, 'Doğrulama tamamlandı')
        );
    });

    static sonSonuc = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.params;
        const sonuc = await DogrulamaServisi.sonDogrulamaSonucu(isAkisiId);

        res.json(
            YanitFormatlayici.basarili(sonuc, 'Son doğrulama sonucu getirildi')
        );
    });

    static gecmis = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.params;
        const gecmis = await DogrulamaServisi.dogrulamaGecmisi(isAkisiId);

        res.json(
            YanitFormatlayici.basarili(gecmis, 'Doğrulama geçmişi getirildi')
        );
    });
}
