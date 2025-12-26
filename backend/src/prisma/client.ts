import { PrismaClient } from "@prisma/client";

// PrismaClient – Singleton Instance (Prisma v5)
const prisma = new PrismaClient({
    log: ["query", "info", "warn", "error"],
});

// PostgreSQL bağlantısını test et
// PostgreSQL bağlantısını test et - Sadece test ortamında değilken otomatik bağlan
if (process.env.NODE_ENV !== 'test') {
    prisma.$connect()
        .then(() => {
            console.log("✅ PostgreSQL veritabanına başarıyla bağlanıldı");
        })
        .catch((hata: unknown) => {
            console.error("❌ Veritabanı bağlantı hatası:", hata);
            process.exit(1);
        });
}

// Uygulama kapanırken bağlantıyı kapat
process.on("beforeExit", async () => {
    await prisma.$disconnect();
    console.log("🔌 Veritabanı bağlantısı kapatıldı");
});

export default prisma;
