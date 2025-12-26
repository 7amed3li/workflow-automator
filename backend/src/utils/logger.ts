// Logger Utility - Merkezi Loglama Sistemi

import fs from 'fs';
import path from 'path';

export enum LogSeviye {
    BILGI = 'BILGI',
    UYARI = 'UYARI',
    HATA = 'HATA',
    KRITIK = 'KRITIK',
}

class Logger {
    private logDizini: string;

    constructor() {
        this.logDizini = path.join(process.cwd(), 'logs');
        this.logDiziniOlustur();
    }

    private logDiziniOlustur(): void {
        if (!fs.existsSync(this.logDizini)) {
            fs.mkdirSync(this.logDizini, { recursive: true });
        }
    }

    private formatMesaj(seviye: LogSeviye, mesaj: string, meta?: any): string {
        const zaman = new Date().toISOString();
        const metaStr = meta ? `\n${JSON.stringify(meta, null, 2)}` : '';
        return `[${zaman}] [${seviye}] ${mesaj}${metaStr}`;
    }

    private dosyayaYaz(_seviye: LogSeviye, mesaj: string): void {
        const tarih = new Date().toISOString().split('T')[0];
        const dosyaAdi = `${tarih}.log`;
        const dosyaYolu = path.join(this.logDizini, dosyaAdi);

        fs.appendFileSync(dosyaYolu, mesaj + '\n', 'utf-8');
    }

    bilgi(mesaj: string, meta?: any): void {
        const formatliMesaj = this.formatMesaj(LogSeviye.BILGI, mesaj, meta);
        console.log(`\x1b[36m${formatliMesaj}\x1b[0m`); // Cyan
        this.dosyayaYaz(LogSeviye.BILGI, formatliMesaj);
    }

    uyari(mesaj: string, meta?: any): void {
        const formatliMesaj = this.formatMesaj(LogSeviye.UYARI, mesaj, meta);
        console.warn(`\x1b[33m${formatliMesaj}\x1b[0m`); // Yellow
        this.dosyayaYaz(LogSeviye.UYARI, formatliMesaj);
    }

    hata(mesaj: string, hata?: Error | any, meta?: any): void {
        const hataMeta = hata ? { ...meta, hata: hata.message, yigin: hata.stack } : meta;
        const formatliMesaj = this.formatMesaj(LogSeviye.HATA, mesaj, hataMeta);
        console.error(`\x1b[31m${formatliMesaj}\x1b[0m`); // Red
        this.dosyayaYaz(LogSeviye.HATA, formatliMesaj);
    }

    kritik(mesaj: string, hata?: Error | any, meta?: any): void {
        const hataMeta = hata ? { ...meta, hata: hata.message, yigin: hata.stack } : meta;
        const formatliMesaj = this.formatMesaj(LogSeviye.KRITIK, mesaj, hataMeta);
        console.error(`\x1b[41m\x1b[37m${formatliMesaj}\x1b[0m`); // Red background, white text
        this.dosyayaYaz(LogSeviye.KRITIK, formatliMesaj);
    }

    istekLog(metod: string, yol: string, durum: number, sure: number): void {
        const mesaj = `${metod} ${yol} - Durum: ${durum} - Süre: ${sure}ms`;
        this.bilgi(mesaj);
    }
}

export default new Logger();
