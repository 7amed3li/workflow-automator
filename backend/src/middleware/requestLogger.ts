// İstek Loglama Middleware

import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

export const istekLogu = (req: Request, res: Response, next: NextFunction) => {
    const baslamaZamani = Date.now();

    // Response bittiğinde log
    res.on('finish', () => {
        const sure = Date.now() - baslamaZamani;
        logger.istekLog(req.method, req.path, res.statusCode, sure);
    });

    next();
};
