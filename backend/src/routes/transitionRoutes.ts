import { Router } from 'express';
import { GecisController } from '../controllers/transitionController';
import { opsiyonelKimlikDogrulama } from '../middleware/authGuard';

const router = Router();

router.use(opsiyonelKimlikDogrulama);

router.post('/', GecisController.olustur);
router.get('/', GecisController.listele);
router.get('/:id', GecisController.idIleGetir);
router.put('/:id', GecisController.guncelle);
router.delete('/:id', GecisController.sil);

export default router;
