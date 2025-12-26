// İş Akışı Rotaları

import { Router } from 'express';
import { IsAkisiController } from '../controllers/workflowController';
import { opsiyonelKimlikDogrulama } from '../middleware/authGuard';

const router = Router();

// Tüm rotalar için opsiyonel kimlik doğrulama
router.use(opsiyonelKimlikDogrulama);

// İş akışı CRUD
router.post('/', IsAkisiController.olustur);
router.get('/', IsAkisiController.listele);
router.get('/:id', IsAkisiController.idIleGetir);
router.put('/:id', IsAkisiController.guncelle);
router.delete('/:id', IsAkisiController.sil);

// İstatistikler
router.get('/:id/istatistikler', IsAkisiController.istatistikler);

export default router;
