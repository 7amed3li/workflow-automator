// Simülasyon Rotaları

import { Router } from 'express';
import { SimulasyonController } from '../controllers/simulatorController';

const router = Router();

router.post('/:isAkisiId/calistir', SimulasyonController.calistir);
router.post('/:isAkisiId/history', SimulasyonController.saveHistory);
router.get('/gecmis', SimulasyonController.genelGecmis);
router.get('/:isAkisiId/gecmis', SimulasyonController.gecmis);
router.get('/detay/:simulasyonId', SimulasyonController.detay);

export default router;
