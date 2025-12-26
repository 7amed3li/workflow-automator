import { Router } from 'express';
import { DashboardController } from '../controllers/dashboardController';
import { opsiyonelKimlikDogrulama } from '../middleware/authGuard';

const router = Router();

router.use(opsiyonelKimlikDogrulama);

router.get('/stats', DashboardController.getStats);

export default router;
