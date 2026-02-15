"use client";

import { usePostsFeed } from "@/hooks/usePostsFeed";
import { PostCard } from "@/components/PostCard";

export default function HomePage() {
  const postsFeedQuery = usePostsFeed();
  const posts = postsFeedQuery.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="grid gap-4">
      <section className="rounded-lg border bg-panel p-4">
        <h1 className="text-xl font-semibold">r/Sports</h1>
        <p className="mt-1 text-sm text-muted">
          Sports discussion board
        </p>
      </section>

      <section className="grid gap-3">
        {postsFeedQuery.isLoading ? (
          <div className="rounded-lg border bg-panel p-4 text-sm text-muted">Loading…</div>
        ) : postsFeedQuery.isError ? (
          <div className="rounded-lg border bg-panel p-4 text-sm text-red-300">
            Failed to load posts.
          </div>
        ) : posts.length === 0 ? (
          <div className="rounded-lg border bg-panel p-4 text-sm text-muted">
            No posts yet.
          </div>
        ) : (
          posts.map((post) => (
            <article key={post.id} className="rounded-lg border bg-panel p-4">
              <PostCard post={post} />
            </article>
          ))
        )}

        <button
          className="rounded-lg border bg-panel px-4 py-3 text-sm text-muted disabled:opacity-50"
          disabled={!postsFeedQuery.hasNextPage || postsFeedQuery.isFetchingNextPage}
          onClick={() => postsFeedQuery.fetchNextPage()}
        >
          {postsFeedQuery.isFetchingNextPage
            ? "Loading…"
            : postsFeedQuery.hasNextPage
              ? "Load more"
              : "No more"}
        </button>
      </section>
    </div>
  );
}


