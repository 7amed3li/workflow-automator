// Simülasyon Controller

import { Request, Response } from 'express';
import { SimulasyonServisi } from '../services/simulationService';
import { asyncWrapper } from '../middleware/asyncWrapper';
import { YanitFormatlayici } from '../utils/responseFormatter';
import { simulasyonCalistirmaSemasi } from '../validators/schemas';

export class SimulasyonController {
    static calistir = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.params;
        const dogrulanmisVeri = simulasyonCalistirmaSemasi.parse(req.body);

        const sonuc = await SimulasyonServisi.calistir(isAkisiId, dogrulanmisVeri);

        res.json(
            YanitFormatlayici.basarili(sonuc, 'Simülasyon tamamlandı')
        );
    });

    static saveHistory = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.params;
        const { result } = req.body;

        const saved = await SimulasyonServisi.saveHistory(isAkisiId, result);

        res.json(
            YanitFormatlayici.basarili(saved, 'Simülasyon geçmişi kaydedildi')
        );
    });

    static gecmis = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.params;
        const gecmis = await SimulasyonServisi.gecmis(isAkisiId);

        res.json(
            YanitFormatlayici.basarili(gecmis, 'Simülasyon geçmişi getirildi')
        );
    });

    static genelGecmis = asyncWrapper(async (_req: Request, res: Response) => {
        const gecmis = await SimulasyonServisi.genelGecmis();
        res.json(
            YanitFormatlayici.basarili(gecmis, 'Tüm simülasyon geçmişi getirildi')
        );
    });

    static detay = asyncWrapper(async (req: Request, res: Response) => {
        const { simulasyonId } = req.params;
        const detay = await SimulasyonServisi.detay(simulasyonId);

        res.json(
            YanitFormatlayici.basarili(detay, 'Simülasyon detayları getirildi')
        );
    });
}
