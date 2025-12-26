import dotenv from 'dotenv';
import app from './src/app';
import logger from './src/utils/logger';

// Ortam değişkenlerini yükle
dotenv.config();

const PORT = process.env.PORT || 5000;

// Sunucuyu başlat
const server = app.listen(PORT, () => {
    logger.bilgi(`🚀 Sunucu çalışıyor`, {
        port: PORT,
        ortam: process.env.NODE_ENV || 'development',
        url: `http://localhost:${PORT}`,
    });

    console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🎯 İŞ AKIŞI OTOMASYONU SİSTEMİ                          ║
║                                                            ║
║   📍 Port: ${PORT}                                        ║
║   🌍 URL: http://localhost:${PORT}                        ║
║   📚 API: http://localhost:${PORT}/api                    ║
║   ❤️  Sağlık: http://localhost:${PORT}/api/saglik         ║
║                                                           ║
║   ✨ Özellikler:                                         ║
║   • 12 Doğrulama Kuralı                                   ║
║   • Durum Makinesi Simülasyonu                            ║
║   • PDF/CSV/JSON/PNG Dışa Aktarım                         ║
║   • Versiyon Kontrolü                                     ║
║   • Graf Algoritmaları                                    ║
║   • JWT Kimlik Doğrulama                                  ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    logger.bilgi('SIGTERM sinyali alındı, sunucu kapatılıyor...');
    server.close(() => {
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    logger.bilgi('SIGINT sinyali alındı, sunucu kapatılıyor...');
    server.close(() => {
        process.exit(0);
    });
});
