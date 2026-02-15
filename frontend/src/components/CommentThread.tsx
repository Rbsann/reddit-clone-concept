"use client";

import { CommentNode } from "@/components/CommentNode";
import type { ApiComment } from "@/lib/types";

export function CommentThread({
  postId,
  comments,
  onReply,
}: {
  postId: string;
  comments: ApiComment[];
  onReply: (input: { parentId?: string; body: string }) => void;
}) {
  return (
    <div className="grid gap-3">
      {comments.map((comment) => (
        <CommentNode
          key={comment.id}
          postId={postId}
          comment={comment}
          onReply={onReply}
          depth={0}
        />
      ))}
    </div>
  );
}


