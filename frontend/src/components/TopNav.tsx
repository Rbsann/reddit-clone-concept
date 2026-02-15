"use client";

import Link from "next/link";
import { useCreatePostModal } from "@/hooks/useCreatePostModal";

export function TopNav() {
  const { openCreatePostModal } = useCreatePostModal();

  return (
    <header className="border-b bg-panel/70 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-brand" />
          <div className="leading-tight">
            <div className="text-sm text-muted">community</div>
            <Link href="/" className="text-lg font-semibold hover:underline">
              r/Sports
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openCreatePostModal}
            className="rounded-md bg-brand px-3 py-2 text-sm font-semibold text-black"
          >
            Create post
          </button>
        </div>
      </div>
    </header>
  );
}


