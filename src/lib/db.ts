import { Pool } from "pg";

declare global {
  var __artzPgPool: Pool | undefined;
  var __artzSchemaPromise: Promise<void> | undefined;
}

function getConnectionString(): string {
  const url =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL;

  if (!url) {
    throw new Error(
      "Database connection string is not configured. Please set DATABASE_URL in your environment variables."
    );
  }

  return url;
}

function shouldUseSsl(connectionString: string): boolean | { rejectUnauthorized: boolean } {
  try {
    const parsed = new URL(connectionString);
    const sslMode = parsed.searchParams.get("sslmode");
    if (sslMode === "disable") {
      return false;
    }
    const isLocal =
      parsed.hostname === "localhost" ||
      parsed.hostname === "127.0.0.1" ||
      parsed.hostname === "::1";

    if (isLocal && sslMode !== "require" && sslMode !== "verify-full") {
      return false;
    }

    return { rejectUnauthorized: false };
  } catch {
    return process.env.NODE_ENV === "production"
      ? { rejectUnauthorized: false }
      : false;
  }
}

export function getPool(): Pool {
  if (!globalThis.__artzPgPool) {
    const connectionString = getConnectionString();
    globalThis.__artzPgPool = new Pool({
      connectionString,
      ssl: shouldUseSsl(connectionString),
      max: 10,
      idleTimeoutMillis: 30000,
    });
  }
  return globalThis.__artzPgPool;
}

export async function ensureDatabaseSchema(): Promise<void> {
  if (!globalThis.__artzSchemaPromise) {
    globalThis.__artzSchemaPromise = (async () => {
      const pool = getPool();

      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          name VARCHAR(150) NOT NULL,
          email VARCHAR(255) NOT NULL UNIQUE,
          password VARCHAR(255) NOT NULL,
          nationality VARCHAR(120) NOT NULL,
          currency_code VARCHAR(16),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await pool.query(`
        ALTER TABLE users
        ADD COLUMN IF NOT EXISTS currency_code VARCHAR(16);
      `);

      await pool.query(`
        CREATE TABLE IF NOT EXISTS orders (
          id SERIAL PRIMARY KEY,
          order_ref VARCHAR(32) NOT NULL UNIQUE,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          full_name VARCHAR(150) NOT NULL,
          email VARCHAR(255) NOT NULL,
          mobile VARCHAR(40) NOT NULL,
          address TEXT NOT NULL,
          pincode VARCHAR(20) NOT NULL,
          items JSONB NOT NULL,
          total_amount INTEGER NOT NULL,
          original_currency VARCHAR(16) NOT NULL DEFAULT 'INR',
          display_currency VARCHAR(16) NOT NULL DEFAULT 'INR',
          exchange_rate DOUBLE PRECISION NOT NULL DEFAULT 1,
          exchange_rate_date VARCHAR(32),
          converted_total_amount DOUBLE PRECISION,
          total_items_count INTEGER NOT NULL,
          payment_method VARCHAR(64) NOT NULL DEFAULT 'Cash On Delivery (COD)',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);

      await pool.query(`
        ALTER TABLE orders
        ADD COLUMN IF NOT EXISTS original_currency VARCHAR(16) NOT NULL DEFAULT 'INR',
        ADD COLUMN IF NOT EXISTS display_currency VARCHAR(16) NOT NULL DEFAULT 'INR',
        ADD COLUMN IF NOT EXISTS exchange_rate DOUBLE PRECISION NOT NULL DEFAULT 1,
        ADD COLUMN IF NOT EXISTS exchange_rate_date VARCHAR(32),
        ADD COLUMN IF NOT EXISTS converted_total_amount DOUBLE PRECISION;
      `);
    })().catch((err) => {
      // Reset cached promise so subsequent requests can retry if DB was temporarily unreachable
      globalThis.__artzSchemaPromise = undefined;
      throw err;
    });
  }

  return globalThis.__artzSchemaPromise;
}
