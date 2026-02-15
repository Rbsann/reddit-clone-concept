import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { getOptionalSessionUser, requireSessionUser } from "../sessionUser";
import { httpError } from "../utils/httpError";
import { buildTree } from "../utils/commentTree";

type PostListRow = {
  id: string;
  title: string;
  body: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  author: { username: string };
  _count: { comments: number };
};

type CommentRow = {
  id: string;
  postId: string;
  authorId: string;
  parentId: string | null;
  body: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
  author: { username: string };
};

const listPostsQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(50).default(20),
  cursor: z.string().min(1).optional(),
});

const postIdParamsSchema = z.object({
  postId: z.uuid(),
});

const createPostBodySchema = z.object({
  title: z.string().trim().min(1).max(300),
  body: z.string().trim().max(20_000).optional(),
});

const updatePostBodySchema = z.object({
  title: z.string().trim().min(1).max(300).optional(),
  body: z.string().trim().max(20_000).nullable().optional(),
});

const createCommentBodySchema = z.object({
  body: z.string().trim().min(1).max(20_000),
  parentId: z.uuid().optional(),
});

const voteBodySchema = z.object({
  value: z.union([z.literal(1), z.literal(-1)]),
});

const postsCursorSchema = z.object({
  id: z.uuid(),
  createdAt: z.string().datetime(),
});

function decodePostsCursor(cursor: string) {
  try {
    const raw = Buffer.from(cursor, "base64").toString("utf8");
    const json = JSON.parse(raw);
    const parsed = postsCursorSchema.safeParse(json);
    if (!parsed.success) return null;
    const createdAt = new Date(parsed.data.createdAt);
    if (Number.isNaN(createdAt.getTime())) return null;
    return { id: parsed.data.id, createdAt };
  } catch {
    return null;
  }
}

function encodePostsCursor(input: { id: string; createdAt: Date }) {
  return Buffer.from(
    JSON.stringify({ id: input.id, createdAt: input.createdAt.toISOString() }),
    "utf8",
  ).toString("base64");
}

