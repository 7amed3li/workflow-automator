import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';

describe('Stress and Error Tests', () => {
    let workflowId: string;

    const userId = 'stress-user';

    beforeAll(async () => {
        // Create stress user
        await prisma.kullanici.upsert({
            where: { id: userId },
            update: {},
            create: {
                id: userId,
                email: 'stress@workflow.com',
                sifre: 'hashedpassword',
                adSoyad: 'Sistem Kullanıcısı',
                rol: 'admin'
            }
        });

        // Create a workflow for testing
        const wf = await prisma.isAkisi.create({
            data: {
                ad: 'Stress Test Workflow',
                kullaniciId: userId
            }
        });
        workflowId = wf.id;
    });

    afterAll(async () => {
        await prisma.isAkisi.deleteMany({ where: { id: workflowId } });
        // Clean up user
        try {
            await prisma.kullanici.delete({ where: { id: userId } });
        } catch (e) { }
        await prisma.$disconnect();
    });

    describe('Error Handling', () => {
        it('should handle 404 for non-existent routes', async () => {
            const res = await request(app).get('/api/non-existent-route');
            expect(res.status).toBe(404);
        });

        it('should handle 404 for non-existent resources', async () => {
            const res = await request(app).get('/api/is-akislari/non-existent-id');
            expect(res.status).toBe(404);
            expect(res.body.basarili).toBe(false);
        });

        it('should handle validation errors', async () => {
            const res = await request(app)
                .post('/api/is-akislari')
                .send({
                    // Missing required 'ad' field
                    aciklama: 'Invalid workflow'
                });

            expect(res.status).toBe(400);
            expect(res.body.basarili).toBe(false);
        });
    });

    describe('Stress/Load Tests', () => {
        it('should handle multiple concurrent requests', async () => {
            const requests = Array(20).fill(null).map(() =>
                request(app).get(`/api/is-akislari/${workflowId}`)
            );

            const responses = await Promise.all(requests);

            responses.forEach(res => {
                expect(res.status).toBe(200);
                expect(res.body.basarili).toBe(true);
            });
        });

        it('should handle large payload if applicable', async () => {
            // Create a large number of states
            const states = Array(50).fill(null).map((_, i) => ({
                ad: `State ${i}`,
                tip: 'ara',
                isAkisiId: workflowId
            }));

            // We'll just test creating one by one in parallel to simulate load
            // or create a large batch if the API supported it (it doesn't seem to support batch create directly in controller)
            // So we will just fire multiple create requests

            const createPromises = states.slice(0, 10).map(state =>
                request(app)
                    .post('/api/durumlar')
                    .send(state)
            );

            const responses = await Promise.all(createPromises);
            responses.forEach(res => {
                expect(res.status).toBe(201);
            });
        });
    });
});
