export type ApiUserRef = { username: string };

export type ApiPost = {
  id: string;
  title: string;
  body: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  author: ApiUserRef;
  commentCount?: number;
  score: number;
  viewerVote: number;
  isDeleted?: boolean;
};

export type ApiComment = {
  id: string;
  postId: string;
  authorId: string;
  parentId: string | null;
  body: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  author: ApiUserRef;
  score: number;
  viewerVote: number;
  replies: ApiComment[];
};

export type ApiPostsPage = {
  items: Array<
    ApiPost & {
      commentCount: number;
    }
  >;
  nextCursor: string | null;
};

export type ApiPostDetail = {
  post: ApiPost & { isDeleted: boolean };
  comments: ApiComment[];
};


