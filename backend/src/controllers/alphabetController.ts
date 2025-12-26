import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class AlphabetController {
    // Get alphabet for a workflow
    static async getAlphabet(req: Request, res: Response) {
        const { workflowId } = req.params;

        try {
            const workflow = await prisma.isAkisi.findUnique({
                where: { id: workflowId },
                select: { alfabe: true }
            });

            if (!workflow) {
                res.status(404).json({
                    basarili: false,
                    mesaj: 'İş akışı bulunamadı'
                });
                return;
            }

            res.json({
                basarili: true,
                veri: workflow.alfabe || []
            });
        } catch (error) {
            console.error('Get alphabet error:', error);
            res.status(500).json({
                basarili: false,
                mesaj: 'Alfabe getirilirken bir hata oluştu'
            });
        }
    }

    // Add symbol to alphabet
    static async addSymbol(req: Request, res: Response) {
        const { workflowId } = req.params;
        const { symbol } = req.body;

        if (!symbol || typeof symbol !== 'string' || symbol.trim() === '') {
            res.status(400).json({
                basarili: false,
                mesaj: 'Geçersiz sembol'
            });
            return;
        }

        try {
            const workflow = await prisma.isAkisi.findUnique({
                where: { id: workflowId },
                select: { alfabe: true }
            });

            if (!workflow) {
                res.status(404).json({
                    basarili: false,
                    mesaj: 'İş akışı bulunamadı'
                });
                return;
            }

            const currentAlphabet = workflow.alfabe || [];

            if (currentAlphabet.includes(symbol)) {
                res.status(400).json({
                    basarili: false,
                    mesaj: 'Sembol zaten mevcut'
                });
                return;
            }

            const updatedWorkflow = await prisma.isAkisi.update({
                where: { id: workflowId },
                data: {
                    alfabe: {
                        push: symbol
                    }
                },
                select: { alfabe: true }
            });

            res.json({
                basarili: true,
                veri: updatedWorkflow.alfabe,
                mesaj: 'Sembol başarıyla eklendi'
            });
        } catch (error) {
            console.error('Add symbol error:', error);
            res.status(500).json({
                basarili: false,
                mesaj: 'Sembol eklenirken bir hata oluştu'
            });
        }
    }

    // Delete symbol from alphabet
    static async deleteSymbol(req: Request, res: Response) {
        const { workflowId, symbol } = req.params;

        try {
            const workflow = await prisma.isAkisi.findUnique({
                where: { id: workflowId },
                select: { alfabe: true }
            });

            if (!workflow) {
                res.status(404).json({
                    basarili: false,
                    mesaj: 'İş akışı bulunamadı'
                });
                return;
            }

            const currentAlphabet = workflow.alfabe || [];
            const newAlphabet = currentAlphabet.filter((s: string) => s !== symbol);

            const updatedWorkflow = await prisma.isAkisi.update({
                where: { id: workflowId },
                data: {
                    alfabe: newAlphabet
                },
                select: { alfabe: true }
            });

            res.json({
                basarili: true,
                veri: updatedWorkflow.alfabe,
                mesaj: 'Sembol başarıyla silindi'
            });
        } catch (error) {
            console.error('Delete symbol error:', error);
            res.status(500).json({
                basarili: false,
                mesaj: 'Sembol silinirken bir hata oluştu'
            });
        }
    }
}
