import type { FastifyPluginAsync } from "fastify";
import { requireSessionUser } from "../sessionUser";

export const meRoutes: FastifyPluginAsync = async (app) => {
  app.get("/me", async (req) => {
    const user = await requireSessionUser(app.prisma, req);
    return { user };
  });
};


