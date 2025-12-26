// Versiyon Controller

import { Request, Response } from 'express';
import { VersiyonServisi } from '../services/versionService';
import { asyncWrapper } from '../middleware/asyncWrapper';
import { YanitFormatlayici } from '../utils/responseFormatter';
import { versiyonOlusturmaSemasi } from '../validators/schemas';

export class VersiyonController {
    static olustur = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.params;
        const dogrulanmisVeri = versiyonOlusturmaSemasi.parse(req.body);

        const versiyon = await VersiyonServisi.anlıkGoruntuOlustur(
            isAkisiId,
            dogrulanmisVeri
        );

        res.status(201).json(
            YanitFormatlayici.basarili(versiyon, 'Versiyon başarıyla oluşturuldu')
        );
    });

    static listele = asyncWrapper(async (req: Request, res: Response) => {
        const { isAkisiId } = req.params;
        const versiyonlar = await VersiyonServisi.versiyonlariListele(isAkisiId);

        res.json(
            YanitFormatlayici.basarili(versiyonlar, 'Versiyonlar başarıyla getirildi')
        );
    });

    static detay = asyncWrapper(async (req: Request, res: Response) => {
        const { versiyonId } = req.params;
        const detay = await VersiyonServisi.versiyonDetay(versiyonId);

        res.json(
            YanitFormatlayici.basarili(detay, 'Versiyon detayları getirildi')
        );
    });

    static geriDon = asyncWrapper(async (req: Request, res: Response) => {
        const { versiyonId } = req.params;
        const sonuc = await VersiyonServisi.geriDon(versiyonId);

        res.json(
            YanitFormatlayici.basarili(sonuc, 'Versiyon başarıyla geri yüklendi')
        );
    });

    static fark = asyncWrapper(async (req: Request, res: Response) => {
        const { versiyon1Id, versiyon2Id } = req.query;

        const fark = await VersiyonServisi.versiyonFarki(
            versiyon1Id as string,
            versiyon2Id as string
        );

        res.json(
            YanitFormatlayici.basarili(fark, 'Versiyon farkları hesaplandı')
        );
    });
}
