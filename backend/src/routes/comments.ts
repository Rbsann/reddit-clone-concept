import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { requireSessionUser } from "../sessionUser";
import { httpError } from "../utils/httpError";

const commentIdParamsSchema = z.object({
  commentId: z.uuid(),
});

const updateCommentBodySchema = z.object({
  body: z.string().trim().min(1).max(20_000),
});

const voteBodySchema = z.object({
  value: z.union([z.literal(1), z.literal(-1)]),
});

export const commentRoutes: FastifyPluginAsync = async (app) => {
  app.patch("/comments/:commentId", async (req) => {
    const user = await requireSessionUser(app.prisma, req);
    const { commentId } = commentIdParamsSchema.parse(req.params);
    const body = updateCommentBodySchema.parse(req.body);

    const comment = await app.prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) throw httpError(404, "Comment not found");
    if (comment.authorId !== user.id) throw httpError(403, "Not allowed");
    if (comment.deletedAt) throw httpError(409, "Comment is deleted");

    const updated = await app.prisma.comment.update({
      where: { id: commentId },
      data: { body: body.body },
      include: { author: { select: { username: true } } },
    });

    return { comment: updated };
  });

  app.delete("/comments/:commentId", async (req, reply) => {
    const user = await requireSessionUser(app.prisma, req);
    const { commentId } = commentIdParamsSchema.parse(req.params);

    const comment = await app.prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) throw httpError(404, "Comment not found");
    if (comment.authorId !== user.id) throw httpError(403, "Not allowed");

    if (!comment.deletedAt) {
      await app.prisma.comment.update({
        where: { id: commentId },
        data: { deletedAt: new Date(), body: null },
      });
    }

    reply.code(204);
    return;
  });

  // Votes (no ownership; session identity only)
  app.put("/comments/:commentId/vote", async (req) => {
    const user = await requireSessionUser(app.prisma, req);
    const { commentId } = commentIdParamsSchema.parse(req.params);
    const body = voteBodySchema.parse(req.body);

    const comment = await app.prisma.comment.findUnique({
      where: { id: commentId },
      select: { id: true },
    });
    if (!comment) throw httpError(404, "Comment not found");

    const vote = await app.prisma.vote.upsert({
      where: {
        userId_commentId: { userId: user.id, commentId },
      },
      update: { value: body.value },
      create: { userId: user.id, commentId, value: body.value },
    });

    return { vote };
  });

  app.delete("/comments/:commentId/vote", async (req, reply) => {
    const user = await requireSessionUser(app.prisma, req);
    const { commentId } = commentIdParamsSchema.parse(req.params);

    await app.prisma.vote.deleteMany({
      where: { userId: user.id, commentId },
    });

    reply.code(204);
    return;
  });
};


