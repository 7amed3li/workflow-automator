// Versiyon Rotaları

import { Router } from 'express';
import { VersiyonController } from '../controllers/versionController';

const router = Router();

router.post('/:isAkisiId', VersiyonController.olustur);
router.get('/:isAkisiId', VersiyonController.listele);
router.get('/detay/:versiyonId', VersiyonController.detay);
router.post('/geri-don/:versiyonId', VersiyonController.geriDon);
router.get('/fark', VersiyonController.fark);

export default router;
