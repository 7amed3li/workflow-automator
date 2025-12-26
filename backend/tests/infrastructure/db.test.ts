import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('Infrastructure Tests', () => {
  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should connect to the database', async () => {
    // Simple query to verify connection
    const result = await prisma.$queryRaw`SELECT 1`;
    expect(result).toBeTruthy();
  });
});
