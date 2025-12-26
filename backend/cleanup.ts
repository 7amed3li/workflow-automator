import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('Cleaning up broken workflows...');

    // Soft delete workflows with empty name or null description
    // Note: 'ad' corresponds to 'isim' in user request
    const result = await prisma.isAkisi.updateMany({
        where: {
            OR: [
                { ad: { equals: '' } },
                { aciklama: null }
            ],
            silinmeTarihi: null
        },
        data: {
            silinmeTarihi: new Date()
        }
    });

    console.log(`Soft deleted ${result.count} broken workflows.`);
}

main()
    .catch(e => console.error(e))
    .finally(async () => {
        await prisma.$disconnect();
    });
