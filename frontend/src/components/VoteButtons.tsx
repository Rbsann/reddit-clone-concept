"use client";

import { cn } from "@/components/cn";

export function VoteButtons({
  score,
  viewerVote,
  onUpvote,
  onDownvote,
}: {
  score: number;
  viewerVote: number;
  onUpvote: () => void;
  onDownvote: () => void;
}) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <button
        type="button"
        onClick={onUpvote}
        className={cn(
          "rounded border px-2 py-1 text-muted hover:text-text",
          viewerVote === 1 && "border-brand text-brand",
        )}
        aria-label="Upvote"
      >
        ▲
      </button>
      <span className="min-w-6 text-center text-muted">{score}</span>
      <button
        type="button"
        onClick={onDownvote}
        className={cn(
          "rounded border px-2 py-1 text-muted hover:text-text",
          viewerVote === -1 && "border-brand text-brand",
        )}
        aria-label="Downvote"
      >
        ▼
      </button>
    </div>
  );
}


