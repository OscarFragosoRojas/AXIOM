import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { getEnv } from "@/lib/env";
import * as schema from "./schema";

export type Database = NeonHttpDatabase<typeof schema>;

let cachedDb: Database | undefined;

/** Return a Drizzle client backed by `@neondatabase/serverless` HTTP and pooled `DATABASE_URL`. */
export function getDb(): Database {
  if (!cachedDb) {
    const { postgres } = getEnv();
    const sql = neon(postgres.databaseUrl);
    cachedDb = drizzle(sql, { schema });
  }
  return cachedDb;
}

export { schema };
