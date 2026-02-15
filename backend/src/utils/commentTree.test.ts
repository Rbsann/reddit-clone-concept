import { describe, expect, it } from "vitest";
import { buildTree } from "./commentTree";

type Item = { id: string; parentId: string | null; label: string };

describe("buildTree", () => {
  it("builds a nested tree from an adjacency list", () => {
    const items: Item[] = [
      { id: "a", parentId: null, label: "root a" },
      { id: "b", parentId: "a", label: "reply b" },
      { id: "c", parentId: "b", label: "reply c" },
      { id: "d", parentId: null, label: "root d" },
    ];

    const tree = buildTree(items);
    expect(tree.map((n) => n.id)).toEqual(["a", "d"]);
    expect(tree[0]!.replies[0]!.id).toBe("b");
    expect(tree[0]!.replies[0]!.replies[0]!.id).toBe("c");
  });
});


