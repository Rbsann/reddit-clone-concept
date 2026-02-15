"use client";

import { createContext, useMemo, useState } from "react";
import { CreatePostModal } from "@/components/CreatePostModal";

export type CreatePostModalContextValue = {
  openCreatePostModal: () => void;
  closeCreatePostModal: () => void;
};

export const CreatePostModalContext = createContext<CreatePostModalContextValue | null>(null);

export function CreatePostModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const value = useMemo<CreatePostModalContextValue>(
    () => ({
      openCreatePostModal: () => setIsOpen(true),
      closeCreatePostModal: () => setIsOpen(false),
    }),
    [],
  );

  return (
    <CreatePostModalContext.Provider value={value}>
      {children}
      <CreatePostModal isOpen={isOpen} onClose={value.closeCreatePostModal} />
    </CreatePostModalContext.Provider>
  );
}


