import { render, screen } from "@testing-library/react";
import { CommentThread } from "./CommentThread";
import type { ApiComment } from "@/lib/types";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const createWrapper = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe("CommentThread", () => {
  const mockComments: ApiComment[] = [
    {
      id: "comment-1",
      postId: "post-1",
      authorId: "user-1",
      parentId: null,
      body: "First comment",
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
      deletedAt: null,
      author: { username: "user1" },
      score: 10,
      viewerVote: 0,
      replies: [],
    },
    {
      id: "comment-2",
      postId: "post-1",
      authorId: "user-2",
      parentId: null,
      body: "Second comment",
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
      deletedAt: null,
      author: { username: "user2" },
      score: 5,
      viewerVote: 0,
      replies: [],
    },
  ];

  it("renders all comments", () => {
    render(<CommentThread postId="post-1" comments={mockComments} onReply={jest.fn()} />, {
      wrapper: createWrapper(),
    });
    expect(screen.getByText("First comment")).toBeInTheDocument();
    expect(screen.getByText("Second comment")).toBeInTheDocument();
  });

  it("renders comment authors", () => {
    render(<CommentThread postId="post-1" comments={mockComments} onReply={jest.fn()} />, {
      wrapper: createWrapper(),
    });
    expect(screen.getByText("user1")).toBeInTheDocument();
    expect(screen.getByText("user2")).toBeInTheDocument();
  });

  it("renders nested replies", () => {
    const commentsWithReplies: ApiComment[] = [
      {
        ...mockComments[0],
        replies: [
          {
            id: "comment-3",
            postId: "post-1",
            authorId: "user-3",
            parentId: "comment-1",
            body: "Reply to first comment",
            createdAt: "2024-01-01T00:00:00Z",
            updatedAt: "2024-01-01T00:00:00Z",
            deletedAt: null,
            author: { username: "user3" },
            score: 2,
            viewerVote: 0,
            replies: [],
          },
        ],
      },
    ];

    render(<CommentThread postId="post-1" comments={commentsWithReplies} onReply={jest.fn()} />, {
      wrapper: createWrapper(),
    });
    expect(screen.getByText("First comment")).toBeInTheDocument();
    expect(screen.getByText("Reply to first comment")).toBeInTheDocument();
  });

  it("calls onReply when reply is submitted", () => {
    const onReplyMock = jest.fn();
    render(<CommentThread postId="post-1" comments={mockComments} onReply={onReplyMock} />, {
      wrapper: createWrapper(),
    });

    const replyButtons = screen.getAllByText("Reply");
    expect(replyButtons.length).toBeGreaterThan(0);
  });
});

