"use client";

import { useQuery } from "@tanstack/react-query";
import { getPostDetail } from "@/lib/api";

export function usePostDetail(postId: string) {
  return useQuery({
    queryKey: ["post", postId],
    queryFn: () => getPostDetail(postId),
  });
}


