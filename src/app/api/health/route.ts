import { sql } from "drizzle-orm";
import { getDb } from "@/db";

export async function GET() {
  const start = performance.now();
  try {
    await getDb().execute(sql`select 1`);
    return Response.json({
      ok: true,
      postgres: { ok: true, latencyMs: Math.round(performance.now() - start) },
    });
  } catch (error) {
    return Response.json(
      {
        ok: false,
        postgres: {
          ok: false,
          latencyMs: Math.round(performance.now() - start),
          error: error instanceof Error ? error.message : "Database error",
        },
      },
      { status: 503 },
    );
  }
}
