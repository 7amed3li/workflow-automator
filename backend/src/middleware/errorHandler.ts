// Hata Yönetim Middleware

import { Request, Response, NextFunction } from 'express';
import { TemelHata } from '../utils/exceptions';
import { YanitFormatlayici } from '../utils/responseFormatter';
import logger from '../utils/logger';
import prisma from '../prisma/client';

export const hataYoneticisi = async (
    hata: Error | TemelHata,
    req: Request,
    res: Response,
    _next: NextFunction
) => {
    // Hata logunu kaydet
    logger.hata('İstek hatası', hata, {
        yol: req.path,
        metod: req.method,
        ip: req.ip,
    });

    // Veritabanına hata kaydı oluştur
    try {
        await prisma.hataLog.create({
            data: {
                seviye: 'HATA',
                mesaj: hata.message,
                yigin: hata.stack,
                kaynak: 'API',
                istekYolu: req.path,
                istekMetodu: req.method,
            },
        });
    } catch (dbHatasi) {
        logger.hata('Hata logu veritabanına kaydedilemedi', dbHatasi);
    }

    // Özel hata mı kontrol et
    if (hata instanceof TemelHata) {
        return res.status(hata.durum).json(
            YanitFormatlayici.hata(hata.message, hata.kod)
        );
    }

    // Prisma hataları
    if (hata.constructor.name.includes('Prisma')) {
        return res.status(400).json(
            YanitFormatlayici.hata('Veritabanı hatası', 'VERITABANI_HATASI', {
                detay: hata.message,
            })
        );
    }

    // Zod doğrulama hataları
    if (hata.constructor.name === 'ZodError') {
        return res.status(400).json(
            YanitFormatlayici.hata('Doğrulama hatası', 'DOGRULAMA_HATASI', {
                detaylar: (hata as any).errors,
            })
        );
    }

    // Genel hata
    return res.status(500).json(
        YanitFormatlayici.hata(
            process.env.NODE_ENV === 'production'
                ? 'Sunucu hatası'
                : hata.message,
            'SUNUCU_HATASI'
        )
    );
};
