// Dışa Aktarım Controller

import { Request, Response } from 'express';
import { DisaAktarimServisi } from '../services/exportService';
import { PDFServisi } from '../services/pdfService';
import { asyncWrapper } from '../middleware/asyncWrapper';
import { YanitFormatlayici } from '../utils/responseFormatter';
import { grafYuklemeSemasi } from '../validators/schemas';


export class DisaAktarimController {
    static jsonaAktar = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.params;
        const sonuc = await DisaAktarimServisi.jsonaAktar(isAkisiId);

        res.json(
            YanitFormatlayici.basarili(sonuc, 'JSON dışa aktarımı tamamlandı')
        );
    });

    static csvaAktar = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.params;
        const sonuc = await DisaAktarimServisi.csvaAktar(isAkisiId);

        res.json(
            YanitFormatlayici.basarili(sonuc, 'CSV dışa aktarımı tamamlandı')
        );
    });

    static grafYukle = asyncWrapper(async (req: Request, res: Response) => {
        const dogrulanmisVeri = grafYuklemeSemasi.parse(req.body);
        const sonuc = await DisaAktarimServisi.grafResmiKaydet(
            dogrulanmisVeri.isAkisiId,
            dogrulanmisVeri.grafResmi
        );

        res.json(
            YanitFormatlayici.basarili(sonuc, 'Graf resmi başarıyla yüklendi')
        );
    });

    static pdfOlustur = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.params;
        const { grafResmiYolu } = req.body;

        const sonuc = await PDFServisi.raporOlustur(isAkisiId, grafResmiYolu);

        res.json(
            YanitFormatlayici.basarili(sonuc, 'PDF raporu oluşturuldu')
        );
    });

    static pdfIndir = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.params;
        const { grafResmiYolu } = req.query;

        const sonuc = await PDFServisi.raporOlustur(
            isAkisiId,
            grafResmiYolu as string
        );

        res.download(sonuc.dosyaYolu, sonuc.dosyaAdi);
    });

    static gecmis = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.params;
        const gecmis = await DisaAktarimServisi.gecmis(isAkisiId);

        res.json(
            YanitFormatlayici.basarili(gecmis, 'Dışa aktarım geçmişi getirildi')
        );
    });
}
