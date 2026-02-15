"use client";

import Link from "next/link";
import { VoteButtons } from "@/components/VoteButtons";
import { usePostVoting } from "@/hooks/useVoting";

export type PostCardModel = {
  id: string;
  title: string;
  body: string | null;
  author: { username: string };
  score: number;
  viewerVote: number;
  commentCount: number;
};

export function PostCard({ post }: { post: PostCardModel }) {
  const postVoting = usePostVoting(post.id);

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="text-xs text-muted">
          posted by <span className="text-text">{post.author.username}</span>
        </div>
        <Link href={`/posts/${post.id}`} className="mt-1 block text-lg font-semibold hover:underline">
          {post.title}
        </Link>
        {post.body ? <p className="mt-2 text-sm text-muted line-clamp-3">{post.body}</p> : null}
        <div className="mt-3 text-xs text-muted">{post.commentCount} comments</div>
      </div>
      <VoteButtons
        score={post.score}
        viewerVote={post.viewerVote}
        onUpvote={() => (post.viewerVote === 1 ? postVoting.clear() : postVoting.vote(1))}
        onDownvote={() => (post.viewerVote === -1 ? postVoting.clear() : postVoting.vote(-1))}
      />
    </div>
  );
}


