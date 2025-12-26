// Kimlik Doğrulama Rotaları

import { Router } from 'express';
import { KimlikDogrulamaController } from '../controllers/authController';
import { kimlikDogrulamaGuard } from '../middleware/authGuard';

const router = Router();

// Açık rotalar (kimlik doğrulama gerektirmez)
router.post('/kayit', KimlikDogrulamaController.kayitOl);
router.post('/giris', KimlikDogrulamaController.girisYap);

// Korumalı rotalar
router.get('/profil', kimlikDogrulamaGuard, KimlikDogrulamaController.profil);
router.put('/profil', kimlikDogrulamaGuard, KimlikDogrulamaController.profilGuncelle);

export default router;
