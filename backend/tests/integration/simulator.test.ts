import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';

describe('Simulator API', () => {
    let workflowId: string;
    let simulationId: string;

    const userId = 'simulator-user';

    beforeAll(async () => {
        // Create system user if not exists
        await prisma.kullanici.upsert({
            where: { id: userId },
            update: {},
            create: {
                id: userId,
                email: 'simulator@workflow.com',
                sifre: 'hashedpassword',
                adSoyad: 'Sistem Kullanıcısı',
                rol: 'admin'
            }
        });

        // Create a workflow
        const wf = await prisma.isAkisi.create({
            data: {
                ad: 'Simulator Test Workflow',
                kullaniciId: userId,
                alfabe: ['NEXT', 'FINISH']
            }
        });
        workflowId = wf.id;

        // Add states
        const startState = await prisma.durum.create({
            data: {
                ad: 'Start',
                tip: 'baslangic',
                isAkisiId: workflowId
            }
        });

        const midState = await prisma.durum.create({
            data: {
                ad: 'Middle',
                tip: 'ara',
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

        // Add transitions
        await prisma.gecis.create({
            data: {
                ad: 'Start to Mid',
                olay: 'NEXT',
                isAkisiId: workflowId,
                kaynakDurumId: startState.id,
                hedefDurumId: midState.id
            }
        });

        await prisma.gecis.create({
            data: {
                ad: 'Mid to End',
                olay: 'FINISH',
                isAkisiId: workflowId,
                kaynakDurumId: midState.id,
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

    it('POST /api/simulasyon/:id/calistir should run simulation', async () => {
        const res = await request(app)
            .post(`/api/simulasyon/${workflowId}/calistir`)
            .send({
                olaylar: ['NEXT', 'FINISH'],
                baglam: { test: true }
            });

        expect(res.status).toBe(200);
        expect(res.body.basarili).toBe(true);
        expect(res.body.veri).toHaveProperty('basarili');
        expect(res.body.veri).toHaveProperty('izlenenYol');

        // Save simulation ID for next tests
        // Assuming the response structure contains the ID of the log or we can fetch it
        // If the response doesn't return the ID directly, we might need to fetch history to get it.
        // Let's check history in the next test.
    });

    it('GET /api/simulasyon/:id/gecmis should return simulation history', async () => {
        const res = await request(app).get(`/api/simulasyon/${workflowId}/gecmis`);
        expect(res.status).toBe(200);
        expect(res.body.basarili).toBe(true);
        expect(Array.isArray(res.body.veri)).toBe(true);
        expect(res.body.veri.length).toBeGreaterThan(0);

        simulationId = res.body.veri[0].id;
    });

    it('GET /api/simulasyon/detay/:id should return simulation details', async () => {
        if (!simulationId) {
            // Skip if no simulation ID (should not happen if previous test passes)
            return;
        }
        const res = await request(app).get(`/api/simulasyon/detay/${simulationId}`);
        expect(res.status).toBe(200);
        expect(res.body.basarili).toBe(true);
        expect(res.body.veri.id).toBe(simulationId);
    });
});
