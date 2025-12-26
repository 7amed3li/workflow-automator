// Dışa Aktarım Rotaları

import { Router } from 'express';
import { DisaAktarimController } from '../controllers/exportController';

const router = Router();

router.get('/:isAkisiId/json', DisaAktarimController.jsonaAktar);
router.get('/:isAkisiId/csv', DisaAktarimController.csvaAktar);
router.post('/graf-yukle', DisaAktarimController.grafYukle);
router.post('/:isAkisiId/pdf', DisaAktarimController.pdfOlustur);
router.get('/:isAkisiId/pdf-indir', DisaAktarimController.pdfIndir);
router.get('/:isAkisiId/gecmis', DisaAktarimController.gecmis);

export default router;
