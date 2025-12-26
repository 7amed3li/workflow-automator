import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';

describe('Export API', () => {
    let workflowId: string;

    const userId = 'export-test-user';

    beforeAll(async () => {
        // Create system user if not exists
        await prisma.kullanici.upsert({
            where: { id: userId },
            update: {},
            create: {
                id: userId,
                email: 'export@workflow.com',
                sifre: 'hashedpassword',
                adSoyad: 'Export Kullanıcısı',
                rol: 'admin'
            }
        });

        // Create a workflow
        const wf = await prisma.isAkisi.create({
            data: {
                ad: 'Export Test Workflow',
                kullaniciId: userId
            }
        });
        workflowId = wf.id;

        // Add some data
        await prisma.durum.create({
            data: {
                ad: 'State 1',
                tip: 'baslangic',
                isAkisiId: workflowId
            }
        });
    });

    afterAll(async () => {
        await prisma.isAkisi.deleteMany({ where: { id: workflowId } });
        // Clean up user
        try {
            await prisma.kullanici.delete({ where: { id: userId } });
        } catch (e) { }
        await prisma.$disconnect();
    });

    it('GET /api/disa-aktarim/:id/json should export to JSON', async () => {
        const res = await request(app).get(`/api/disa-aktarim/${workflowId}/json`);
        expect(res.status).toBe(200);
        expect(res.body.basarili).toBe(true);
        expect(res.body.veri).toHaveProperty('dosyaAdi');
        expect(res.body.veri).toHaveProperty('veri');
    });

    it('GET /api/disa-aktarim/:id/csv should export to CSV', async () => {
        const res = await request(app).get(`/api/disa-aktarim/${workflowId}/csv`);
        expect(res.status).toBe(200);
        expect(res.body.basarili).toBe(true);
        expect(res.body.veri).toHaveProperty('durumlarDosyasi');
        expect(res.body.veri).toHaveProperty('gecislerDosyasi');
    });

    it('GET /api/disa-aktarim/:id/gecmis should return export history', async () => {
        const res = await request(app).get(`/api/disa-aktarim/${workflowId}/gecmis`);
        expect(res.status).toBe(200);
        expect(res.body.basarili).toBe(true);
        expect(Array.isArray(res.body.veri)).toBe(true);
    });
});
