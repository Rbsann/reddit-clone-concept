"use client";

const STORAGE_KEY = "reddit_clone_session_username";

function randomToken(len: number) {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  let out = "";
  for (const b of bytes) out += chars[b % chars.length];
  return out;
}

// Must match backend constraints: 3-32 chars, alphanumeric/underscore
export function getOrCreateSessionUsername(): string {
  const existing = sessionStorage.getItem(STORAGE_KEY);
  if (existing) return existing;

  const username = `u_${randomToken(10)}`.slice(0, 32);
  sessionStorage.setItem(STORAGE_KEY, username);
  return username;
}


