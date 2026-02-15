import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { CommentNode } from "./CommentNode";
import type { ApiComment } from "@/lib/types";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const createWrapper = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe("CommentNode", () => {
  const mockComment: ApiComment = {
    id: "comment-1",
    postId: "post-1",
    authorId: "user-1",
    parentId: null,
    body: "Test comment body",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    deletedAt: null,
    author: { username: "testuser" },
    score: 10,
    viewerVote: 0,
    replies: [],
  };

  it("renders comment body and author", () => {
    render(
      <CommentNode postId="post-1" comment={mockComment} onReply={jest.fn()} depth={0} />,
      { wrapper: createWrapper() },
    );
    expect(screen.getByText("Test comment body")).toBeInTheDocument();
    expect(screen.getByText("testuser")).toBeInTheDocument();
  });

  it("renders deleted comment placeholder", () => {
    const deletedComment = { ...mockComment, deletedAt: "2024-01-02T00:00:00Z", body: null };
    render(
      <CommentNode postId="post-1" comment={deletedComment} onReply={jest.fn()} depth={0} />,
      { wrapper: createWrapper() },
    );
    expect(screen.getByText("[deleted]")).toBeInTheDocument();
  });

  it("shows reply form when Reply button is clicked", () => {
    render(
      <CommentNode postId="post-1" comment={mockComment} onReply={jest.fn()} depth={0} />,
      { wrapper: createWrapper() },
    );

    const replyButton = screen.getByText("Reply");
    fireEvent.click(replyButton);

    expect(screen.getByPlaceholderText("Write a reply…")).toBeInTheDocument();
  });

  it("calls onReply when reply form is submitted", async () => {
    const onReplyMock = jest.fn();
    render(
      <CommentNode postId="post-1" comment={mockComment} onReply={onReplyMock} depth={0} />,
      { wrapper: createWrapper() },
    );

    const replyToggleButton = screen.getByRole("button", { name: "Reply" });
    fireEvent.click(replyToggleButton);

    const textarea = screen.getByPlaceholderText("Write a reply…");
    fireEvent.change(textarea, { target: { value: "This is a reply" } });

    const replyForm = textarea.closest("form");
    expect(replyForm).not.toBeNull();
    const submitReplyButton = within(replyForm as HTMLFormElement).getByRole("button", {
      name: "Reply",
    });
    fireEvent.click(submitReplyButton);

    await waitFor(() => {
      expect(onReplyMock).toHaveBeenCalledWith({ parentId: "comment-1", body: "This is a reply" });
    });
  });

  it("renders nested replies", () => {
    const commentWithReplies: ApiComment = {
      ...mockComment,
      replies: [
        {
          id: "comment-2",
          postId: "post-1",
          authorId: "user-2",
          parentId: "comment-1",
          body: "Nested reply",
          createdAt: "2024-01-01T00:00:00Z",
          updatedAt: "2024-01-01T00:00:00Z",
          deletedAt: null,
          author: { username: "user2" },
          score: 5,
          viewerVote: 0,
          replies: [],
        },
      ],
    };

    render(
      <CommentNode postId="post-1" comment={commentWithReplies} onReply={jest.fn()} depth={0} />,
      { wrapper: createWrapper() },
    );

    expect(screen.getByText("Test comment body")).toBeInTheDocument();
    expect(screen.getByText("Nested reply")).toBeInTheDocument();
  });

  it("applies left padding based on depth", () => {
    const { container } = render(
      <CommentNode postId="post-1" comment={mockComment} onReply={jest.fn()} depth={2} />,
      { wrapper: createWrapper() },
    );

    const commentDiv = container.querySelector(".rounded-lg.border");
    expect(commentDiv).toHaveStyle({ marginLeft: "24px" });
  });
});

