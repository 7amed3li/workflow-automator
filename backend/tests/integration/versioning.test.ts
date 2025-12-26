import request from 'supertest';
import app from '../../src/app';
import prisma from '../../src/prisma/client';

describe('Versioning API', () => {
    let workflowId: string;
    let versionId: string;

    const userId = 'versioning-test-user';

    beforeAll(async () => {
        // Create system user if not exists
        await prisma.kullanici.upsert({
            where: { id: userId },
            update: {},
            create: {
                id: userId,
                email: 'versioning@workflow.com',
                sifre: 'hashedpassword',
                adSoyad: 'Versioning Kullanıcısı',
                rol: 'admin'
            }
        });

        // Create a workflow
        const wf = await prisma.isAkisi.create({
            data: {
                ad: 'Versioning Test Workflow',
                kullaniciId: userId
            }
        });
        workflowId = wf.id;

        // Add some data
        await prisma.durum.create({
            data: {
                ad: 'Initial State',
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

    it('POST /api/versiyonlar/:id should create a new version', async () => {
        const res = await request(app)
            .post(`/api/versiyonlar/${workflowId}`)
            .send({
                aciklama: 'Initial Version',
                etiket: 'v1.0'
            });

        expect(res.status).toBe(201);
        expect(res.body.basarili).toBe(true);
        expect(res.body.veri).toHaveProperty('id');
        versionId = res.body.veri.id;
    });

    it('GET /api/versiyonlar/:id should list versions', async () => {
        const res = await request(app).get(`/api/versiyonlar/${workflowId}`);
        expect(res.status).toBe(200);
        expect(res.body.basarili).toBe(true);
        expect(Array.isArray(res.body.veri)).toBe(true);
        expect(res.body.veri.length).toBeGreaterThan(0);
    });

    it('GET /api/versiyonlar/detay/:id should return version details', async () => {
        if (!versionId) return;
        const res = await request(app).get(`/api/versiyonlar/detay/${versionId}`);
        expect(res.status).toBe(200);
        expect(res.body.basarili).toBe(true);
        expect(res.body.veri.id).toBe(versionId);
    });

    it('POST /api/versiyonlar/geri-don/:id should revert to version', async () => {
        if (!versionId) return;

        // Change workflow state first to verify revert
        await prisma.isAkisi.update({
            where: { id: workflowId },
            data: { ad: 'Changed Name' }
        });

        const res = await request(app).post(`/api/versiyonlar/geri-don/${versionId}`);
        expect(res.status).toBe(200);
        expect(res.body.basarili).toBe(true);

        // Verify revert
        const wf = await prisma.isAkisi.findUnique({ where: { id: workflowId } });
        expect(wf?.ad).toBe('Versioning Test Workflow');
    });
});
