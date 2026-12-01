import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/app/generated/prisma/client";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

function createClient() {
  // Pooled connection for application traffic (sslmode=require comes from the
  // Neon URL). One connection per instance by default keeps a burst of
  // functions from exhausting the Neon limit; raise PRISMA_POOL_MAX after
  // benchmarking concurrent queries, since parallel Prisma calls serialize on
  // a single connection.
  const poolMax = Number(process.env.PRISMA_POOL_MAX ?? 1);
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
    max: Number.isFinite(poolMax) && poolMax > 0 ? poolMax : 1,
  });

  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query"] : [],
  });
}

export const prisma = globalForPrisma.prisma || createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;
