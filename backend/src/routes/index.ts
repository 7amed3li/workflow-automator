// Merkezi Rota Yöneticisi

import { Router } from 'express';
import isAkisiRotalari from './workflowRoutes';
import kimlikDogrulamaRotalari from './authRoutes';
import dogrulamaRotalari from './validatorRoutes';
import simulasyonRotalari from './simulatorRoutes';
import disaAktarimRotalari from './exportRoutes';
import versiyonRotalari from './versionRoutes';

import durumRotalari from './stateRoutes';
import gecisRotalari from './transitionRoutes';

import alphabetRoutes from './alphabetRoutes';
import dashboardRoutes from './dashboardRoutes';

const router = Router();

// API rotalarını bağla
router.use('/kimlik-dogrulama', kimlikDogrulamaRotalari);
router.use('/is-akislari', isAkisiRotalari);
router.use('/durumlar', durumRotalari);
router.use('/gecisler', gecisRotalari);
router.use('/dogrulama', dogrulamaRotalari);
router.use('/simulasyon', simulasyonRotalari);
router.use('/disa-aktarim', disaAktarimRotalari);
router.use('/versiyonlar', versiyonRotalari);
router.use('/alfabe', alphabetRoutes);
router.use('/dashboard', dashboardRoutes);

// Sağlık kontrolü
router.get('/saglik', (_req, res) => {
    res.json({
        durum: 'çalışıyor',
        zaman: new Date().toISOString(),
        versiyon: '1.0.0',
    });
});

export default router;
