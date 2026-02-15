import type { FastifyPluginAsync } from "fastify";

export const communityRoutes: FastifyPluginAsync = async (app) => {
  app.get("/community", async () => {
    const slug = app.config.COMMUNITY_SLUG;
    const community = await app.prisma.community.findUnique({ where: { slug } });
    return { community };
  });
};


