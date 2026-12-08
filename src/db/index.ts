import "server-only";
import { cache } from "react";
import { drizzle } from "drizzle-orm/d1";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import * as schema from "./schema";

export const getEnv = cache(async () => (await getCloudflareContext({ async: true })).env);

export const getDb = cache(async () => drizzle((await getEnv()).DB, { schema }));

export type DB = Awaited<ReturnType<typeof getDb>>;
