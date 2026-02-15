"use client";

import { getOrCreateSessionUsername } from "./session";
import axios, { type AxiosError, type AxiosInstance } from "axios";
import type { ApiPostDetail, ApiPostsPage } from "./types";

function apiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";
}

function createApiClient(): AxiosInstance {
  return axios.create({
    baseURL: apiBaseUrl(),
    headers: { "content-type": "application/json" },
  });
}

const apiClient = createApiClient();

function toErrorMessage(error: unknown) {
  const axiosError = error as AxiosError;
  const data = axiosError?.response?.data;
  if (typeof data === "string" && data.trim()) return data;
  if (
    data &&
    typeof data === "object" &&
    "error" in data &&
    typeof (data as any).error === "string"
  ) {
    return (data as any).error as string;
  }
  return "Request failed";
}

async function apiRequest<T>(fn: () => Promise<{ data: T }>): Promise<T> {
  try {
    const res = await fn();
    return res.data;
  } catch (err) {
    throw new Error(toErrorMessage(err));
  }
}

function sessionHeader() {
  const sessionUsername = getOrCreateSessionUsername();
  return { "x-session-username": sessionUsername };
}

export function listPosts(params: { limit?: number; cursor?: string }) {
  const sessionUsername = getOrCreateSessionUsername();
  return apiRequest<ApiPostsPage>(() =>
    apiClient.get("/posts", {
      params,
      headers: { "x-session-username": sessionUsername },
    }),
  );
}

export function getPostDetail(postId: string) {
  return apiRequest<ApiPostDetail>(() =>
    apiClient.get(`/posts/${postId}`, {
      headers: sessionHeader(),
    }),
  );
}

export function createPost(input: { title: string; body?: string }) {
  return apiRequest<{ post: { id: string } }>(() =>
    apiClient.post(
      "/posts",
      { title: input.title, body: input.body },
      { headers: sessionHeader() },
    ),
  );
}

export function createComment(input: { postId: string; body: string; parentId?: string }) {
  return apiRequest<{ comment: { id: string } }>(() =>
    apiClient.post(
      `/posts/${input.postId}/comments`,
      { body: input.body, parentId: input.parentId },
      { headers: sessionHeader() },
    ),
  );
}

export function updatePost(input: { postId: string; title?: string; body?: string | null }) {
  return apiRequest<{ post: { id: string } }>(() =>
    apiClient.patch(
      `/posts/${input.postId}`,
      { title: input.title, body: input.body },
      { headers: sessionHeader() },
    ),
  );
}

export function deletePost(postId: string) {
  return apiRequest<void>(() =>
    apiClient.delete(`/posts/${postId}`, { headers: sessionHeader() }),
  );
}

export function updateComment(input: { commentId: string; body: string }) {
  return apiRequest<{ comment: { id: string } }>(() =>
    apiClient.patch(
      `/comments/${input.commentId}`,
      { body: input.body },
      { headers: sessionHeader() },
    ),
  );
}

export function deleteComment(commentId: string) {
  return apiRequest<void>(() =>
    apiClient.delete(`/comments/${commentId}`, { headers: sessionHeader() }),
  );
}

export function votePost(input: { postId: string; value: 1 | -1 }) {
  return apiRequest<{ vote: { id: string; value: number } }>(() =>
    apiClient.put(
      `/posts/${input.postId}/vote`,
      { value: input.value },
      { headers: sessionHeader() },
    ),
  );
}

export function clearPostVote(postId: string) {
  return apiRequest<void>(() => apiClient.delete(`/posts/${postId}/vote`, { headers: sessionHeader() }));
}

export function voteComment(input: { commentId: string; value: 1 | -1 }) {
  return apiRequest<{ vote: { id: string; value: number } }>(() =>
    apiClient.put(
      `/comments/${input.commentId}/vote`,
      { value: input.value },
      { headers: sessionHeader() },
    ),
  );
}

export function clearCommentVote(commentId: string) {
  return apiRequest<void>(() =>
    apiClient.delete(`/comments/${commentId}/vote`, { headers: sessionHeader() }),
  );
}

