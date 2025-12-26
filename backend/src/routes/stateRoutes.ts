import { Router } from 'express';
import { DurumController } from '../controllers/stateController';
import { opsiyonelKimlikDogrulama } from '../middleware/authGuard';

const router = Router();

router.use(opsiyonelKimlikDogrulama);

router.post('/', DurumController.olustur);
router.get('/', DurumController.listele);
router.get('/:id', DurumController.idIleGetir);
router.put('/:id', DurumController.guncelle);
router.delete('/:id', DurumController.sil);

export default router;
