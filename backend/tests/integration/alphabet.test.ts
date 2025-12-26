
import request from 'supertest';
import app from '../../src/app'; // Adjust path if necessary, checks src/app.ts
import prisma from '../../src/prisma/client';

describe('Alphabet API', () => {
    let workflowId: string;
    let userId: string;

    beforeAll(async () => {
        // Create user
        const user = await prisma.kullanici.create({
            data: {
                email: `alphabet-test-${Date.now()}@test.com`,
                sifre: 'password',
                adSoyad: 'Alphabet Tester',
                rol: 'yonetici'
            }
        });
        userId = user.id;

        // Create workflow
        const workflow = await prisma.isAkisi.create({
            data: {
                ad: 'Alphabet Test Workflow',
                kullaniciId: userId,
                alfabe: ['a', 'b', 'c']
            }
        });
        workflowId = workflow.id;
    });

    afterAll(async () => {
        await prisma.isAkisi.deleteMany({ where: { id: workflowId } });
        await prisma.kullanici.deleteMany({ where: { id: userId } });
    });

    it('should delete a symbol from the alphabet', async () => {
        const res = await request(app)
            .delete(`/api/alfabe/${workflowId}/delete/b`);

        expect(res.status).toBe(200);
        expect(res.body.basarili).toBe(true);
        expect(res.body.veri).not.toContain('b');
        expect(res.body.veri).toContain('a');
        expect(res.body.veri).toContain('c');
    });

    it('should handle deleting non-existent symbol', async () => {
        const res = await request(app)
            .delete(`/api/alfabe/${workflowId}/delete/z`);

        expect(res.status).toBe(200);
        expect(res.body.basarili).toBe(true);
        // Should remain unchanged
        expect(res.body.veri).toHaveLength(2); // 'a' and 'c'
    });
});
