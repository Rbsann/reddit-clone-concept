"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Markdown } from "@/components/Markdown";
import { VoteButtons } from "@/components/VoteButtons";
import type { ApiComment } from "@/lib/types";
import { useCommentVoting } from "@/hooks/useVoting";
import { deleteComment, updateComment } from "@/lib/api";
import { getOrCreateSessionUsername } from "@/lib/session";

export function CommentNode({
  postId,
  comment,
  onReply,
  depth,
}: {
  postId: string;
  comment: ApiComment;
  onReply: (input: { parentId?: string; body: string }) => void;
  depth: number;
}) {
  const queryClient = useQueryClient();
  const [isReplying, setIsReplying] = useState(false);
  const [replyBody, setReplyBody] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editBody, setEditBody] = useState(comment.body ?? "");
  const commentVoting = useCommentVoting(postId, comment.id);

  const leftPadding = Math.min(depth, 6) * 12;
  const isDeleted = comment.deletedAt !== null || comment.body === null;
  const commentBody = comment.body ?? "";
  const sessionUsername = getOrCreateSessionUsername();
  const isOwner = sessionUsername === comment.author.username;

  const updateCommentMutation = useMutation({
    mutationFn: () => updateComment({ commentId: comment.id, body: editBody.trim() }),
    onSuccess: async () => {
      setIsEditing(false);
      await queryClient.invalidateQueries({ queryKey: ["post", postId] });
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: () => deleteComment(comment.id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["post", postId] });
    },
  });

  return (
    <div className="rounded-lg border bg-panel p-3" style={{ marginLeft: leftPadding }}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs text-muted">
            <span className="text-text">{comment.author.username}</span>
          </div>
          <div className="mt-2 text-sm text-muted">
            {isDeleted ? <span className="italic">[deleted]</span> : <Markdown>{commentBody}</Markdown>}
          </div>
        </div>
        <VoteButtons
          score={comment.score}
          viewerVote={comment.viewerVote}
          onUpvote={() => (comment.viewerVote === 1 ? commentVoting.clear() : commentVoting.vote(1))}
          onDownvote={() => (comment.viewerVote === -1 ? commentVoting.clear() : commentVoting.vote(-1))}
        />
      </div>

      <div className="mt-2 flex items-center gap-2 text-xs text-muted">
        <button
          type="button"
          className="hover:text-text"
          onClick={() => setIsReplying((value) => !value)}
          disabled={commentVoting.isPending}
        >
          Reply
        </button>

        {isOwner && !isDeleted ? (
          <>
            <button
              type="button"
              className="hover:text-text"
              onClick={() => {
                setIsEditing((v) => !v);
                setEditBody(comment.body ?? "");
              }}
              disabled={updateCommentMutation.isPending || deleteCommentMutation.isPending}
            >
              Edit
            </button>
            <button
              type="button"
              className="hover:text-red-300"
              onClick={() => {
                if (!window.confirm("Delete this comment?")) return;
                deleteCommentMutation.mutate();
              }}
              disabled={updateCommentMutation.isPending || deleteCommentMutation.isPending}
            >
              Delete
            </button>
          </>
        ) : null}
      </div>

      {isEditing ? (
        <form
          className="mt-3 grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const trimmed = editBody.trim();
            if (!trimmed) return;
            updateCommentMutation.mutate();
          }}
        >
          <textarea
            className="min-h-20 w-full rounded-md border bg-bg p-2 text-sm text-text"
            value={editBody}
            onChange={(e) => setEditBody(e.target.value)}
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-md bg-brand px-3 py-2 text-sm font-medium text-black disabled:opacity-50"
              disabled={updateCommentMutation.isPending}
            >
              Save
            </button>
            <button
              type="button"
              className="rounded-md border px-3 py-2 text-sm text-muted hover:text-text"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
            {updateCommentMutation.isError ? (
              <span className="self-center text-xs text-red-300">Failed to update.</span>
            ) : null}
          </div>
        </form>
      ) : null}

      {isReplying ? (
        <form
          className="mt-3 grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const body = replyBody.trim();
            if (!body) return;
            onReply({ parentId: comment.id, body });
            setReplyBody("");
            setIsReplying(false);
          }}
        >
          <textarea
            className="min-h-20 w-full rounded-md border bg-bg p-2 text-sm text-text"
            value={replyBody}
            onChange={(e) => setReplyBody(e.target.value)}
            placeholder="Write a reply…"
          />
          <div className="flex gap-2">
            <button type="submit" className="rounded-md bg-brand px-3 py-2 text-sm font-medium text-black">
              Reply
            </button>
            <button
              type="button"
              className="rounded-md border px-3 py-2 text-sm text-muted hover:text-text"
              onClick={() => setIsReplying(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {comment.replies?.length ? (
        <div className="mt-3 grid gap-3">
          {comment.replies.map((reply) => (
            <CommentNode
              key={reply.id}
              postId={postId}
              comment={reply}
              onReply={onReply}
              depth={depth + 1}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}


