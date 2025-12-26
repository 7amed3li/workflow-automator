// Doğrulama Rotaları

import { Router } from 'express';
import { DogrulamaController } from '../controllers/validatorController';

const router = Router();

router.post('/:isAkisiId/dogrula', DogrulamaController.dogrula);
router.get('/:isAkisiId/son-sonuc', DogrulamaController.sonSonuc);
router.get('/:isAkisiId/gecmis', DogrulamaController.gecmis);

export default router;