export const postRoutes: FastifyPluginAsync = async (app) => {
  app.get("/posts", async (req) => {
    const query = listPostsQuerySchema.parse(req.query);
    const slug = app.config.COMMUNITY_SLUG;

    const community = await app.prisma.community.findUnique({ where: { slug } });
    if (!community) throw httpError(500, "Default community not initialized");

    const cursor = query.cursor ? decodePostsCursor(query.cursor) : null;
    if (query.cursor && !cursor) throw httpError(400, "Invalid cursor");

    const posts = (await app.prisma.post.findMany({
      where: {
        communityId: community.id,
        ...(cursor
          ? {
              OR: [
                { createdAt: { lt: cursor.createdAt } },
                {
                  AND: [
                    { createdAt: { equals: cursor.createdAt } },
                    { id: { lt: cursor.id } },
                  ],
                },
              ],
            }
          : {}),
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: query.limit,
      select: {
        id: true,
        title: true,
        body: true,
        createdAt: true,
        updatedAt: true,
        deletedAt: true,
        author: { select: { username: true } },
        _count: { select: { comments: true } },
      },
    })) as unknown as PostListRow[];

    const postIds = posts.map((p) => p.id);
    const scoreByPostId = new Map<string, number>();
    if (postIds.length) {
      const grouped = await app.prisma.vote.groupBy({
        by: ["postId"],
        where: { postId: { in: postIds } },
        _sum: { value: true },
      });
      for (const g of grouped) {
        if (g.postId) scoreByPostId.set(g.postId, g._sum.value ?? 0);
      }
    }

    const viewer = await getOptionalSessionUser(app.prisma, req);
    const viewerVoteByPostId = new Map<string, number>();
    if (viewer && postIds.length) {
      const votes = await app.prisma.vote.findMany({
        where: { userId: viewer.id, postId: { in: postIds } },
        select: { postId: true, value: true },
      });
      for (const v of votes) {
        if (v.postId) viewerVoteByPostId.set(v.postId, v.value);
      }
    }

    return {
      items: posts.map(({ _count, ...p }) => ({
        ...p,
        commentCount: _count.comments,
        score: scoreByPostId.get(p.id) ?? 0,
        viewerVote: viewerVoteByPostId.get(p.id) ?? 0,
      })),
      nextCursor:
        posts.length > 0
          ? encodePostsCursor({
              id: posts[posts.length - 1]!.id,
              createdAt: posts[posts.length - 1]!.createdAt,
            })
          : null,
    };
  });

  app.post("/posts", async (req, reply) => {
    const user = await requireSessionUser(app.prisma, req);
    const body = createPostBodySchema.parse(req.body);

    const community = await app.prisma.community.findUnique({
      where: { slug: app.config.COMMUNITY_SLUG },
    });
    if (!community) throw httpError(500, "Default community not initialized");

    const post = await app.prisma.post.create({
      data: {
        communityId: community.id,
        authorId: user.id,
        title: body.title,
        body: body.body ?? null,
      },
      select: {
        id: true,
        title: true,
        body: true,
        createdAt: true,
        updatedAt: true,
        deletedAt: true,
        author: { select: { username: true } },
      },
    });

    reply.code(201);
    return { post };
  });

  app.get("/posts/:postId", async (req) => {
    const { postId } = postIdParamsSchema.parse(req.params);

    const post = await app.prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
        title: true,
        body: true,
        createdAt: true,
        updatedAt: true,
        deletedAt: true,
        authorId: true,
        author: { select: { username: true } },
      },
    });
    if (!post) throw httpError(404, "Post not found");

    const postScore = await app.prisma.vote.aggregate({
      where: { postId },
      _sum: { value: true },
    });

    const viewer = await getOptionalSessionUser(app.prisma, req);
    const viewerPostVote = viewer
      ? await app.prisma.vote.findUnique({
          where: { userId_postId: { userId: viewer.id, postId } },
          select: { value: true },
        })
      : null;

    const comments = await app.prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: "asc" },
      include: { author: { select: { username: true } } },
    });
    const typedComments = comments as unknown as CommentRow[];

    const commentIds = typedComments.map((c) => c.id);
    const commentScoreById = new Map<string, number>();
    if (commentIds.length) {
      const grouped = await app.prisma.vote.groupBy({
        by: ["commentId"],
        where: { commentId: { in: commentIds } },
        _sum: { value: true },
      });
      for (const g of grouped) {
        if (g.commentId) commentScoreById.set(g.commentId, g._sum.value ?? 0);
      }
    }

    const viewerVoteByCommentId = new Map<string, number>();
    if (viewer && commentIds.length) {
      const votes = await app.prisma.vote.findMany({
        where: { userId: viewer.id, commentId: { in: commentIds } },
        select: { commentId: true, value: true },
      });
      for (const v of votes) {
        if (v.commentId) viewerVoteByCommentId.set(v.commentId, v.value);
      }
    }

    return {
      post: {
        ...post,
        isDeleted: post.deletedAt !== null,
        score: postScore._sum.value ?? 0,
        viewerVote: viewerPostVote?.value ?? 0,
      },
      comments: buildTree(
        typedComments.map((c) => ({
          ...c,
          score: commentScoreById.get(c.id) ?? 0,
          viewerVote: viewerVoteByCommentId.get(c.id) ?? 0,
        })),
      ),
    };
  });

  app.patch("/posts/:postId", async (req) => {
    const user = await requireSessionUser(app.prisma, req);
    const { postId } = postIdParamsSchema.parse(req.params);
    const body = updatePostBodySchema.parse(req.body);

    const post = await app.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw httpError(404, "Post not found");
    if (post.authorId !== user.id) throw httpError(403, "Not allowed");
    if (post.deletedAt) throw httpError(409, "Post is deleted");

    const updated = await app.prisma.post.update({
      where: { id: postId },
      data: {
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.body !== undefined ? { body: body.body } : {}),
      },
      select: {
        id: true,
        title: true,
        body: true,
        createdAt: true,
        updatedAt: true,
        deletedAt: true,
        author: { select: { username: true } },
      },
    });

    return { post: updated };
  });

  app.delete("/posts/:postId", async (req, reply) => {
    const user = await requireSessionUser(app.prisma, req);
    const { postId } = postIdParamsSchema.parse(req.params);

    const post = await app.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw httpError(404, "Post not found");
    if (post.authorId !== user.id) throw httpError(403, "Not allowed");

    if (!post.deletedAt) {
      await app.prisma.post.update({
        where: { id: postId },
        data: { deletedAt: new Date(), title: "[deleted]", body: null },
      });
    }

    reply.code(204);
    return;
  });

  app.post("/posts/:postId/comments", async (req, reply) => {
    const user = await requireSessionUser(app.prisma, req);
    const { postId } = postIdParamsSchema.parse(req.params);
    const body = createCommentBodySchema.parse(req.body);

    const post = await app.prisma.post.findUnique({ where: { id: postId } });
    if (!post) throw httpError(404, "Post not found");

    if (body.parentId) {
      const parent = await app.prisma.comment.findUnique({
        where: { id: body.parentId },
        select: { id: true, postId: true },
      });
      if (!parent) throw httpError(400, "parentId does not exist");
      if (parent.postId !== postId) throw httpError(400, "parentId is not in this post");
    }

    const comment = await app.prisma.comment.create({
      data: {
        postId,
        authorId: user.id,
        parentId: body.parentId ?? null,
        body: body.body,
      },
      include: { author: { select: { username: true } } },
    });

    reply.code(201);
    return { comment };
  });

  // Votes (no ownership; session identity only)
  app.put("/posts/:postId/vote", async (req) => {
    const user = await requireSessionUser(app.prisma, req);
    const { postId } = postIdParamsSchema.parse(req.params);
    const body = voteBodySchema.parse(req.body);

    const post = await app.prisma.post.findUnique({ where: { id: postId }, select: { id: true } });
    if (!post) throw httpError(404, "Post not found");

    const vote = await app.prisma.vote.upsert({
      where: {
        userId_postId: { userId: user.id, postId },
      },
      update: { value: body.value },
      create: { userId: user.id, postId, value: body.value },
    });

    return { vote };
  });

  app.delete("/posts/:postId/vote", async (req, reply) => {
    const user = await requireSessionUser(app.prisma, req);
    const { postId } = postIdParamsSchema.parse(req.params);

    await app.prisma.vote.deleteMany({
      where: { userId: user.id, postId },
    });

    reply.code(204);
    return;
  });
};


