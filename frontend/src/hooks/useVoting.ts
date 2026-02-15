"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { clearCommentVote, clearPostVote, voteComment, votePost } from "@/lib/api";

export function usePostVoting(postId: string) {
  const queryClient = useQueryClient();

  const voteMutation = useMutation({
    mutationFn: (value: 1 | -1) => votePost({ postId, value }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["posts"] }),
        queryClient.invalidateQueries({ queryKey: ["post", postId] }),
      ]);
    },
  });

  const clearMutation = useMutation({
    mutationFn: () => clearPostVote(postId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["posts"] }),
        queryClient.invalidateQueries({ queryKey: ["post", postId] }),
      ]);
    },
  });

  return {
    vote: voteMutation.mutate,
    clear: clearMutation.mutate,
    isPending: voteMutation.isPending || clearMutation.isPending,
  };
}

export function useCommentVoting(postId: string, commentId: string) {
  const queryClient = useQueryClient();

  const voteMutation = useMutation({
    mutationFn: (value: 1 | -1) => voteComment({ commentId, value }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["post", postId] });
    },
  });

  const clearMutation = useMutation({
    mutationFn: () => clearCommentVote(commentId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["post", postId] });
    },
  });

  return {
    vote: voteMutation.mutate,
    clear: clearMutation.mutate,
    isPending: voteMutation.isPending || clearMutation.isPending,
  };
}


