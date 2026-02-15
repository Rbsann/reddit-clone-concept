"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { Modal } from "@/components/Modal";
import { createPost } from "@/lib/api";

export function CreatePostModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setTitle("");
    setBody("");
  }, [isOpen]);

  const createPostMutation = useMutation({
    mutationFn: () => createPost({ title: title.trim(), body: body.trim() || undefined }),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: ["posts"] });
      onClose();
      router.push(`/posts/${data.post.id}`);
    },
  });

  const isValid = title.trim().length > 0;

  return (
    <Modal isOpen={isOpen} title="Create a post" onClose={onClose}>
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          if (!isValid || createPostMutation.isPending) return;
          createPostMutation.mutate();
        }}
      >
        <div className="grid gap-2">
          <label className="text-xs text-muted">Title</label>
          <input
            autoFocus
            className="w-full rounded-md border bg-bg px-3 py-2 text-sm text-text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What do you want to talk about?"
          />
        </div>

        <div className="grid gap-2">
          <label className="text-xs text-muted">Body (optional)</label>
          <textarea
            className="min-h-32 w-full rounded-md border bg-bg p-2 text-sm text-text"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Markdown supported"
          />
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            className="rounded-md border px-3 py-2 text-sm text-muted hover:text-text"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-md bg-brand px-3 py-2 text-sm font-medium text-black disabled:opacity-50"
            disabled={!isValid || createPostMutation.isPending}
          >
            {createPostMutation.isPending ? "Posting…" : "Post"}
          </button>
        </div>

        {createPostMutation.isError ? (
          <div className="text-xs text-red-300">Failed to create post.</div>
        ) : null}
      </form>
    </Modal>
  );
}


