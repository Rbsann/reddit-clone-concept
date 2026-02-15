import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.string().optional(),
  PORT: z.coerce.number().int().positive().default(3001),
  DATABASE_URL: z.string().min(1),
  COMMUNITY_SLUG: z.string().min(1).default("interesting"),
  COMMUNITY_NAME: z.string().min(1).default("Interesting"),
  CORS_ORIGIN: z.string().min(1).default("http://localhost:3000"),
});

export type Env = z.infer<typeof envSchema>;

export function getEnv(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    // eslint-disable-next-line no-console
    console.error("Invalid environment variables", parsed.error.issues);
    throw new Error("Invalid environment variables");
  }
  return parsed.data;
}


