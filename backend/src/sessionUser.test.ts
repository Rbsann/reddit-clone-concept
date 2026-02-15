import { describe, expect, it } from "vitest";
import { requireSessionUser } from "./sessionUser";

function makeReq(headers: Record<string, string | undefined>) {
  return { headers } as any;
}

describe("requireSessionUser", () => {
  it("throws 400 when header is missing", async () => {
    const prisma = { user: { upsert: async () => null } } as any;
    await expect(requireSessionUser(prisma, makeReq({}))).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it("throws 400 when username is invalid", async () => {
    const prisma = { user: { upsert: async () => null } } as any;
    await expect(
      requireSessionUser(prisma, makeReq({ "x-session-username": "bad name" })),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it("upserts user and returns it", async () => {
    const prisma = {
      user: {
        upsert: async () => ({ id: "u1", username: "u_test_123" }),
      },
    } as any;

    const req = makeReq({ "x-session-username": "u_test_123" });
    const user = await requireSessionUser(prisma, req);
    expect(user).toEqual({ id: "u1", username: "u_test_123" });
    expect(req.sessionUser).toEqual({ id: "u1", username: "u_test_123" });
  });
});


