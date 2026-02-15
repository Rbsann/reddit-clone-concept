"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { listPosts } from "@/lib/api";

export function usePostsFeed() {
  return useInfiniteQuery({
    queryKey: ["posts"],
    queryFn: ({ pageParam }) => listPosts({ limit: 20, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}


