export type TreeNode<T> = T & { replies: Array<TreeNode<T>> };

export function buildTree<T extends { id: string; parentId: string | null }>(
  items: T[],
): Array<TreeNode<T>> {
  const byId = new Map<string, TreeNode<T>>();
  for (const it of items) byId.set(it.id, { ...it, replies: [] });

  const roots: Array<TreeNode<T>> = [];
  for (const node of byId.values()) {
    if (node.parentId) {
      const parent = byId.get(node.parentId);
      if (parent) parent.replies.push(node);
      else roots.push(node);
    } else {
      roots.push(node);
    }
  }

  return roots;
}


