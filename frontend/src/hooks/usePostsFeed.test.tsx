import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePostsFeed } from "./usePostsFeed";
import { listPosts } from "@/lib/api";

jest.mock("@/lib/api");

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe("usePostsFeed", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("fetches posts on mount", async () => {
    const mockPosts = {
      items: [
        {
          id: "post-1",
          title: "Test Post",
          body: "Test body",
          author: { username: "user1" },
          score: 10,
          viewerVote: 0,
          commentCount: 5,
          createdAt: "2024-01-01T00:00:00Z",
          updatedAt: "2024-01-01T00:00:00Z",
          deletedAt: null,
        },
      ],
      nextCursor: null,
    };

    (listPosts as jest.Mock).mockResolvedValue(mockPosts);

    const { result } = renderHook(() => usePostsFeed(), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(listPosts).toHaveBeenCalledWith({ limit: 20, cursor: undefined });
    expect(result.current.data?.pages[0]).toEqual(mockPosts);
  });
});


