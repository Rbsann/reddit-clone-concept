# Backend (Fastify + Prisma + Postgres)

## What’s implemented

- Single community (configurable via env): `COMMUNITY_SLUG`, `COMMUNITY_NAME`
- Posts: create/list/get/update/delete (soft delete)
- Nested comments: create reply chains, update/delete (soft delete)
- Ownership rules enforced by **session username header**: `x-session-username`
- DB schema managed via Prisma migrations (committed migration included)

## Data model

- `User`: identified by `username` (stored in the browser session on the frontend)
- `Community`: one row used by the app (still modeled explicitly)
- `Post`: belongs to community + author
- `Comment`: belongs to post + author, with `parentId` for nesting

Notes:
- “messages table” in your outline maps cleanly to `Comment`.
- I **did not add likes/votes** yet since it’s optional scope and we can add it later with a `Vote` table + unique constraints.

## Run with Docker (recommended)

From repo root:

```bash
docker compose up --build
```

The API runs on `http://localhost:3001`.

## Run locally (without Docker)

You’ll need a local Postgres and a `DATABASE_URL`.

```bash
cd backend
npm install
cp env.sample .env
npx prisma migrate dev
npm run dev
```

## Tests

```bash
cd backend
npm install
npm test
```

## API (current)

- `GET /health`
- `GET /community`
- `GET /me` (requires `x-session-username`)
- `GET /posts`
- `GET /posts?limit=20&cursor=...` (cursor pagination; response includes `nextCursor`)
- `POST /posts` (requires `x-session-username`)
- `GET /posts/:postId`
- `PATCH /posts/:postId` (requires `x-session-username`, owner only)
- `DELETE /posts/:postId` (requires `x-session-username`, owner only)
- `POST /posts/:postId/comments` (requires `x-session-username`)
- `PATCH /comments/:commentId` (requires `x-session-username`, owner only)
- `DELETE /comments/:commentId` (requires `x-session-username`, owner only)
- `PUT /posts/:postId/vote` (requires `x-session-username`, body `{ "value": 1 | -1 }`)
- `DELETE /posts/:postId/vote` (requires `x-session-username`)
- `PUT /comments/:commentId/vote` (requires `x-session-username`, body `{ "value": 1 | -1 }`)
- `DELETE /comments/:commentId/vote` (requires `x-session-username`)

## Tradeoffs / notes

- **Session identity**: backend trusts `x-session-username` as the identity (no auth). The only protection is “ownership” based on matching author.
- **Delete semantics**: soft-delete keeps threads intact (`deletedAt` + null body/title).
- **Comment nesting**: stored as adjacency list (`parentId`) and assembled into a tree on read.
- **Votes**: a single `Vote` table targets either a `Post` or a `Comment` (enforced by a DB check constraint).


