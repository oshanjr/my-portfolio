import { Pool } from "pg";

const globalForPg = globalThis as unknown as {
  pgPool?: Pool;
  schemaPromise?: Promise<void>;
};

function getConnectionString(): string {
  const url = process.env.DATABASE_URL || process.env.DIRECT_URL;
  if (!url) {
    throw new Error("Missing DATABASE_URL or DIRECT_URL in environment variables.");
  }
  return url;
}

export function getPool(): Pool {
  if (!globalForPg.pgPool) {
    globalForPg.pgPool = new Pool({
      connectionString: getConnectionString(),
      ssl: { rejectUnauthorized: false },
      max: 5,
    });
  }
  return globalForPg.pgPool;
}

export async function ensureSchema(): Promise<void> {
  if (!globalForPg.schemaPromise) {
    globalForPg.schemaPromise = (async () => {
      const pool = getPool();
      await pool.query(`
        create table if not exists public.projects (
          id uuid primary key default gen_random_uuid(),
          title text not null,
          description text not null,
          icon text not null default 'Terminal',
          tags text[] not null default '{}',
          class_name text not null default 'md:col-span-1 md:row-span-1 bg-surface border-border hover:border-accent/50',
          "order" integer not null default 0,
          image_url text,
          screenshots text[] not null default '{}',
          live_url text,
          created_at timestamptz not null default now()
        );

        create table if not exists public.releases (
          id uuid primary key default gen_random_uuid(),
          title text not null,
          type text not null,
          genre text not null,
          date text not null,
          duration text not null,
          cover text not null,
          "order" integer not null default 0,
          soundcloud_url text,
          created_at timestamptz not null default now()
        );

        create table if not exists public.blogs (
          id uuid primary key default gen_random_uuid(),
          title text not null,
          summary text not null,
          content text not null,
          date timestamptz not null default now(),
          published boolean not null default false,
          created_at timestamptz not null default now()
        );
      `);
    })();
  }
  return globalForPg.schemaPromise;
}
