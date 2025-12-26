import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';

describe('States and Transitions API', () => {
    let workflowId: string;
    let startStateId: string;
    let endStateId: string;

    const userId = 'states-test-user';

    beforeAll(async () => {
        // Create system user
        await prisma.kullanici.upsert({
            where: { id: userId },
            update: {},
            create: {
                id: userId,
                email: 'states@workflow.com',
                sifre: 'hashedpassword',
                adSoyad: 'States Test Kullanıcısı',
                rol: 'admin'
            }
        });

        // Create a workflow to hold states
        const wf = await prisma.isAkisi.create({
            data: {
                ad: 'State Test Workflow',
                kullaniciId: userId
            }
        });
        workflowId = wf.id;
    });

    afterAll(async () => {
        // Clean workflow
        await prisma.isAkisi.deleteMany({ where: { id: workflowId } });

        // Clean user
        try {
            await prisma.kullanici.delete({ where: { id: userId } });
        } catch (e) { }

        // 🔥 أهم إضافة — إغلاق Prisma client بشكل نظيف
        await prisma.$disconnect();
    });

    describe('States API', () => {
        it('POST /api/durumlar should create a start state', async () => {
            const res = await request(app)
                .post('/api/durumlar')
                .send({
                    ad: 'Start State',
                    tip: 'baslangic',
                    isAkisiId: workflowId,
                    pozisyonX: 100,
                    pozisyonY: 100
                });

            expect(res.status).toBe(201);
            expect(res.body.basarili).toBe(true);
            startStateId = res.body.veri.id;
        });

        it('POST /api/durumlar should create an end state', async () => {
            const res = await request(app)
                .post('/api/durumlar')
                .send({
                    ad: 'End State',
                    tip: 'bitis',
                    isAkisiId: workflowId,
                    pozisyonX: 500,
                    pozisyonY: 100
                });

            expect(res.status).toBe(201);
            endStateId = res.body.veri.id;
        });

        it('GET /api/durumlar should list states for workflow', async () => {
            const res = await request(app).get(`/api/durumlar?isAkisiId=${workflowId}`);
            expect(res.status).toBe(200);
            expect(res.body.veri.length).toBeGreaterThanOrEqual(2);
        });
    });

    describe('Transitions API', () => {
        it('POST /api/gecisler should create a transition', async () => {
            const res = await request(app)
                .post('/api/gecisler')
                .send({
                    ad: 'Go to End',
                    olay: 'COMPLETE',
                    isAkisiId: workflowId,
                    kaynakDurumId: startStateId,
                    hedefDurumId: endStateId
                });

            console.log('Debug - WorkflowID:', workflowId);
            console.log('Debug - StartStateID:', startStateId);
            console.log('Debug - EndStateID:', endStateId);
            console.log('Debug - Request Body:', {
                ad: 'Go to End',
                olay: 'COMPLETE',
                isAkisiId: workflowId,
                kaynakDurumId: startStateId,
                hedefDurumId: endStateId
            });

            expect(res.status).toBe(201);
            expect(res.body.basarili).toBe(true);
        });

        it('GET /api/gecisler should list transitions', async () => {
            const res = await request(app).get(`/api/gecisler?isAkisiId=${workflowId}`);
            expect(res.status).toBe(200);
            expect(res.body.veri.length).toBeGreaterThanOrEqual(1);
        });
    });
});
