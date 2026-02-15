import type { ReactNode } from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { usePostDetail } from "./usePostDetail";
import { getPostDetail } from "@/lib/api";

jest.mock("@/lib/api");

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe("usePostDetail", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("fetches post detail on mount", async () => {
    const mockPostDetail = {
      post: {
        id: "post-1",
        title: "Test Post",
        body: "Test body",
        author: { username: "user1" },
        score: 10,
        viewerVote: 1,
        isDeleted: false,
        createdAt: "2024-01-01T00:00:00Z",
        updatedAt: "2024-01-01T00:00:00Z",
        deletedAt: null,
      },
      comments: [],
    };

    (getPostDetail as jest.Mock).mockResolvedValue(mockPostDetail);

    const { result } = renderHook(() => usePostDetail("post-1"), { wrapper: createWrapper() });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(getPostDetail).toHaveBeenCalledWith("post-1");
    expect(result.current.data).toEqual(mockPostDetail);
  });
});


