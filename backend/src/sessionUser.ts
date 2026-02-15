import { z } from "zod";
import type { FastifyRequest } from "fastify";
import type { PrismaClient } from "@prisma/client";

export type SessionUser = { id: string; username: string };

const usernameSchema = z
  .string()
  .trim()
  .min(3)
  .max(32)
  .regex(/^[a-zA-Z0-9_]+$/, "Username must be alphanumeric/underscore");

declare module "fastify" {
  interface FastifyRequest {
    sessionUser?: SessionUser;
  }
}

export function getSessionUsername(req: FastifyRequest): string | null {
  const raw = req.headers["x-session-username"];
  if (!raw) return null;
  if (Array.isArray(raw)) return null;
  return raw;
}

export async function getOptionalSessionUser(prisma: PrismaClient, req: FastifyRequest) {
  const rawUsername = getSessionUsername(req);
  if (!rawUsername) return null;

  const parsed = usernameSchema.safeParse(rawUsername);
  if (!parsed.success) {
    throw Object.assign(
      new Error(parsed.error.issues[0]?.message ?? "Invalid username"),
      { statusCode: 400 },
    );
  }

  const username = parsed.data;
  const user = await prisma.user.findUnique({
    where: { username },
    select: { id: true, username: true },
  });
  return user;
}

export async function requireSessionUser(prisma: PrismaClient, req: FastifyRequest) {
  const rawUsername = getSessionUsername(req);
  if (!rawUsername) {
    throw Object.assign(new Error("Missing x-session-username header"), { statusCode: 400 });
  }

  const parsed = usernameSchema.safeParse(rawUsername);
  if (!parsed.success) {
    throw Object.assign(
      new Error(parsed.error.issues[0]?.message ?? "Invalid username"),
      { statusCode: 400 },
    );
  }

  const username = parsed.data;

  const user = await prisma.user.upsert({
    where: { username },
    update: {},
    create: { username },
    select: { id: true, username: true },
  });

  req.sessionUser = user;
  return user;
}


