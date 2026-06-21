import { PrismaClient } from '@prisma/client';
// `PrismaPg` is exported as a class but its instance type
// (SqlMigrationAwareDriverAdapterFactory) is a structural subtype of the
// `adapter` option PrismaClient expects (SqlDriverAdapterFactory). We cast
// through `unknown` to bridge the two related-but-not-identical types.
// The runtime contract is satisfied — pg-connection-string → pg.Pool → adapter.
import { PrismaPg } from '@prisma/adapter-pg';

// Prisma client singleton.
//
// Prisma 7's default engine type ("client") requires a driver adapter or
// accelerateUrl to be supplied at construction time. We use PrismaPg which
// accepts a connection string directly.

const connectionString = process.env.DATABASE_URL;

function buildClient(): PrismaClient {
  if (!connectionString) {
    // Fail loudly — every consumer of `prisma` assumes a database is reachable.
    throw new Error(
      'DATABASE_URL is not set; Prisma cannot construct a client without a connection target.',
    );
  }
  // The PrismaPg constructor accepts a connection string, Pool, or PoolConfig.
  const adapter = new PrismaPg(connectionString);
  return new PrismaClient({
    adapter: adapter as unknown as ConstructorParameters<typeof PrismaClient>[0] extends infer O
      ? O extends { adapter?: infer A }
        ? A
        : never
      : never,
    log:
      process.env.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? buildClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
