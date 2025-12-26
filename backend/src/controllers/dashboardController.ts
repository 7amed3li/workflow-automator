import { Request, Response } from 'express';
import { DashboardServisi } from '../services/dashboardService';
import { asyncWrapper } from '../middleware/asyncWrapper';
import { YanitFormatlayici } from '../utils/responseFormatter';

export class DashboardController {
    static getStats = asyncWrapper(async (req: Request, res: Response) => {
        // req.kullanici is populated by the authGuard
        const kullaniciId = (req as any).kullanici?.kullaniciId;

        const stats = await DashboardServisi.getStats(kullaniciId);
        res.json(YanitFormatlayici.basarili(stats, 'Dashboard istatistikleri başarıyla getirildi'));
    });
}
