"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { Markdown } from "@/components/Markdown";
import { VoteButtons } from "@/components/VoteButtons";
import { CommentThread } from "@/components/CommentThread";
import { createComment, deletePost, updatePost } from "@/lib/api";
import { usePostDetail } from "@/hooks/usePostDetail";
import { usePostVoting } from "@/hooks/useVoting";
import { getOrCreateSessionUsername } from "@/lib/session";

export default function PostThreadPage() {
  const params = useParams<{ postId: string }>();
  const postId = params.postId;
  const router = useRouter();

  const postDetailQuery = usePostDetail(postId);
  const postVoting = usePostVoting(postId);
  const queryClient = useQueryClient();

  const [commentBody, setCommentBody] = useState("");
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");

  const createCommentMutation = useMutation({
    mutationFn: (input: { body: string; parentId?: string }) =>
      createComment({ postId, body: input.body, parentId: input.parentId }),
    onSuccess: async () => {
      setCommentBody("");
      await queryClient.invalidateQueries({ queryKey: ["post", postId] });
      await queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  const updatePostMutation = useMutation({
    mutationFn: () =>
      updatePost({
        postId,
        title: editTitle.trim(),
        body: editBody.trim() ? editBody.trim() : null,
      }),
    onSuccess: async () => {
      setIsEditingPost(false);
      await queryClient.invalidateQueries({ queryKey: ["post", postId] });
      await queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: () => deletePost(postId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["posts"] });
      router.push("/");
    },
  });

  if (postDetailQuery.isLoading) {
    return (
      <div className="rounded-lg border bg-panel p-4 text-sm text-muted">
        Loading post…
      </div>
    );
  }

  if (postDetailQuery.isError || !postDetailQuery.data) {
    return (
      <div className="rounded-lg border bg-panel p-4 text-sm text-red-300">
        Failed to load post.
      </div>
    );
  }

  const { post, comments } = postDetailQuery.data;
  const isDeleted = post.isDeleted || post.deletedAt !== null || post.body === null;
  const sessionUsername = getOrCreateSessionUsername();
  const isOwner = sessionUsername === post.author.username;

  return (
    <div className="grid gap-4">
      <Link href="/" className="text-sm text-muted hover:text-text">
        ← Back to feed
      </Link>

      <section className="rounded-lg border bg-panel p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs text-muted">
              posted by <span className="text-text">{post.author.username}</span>
            </div>
            {isEditingPost ? (
              <form
                className="mt-3 grid gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!editTitle.trim()) return;
                  updatePostMutation.mutate();
                }}
              >
                <input
                  className="w-full rounded-md border bg-bg px-3 py-2 text-sm text-text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="Title"
                />
                <textarea
                  className="min-h-24 w-full rounded-md border bg-bg p-2 text-sm text-text"
                  value={editBody}
                  onChange={(e) => setEditBody(e.target.value)}
                  placeholder="Body (optional, Markdown supported)"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="rounded-md bg-brand px-3 py-2 text-sm font-medium text-black disabled:opacity-50"
                    disabled={updatePostMutation.isPending}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    className="rounded-md border px-3 py-2 text-sm text-muted hover:text-text"
                    onClick={() => setIsEditingPost(false)}
                  >
                    Cancel
                  </button>
                  {updatePostMutation.isError ? (
                    <span className="text-xs text-red-300">Failed to update.</span>
                  ) : null}
                </div>
              </form>
            ) : (
              <>
                <h1 className="mt-1 text-xl font-semibold">{post.title}</h1>
                <div className="mt-3 text-sm text-muted">
                  {isDeleted ? (
                    <span className="italic">[deleted]</span>
                  ) : post.body ? (
                    <Markdown>{post.body}</Markdown>
                  ) : null}
                </div>
              </>
            )}

            {isOwner && !isDeleted ? (
              <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                <button
                  type="button"
                  className="hover:text-text"
                  onClick={() => {
                    setIsEditingPost(true);
                    setEditTitle(post.title);
                    setEditBody(post.body ?? "");
                  }}
                  disabled={updatePostMutation.isPending || deletePostMutation.isPending}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="hover:text-red-300"
                  onClick={() => {
                    if (!window.confirm("Delete this post?")) return;
                    deletePostMutation.mutate();
                  }}
                  disabled={updatePostMutation.isPending || deletePostMutation.isPending}
                >
                  Delete
                </button>
              </div>
            ) : null}
          </div>

          <VoteButtons
            score={post.score}
            viewerVote={post.viewerVote}
            onUpvote={() => (post.viewerVote === 1 ? postVoting.clear() : postVoting.vote(1))}
            onDownvote={() => (post.viewerVote === -1 ? postVoting.clear() : postVoting.vote(-1))}
          />
        </div>
      </section>

      <section className="rounded-lg border bg-panel p-4">
        <h2 className="text-sm font-semibold">Add a comment</h2>
        <form
          className="mt-3 grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const body = commentBody.trim();
            if (!body) return;
            createCommentMutation.mutate({ body });
          }}
        >
          <textarea
            className="min-h-24 w-full rounded-md border bg-bg p-2 text-sm text-text"
            value={commentBody}
            onChange={(e) => setCommentBody(e.target.value)}
            placeholder="Write a comment… (Markdown supported)"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="rounded-md bg-brand px-3 py-2 text-sm font-medium text-black disabled:opacity-50"
              disabled={createCommentMutation.isPending}
            >
              Comment
            </button>
            {createCommentMutation.isError ? (
              <span className="text-xs text-red-300">Failed to comment.</span>
            ) : null}
          </div>
        </form>
      </section>

      <section className="grid gap-3">
        <h2 className="text-sm font-semibold text-muted">Comments</h2>
        {comments.length === 0 ? (
          <div className="rounded-lg border bg-panel p-4 text-sm text-muted">
            No comments yet.
          </div>
        ) : (
          <CommentThread
            postId={postId}
            comments={comments}
            onReply={(input) => createCommentMutation.mutate(input)}
          />
        )}
      </section>
    </div>
  );
}


