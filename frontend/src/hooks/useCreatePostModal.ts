"use client";

import { useContext } from "react";
import { CreatePostModalContext } from "@/components/CreatePostModalProvider";

export function useCreatePostModal() {
  const ctx = useContext(CreatePostModalContext);
  if (!ctx) throw new Error("useCreatePostModal must be used within CreatePostModalProvider");
  return ctx;
}


