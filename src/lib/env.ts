import { parseEnv } from "@neon/env";
import neonConfig from "../../neon";

function createRuntimeEnv() {
  return parseEnv(neonConfig, ["DATABASE_URL"]);
}

type RuntimeEnv = ReturnType<typeof createRuntimeEnv>;

let cachedEnv: RuntimeEnv | undefined;

/** Validate and return Neon runtime database env vars defined in `neon.ts`. */
export function getEnv(): RuntimeEnv {
  if (!cachedEnv) {
    cachedEnv = createRuntimeEnv();
  }
  return cachedEnv;
}
