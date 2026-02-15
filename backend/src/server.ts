import Fastify from "fastify";
import cors from "@fastify/cors";
import { ZodError } from "zod";
import type { FastifyInstance } from "fastify";

import { getEnv, type Env } from "./env";
import { prismaPlugin } from "./plugins/prisma";
import { communityRoutes } from "./routes/community";
import { meRoutes } from "./routes/me";
import { postRoutes } from "./routes/posts";
import { commentRoutes } from "./routes/comments";

declare module "fastify" {
  interface FastifyInstance {
    config: Env;
  }
}

async function ensureDefaultCommunity(app: FastifyInstance) {
  await app.prisma.community.upsert({
    where: { slug: app.config.COMMUNITY_SLUG },
    update: { name: app.config.COMMUNITY_NAME },
    create: { slug: app.config.COMMUNITY_SLUG, name: app.config.COMMUNITY_NAME },
  });
}

export async function buildApp() {
  const config = getEnv();

  const app = Fastify({ logger: true });
  app.decorate("config", config);

  await app.register(cors, {
    origin: config.CORS_ORIGIN,
  });

  await app.register(prismaPlugin);

  app.setErrorHandler(async (err, _req, reply) => {
    if (err instanceof ZodError) {
      return reply.code(400).send({ error: "Validation error", issues: err.issues });
    }

    const statusCode =
      typeof (err as any)?.statusCode === "number" ? (err as any).statusCode : 500;

    if (statusCode >= 500) app.log.error(err);

    const message = err instanceof Error ? err.message : "Unexpected error";
    return reply.code(statusCode).send({ error: message });
  });

  app.get("/health", async () => ({ ok: true }));

  await app.register(communityRoutes);
  await app.register(meRoutes);
  await app.register(postRoutes);
  await app.register(commentRoutes);

  await ensureDefaultCommunity(app);
  return app;
}

async function main() {
  const app = await buildApp();
  await app.listen({ port: app.config.PORT, host: "0.0.0.0" });
}

// eslint-disable-next-line no-console
main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});


