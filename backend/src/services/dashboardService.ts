import prisma from '../prisma/client';

export class DashboardServisi {
    static async getStats(kullaniciId?: string) {
        const whereClause: any = { silinmeTarihi: null };

        if (kullaniciId) {
            whereClause.kullaniciId = kullaniciId;
        }

        const [totalWorkflows, totalStates, sharedWorkflows] = await Promise.all([
            prisma.isAkisi.count({
                where: whereClause
            }),
            prisma.durum.count({
                where: {
                    silinmeTarihi: null,
                    isAkisi: {
                        ...whereClause
                    }
                }
            }),
            prisma.isAkisi.count({
                where: {
                    ...whereClause,
                    durum: 'aktif' // Assuming 'aktif' means shared/published for now, or we can just return 0 if not used
                }
            })
        ]);

        return {
            totalWorkflows,
            totalStates,
            sharedWorkflows
        };
    }
}
