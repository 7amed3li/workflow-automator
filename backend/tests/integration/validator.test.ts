import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';

describe('Validator API', () => {
    let workflowId: string;

    const userId = 'validator-user';

    beforeAll(async () => {
        // Create system user if not exists
        await prisma.kullanici.upsert({
            where: { id: userId },
            update: {},
            create: {
                id: userId,
                email: 'validator@workflow.com',
                sifre: 'hashedpassword',
                adSoyad: 'Validator Kullanıcısı',
                rol: 'admin'
            }
        });

        // Create a workflow
        const wf = await prisma.isAkisi.create({
            data: {
                ad: 'Validator Test Workflow',
                kullaniciId: userId
            }
        });
        workflowId = wf.id;

        // Add some states and transitions to make it interesting
        const startState = await prisma.durum.create({
            data: {
                ad: 'Start',
                tip: 'baslangic',
                isAkisiId: workflowId
            }
        });

        const endState = await prisma.durum.create({
            data: {
                ad: 'End',
                tip: 'bitis',
                isAkisiId: workflowId
            }
        });

        await prisma.gecis.create({
            data: {
                ad: 'Go',
                olay: 'NEXT',
                isAkisiId: workflowId,
                kaynakDurumId: startState.id,
                hedefDurumId: endState.id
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

    it('POST /api/dogrulama/:id/dogrula should validate workflow', async () => {
        const res = await request(app).post(`/api/dogrulama/${workflowId}/dogrula`);
        expect(res.status).toBe(200);
        expect(res.body.basarili).toBe(true);
        expect(res.body.veri).toHaveProperty('gecerli');
        expect(res.body.veri).toHaveProperty('hatalar');
    });

    it('GET /api/dogrulama/:id/son-sonuc should return last validation result', async () => {
        const res = await request(app).get(`/api/dogrulama/${workflowId}/son-sonuc`);
        expect(res.status).toBe(200);
        expect(res.body.basarili).toBe(true);
        expect(res.body.veri).toBeDefined();
    });

    it('GET /api/dogrulama/:id/gecmis should return validation history', async () => {
        const res = await request(app).get(`/api/dogrulama/${workflowId}/gecmis`);
        expect(res.status).toBe(200);
        expect(res.body.basarili).toBe(true);
        expect(Array.isArray(res.body.veri)).toBe(true);
        expect(res.body.veri.length).toBeGreaterThan(0);
    });
});
