import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = globalThis;
const isProd = process.env.NODE_ENV === "production";

function createPool() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL belum diatur di environment variable.");
  }

  const pool = new Pool({
    connectionString,
    max: isProd ? 1 : 3,
    idleTimeoutMillis: isProd ? 10_000 : 30_000, // Dev 30s agar koneksi hangat tidak cepat ditutup
    connectionTimeoutMillis: isProd ? 10_000 : 20_000, // Dev 20s untuk toleransi handshake ke eu-west-1
    keepAlive: true,
    keepAliveInitialDelayMillis: 10_000, // Probe keepalive dikirim setelah 10s tanpa paket data
  });

  pool.on("error", (err) => {
    console.error("[pg pool error]", err.message);
  });

  return pool;
}

const pool = globalForPrisma.pgPool || createPool();

export const prisma =
  globalForPrisma.prisma || new PrismaClient({ adapter: new PrismaPg(pool) });

if (!isProd) {
  globalForPrisma.pgPool = pool;
  globalForPrisma.prisma = prisma;
}
