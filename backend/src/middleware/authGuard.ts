// Kimlik Doğrulama Guard Middleware

import { Request, Response, NextFunction } from 'express';
import { JWTYardimci } from '../utils/jwt';
import { YetkisizHata } from '../utils/exceptions';

// Request interface'ini genişlet
declare global {
    namespace Express {
        interface Request {
            kullanici?: {
                kullaniciId: string;
                email: string;
                rol: string;
            };
        }
    }
}

export const kimlikDogrulamaGuard = (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    try {
        // Authorization header'ını al
        const authHeader = req.headers.authorization;
        console.log(`[AuthGuard] Request to ${req.path} - Method: ${req.method}`);
        console.log(`[AuthGuard] Authorization Header: ${authHeader ? (authHeader.substring(0, 15) + '...') : 'MISSING'}`);

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            console.error('[AuthGuard] Token missing or invalid format');
            throw new YetkisizHata('Token bulunamadı');
        }

        // Token'ı çıkar
        const token = authHeader.substring(7);

        // Token'ı doğrula
        const payload = JWTYardimci.tokenDogrula(token);

        // Kullanıcı bilgilerini request'e ekle
        req.kullanici = payload;

        next();
    } catch (hata) {
        next(hata);
    }
};

/**
 * Opsiyonel kimlik doğrulama (token varsa doğrula, yoksa devam et)
 */
export const opsiyonelKimlikDogrulama = (
    req: Request,
    _res: Response,
    next: NextFunction
) => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.substring(7);
            const payload = JWTYardimci.tokenDogrula(token);
            req.kullanici = payload;
        }

        next();
    } catch (hata) {
        // Token geçersiz olsa bile devam et
        next();
    }
};
