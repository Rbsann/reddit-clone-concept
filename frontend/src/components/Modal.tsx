"use client";

import { useEffect } from "react";

export function Modal({
  isOpen,
  title,
  children,
  onClose,
}: {
  isOpen: boolean;
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-black/60"
        aria-label="Close modal"
        onClick={onClose}
      />
      <div className="absolute left-1/2 top-16 w-[min(720px,calc(100vw-2rem))] -translate-x-1/2 rounded-lg border bg-panel shadow-xl">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div className="text-sm font-semibold">{title}</div>
          <button
            type="button"
            className="rounded-md border px-2 py-1 text-xs text-muted hover:text-text"
            onClick={onClose}
          >
            Esc
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}


