import express, { Application } from 'express';
import cors from 'cors';
import rotalar from './routes/index';
import { hataYoneticisi } from './middleware/errorHandler';
import { istekLogu } from './middleware/requestLogger';

const app: Application = express();

// Middleware'ler
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(istekLogu);

// Ana rotalar
app.use('/api', rotalar);

// Kök rota
app.get('/', (_req, res) => {
    res.json({
        mesaj: 'İş Akışı Otomasyonu API - Türk Üniversiteleri ve Şirketleri için',
        versiyon: '1.0.0',
        dokumantasyon: '/api/saglik',
        ozellikler: [
            '12 Doğrulama Kuralı',
            'Durum Makinesi Simülasyonu',
            'PDF/CSV/JSON/PNG Dışa Aktarım',
            'Versiyon Kontrolü ve Geri Alma',
            'Graf Algoritmaları (BFS, DFS, Döngü Tespiti)',
            'Kimlik Doğrulama (JWT)',
        ],
    });
});

// Hata yönetimi middleware'i (en sonda olmalı)
app.use(hataYoneticisi);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        basarili: false,
        mesaj: 'Endpoint bulunamadı',
        yol: req.path,
    });
});

export default app;
