import { PrismaClient } from "@prisma/client";

// Reuse one PrismaClient across hot reloads in development,
// otherwise every file change would open a new pool of connections.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// On Vercel the database integration also sets a pooled connection string (DATABASE_URL_POOLED): serverless
// functions use it so they don't run out of direct connections. Migrations keep using the direct DATABASE_URL.
function datasourceUrl() {
  const pooled = process.env.DATABASE_URL_POOLED;
  if (!pooled) return undefined;
  return pooled.includes("pgbouncer=") ? pooled : pooled + (pooled.includes("?") ? "&" : "?") + "pgbouncer=true";
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ datasourceUrl: datasourceUrl() });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
