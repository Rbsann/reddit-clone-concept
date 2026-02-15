import { render, screen } from "@testing-library/react";
import { PostCard } from "./PostCard";
import type { PostCardModel } from "./PostCard";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const createWrapper = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe("PostCard", () => {
  const mockPost: PostCardModel = {
    id: "post-1",
    title: "Test Post Title",
    body: "This is a test post body",
    author: { username: "testuser" },
    score: 42,
    viewerVote: 1,
    commentCount: 5,
  };

  it("renders post title and author", () => {
    render(<PostCard post={mockPost} />, { wrapper: createWrapper() });
    expect(screen.getByText("Test Post Title")).toBeInTheDocument();
    expect(screen.getByText(/posted by/)).toBeInTheDocument();
    expect(screen.getByText("testuser")).toBeInTheDocument();
  });

  it("renders post body when present", () => {
    render(<PostCard post={mockPost} />, { wrapper: createWrapper() });
    expect(screen.getByText("This is a test post body")).toBeInTheDocument();
  });

  it("does not render body when null", () => {
    const postWithoutBody = { ...mockPost, body: null };
    render(<PostCard post={postWithoutBody} />, { wrapper: createWrapper() });
    expect(screen.queryByText("This is a test post body")).not.toBeInTheDocument();
  });

  it("renders comment count", () => {
    render(<PostCard post={mockPost} />, { wrapper: createWrapper() });
    expect(screen.getByText("5 comments")).toBeInTheDocument();
  });

  it("renders link to post detail page", () => {
    render(<PostCard post={mockPost} />, { wrapper: createWrapper() });
    const link = screen.getByRole("link", { name: "Test Post Title" });
    expect(link).toHaveAttribute("href", "/posts/post-1");
  });

  it("renders vote buttons with score", () => {
    render(<PostCard post={mockPost} />, { wrapper: createWrapper() });
    expect(screen.getByText("42")).toBeInTheDocument();
  });
});

