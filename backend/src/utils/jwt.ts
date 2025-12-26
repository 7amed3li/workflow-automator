// JWT Yardımcı Fonksiyonlar

import jwt from 'jsonwebtoken';
import { YetkisizHata } from './exceptions';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-in-production';
const JWT_EXPIRES_IN = '7d';

export interface JWTPayload {
    kullaniciId: string;
    email: string;
    rol: string;
}

export class JWTYardimci {
    /**
     * JWT token oluştur
     */
    static tokenOlustur(payload: JWTPayload): string {
        return jwt.sign(payload, JWT_SECRET, {
            expiresIn: JWT_EXPIRES_IN,
        });
    }

    /**
     * JWT token doğrula
     */
    static tokenDogrula(token: string): JWTPayload {
        try {
            const decoded = jwt.verify(token, JWT_SECRET) as JWTPayload;
            return decoded;
        } catch (hata) {
            throw new YetkisizHata('Geçersiz veya süresi dolmuş token');
        }
    }

    /**
     * Token'dan kullanıcı ID'si çıkar
     */
    static kullaniciIdCikar(token: string): string {
        const payload = this.tokenDogrula(token);
        return payload.kullaniciId;
    }
}
