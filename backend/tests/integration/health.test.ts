import request from 'supertest';
import app from '../../src/app';


describe('Health Check API', () => {
    it('GET /api/saglik should return 200 OK', async () => {
        const res = await request(app).get('/api/saglik');
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('durum', 'çalışıyor');
    });
});
