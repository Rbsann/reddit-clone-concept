# Reddit Community Clone (Take-Home)

This repo will contain:

- `backend/`: Fastify + Prisma + Postgres API (this commit)
- `frontend/`: Next.js app (to be added next)

## Quickstart (backend only)

Start Postgres + API:

```bash
docker compose up --build
```

API runs on `http://localhost:3001`.

## Running the full app (dev)

- **Backend**:

```bash
docker compose up --build
```

- **Frontend** (new terminal):

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`.

## Tests

- **Backend**:

```bash
cd backend
npm test
```

- **Frontend**:

```bash
cd frontend
npm test
```

## Session Identity (no auth)

Mutating endpoints require an `x-session-username` header (the frontend will generate a random username per browser session and store it in `sessionStorage`).

Example:

```bash
curl -X POST http://localhost:3001/posts \
  -H 'content-type: application/json' \
  -H 'x-session-username: my_session_user_123' \
  -d '{"title":"Hello","body":"First post"}'
```

## Design notes (what we care about)

### How the project is structured

- **backend/**: Fastify app (`src/server.ts`), route modules (`src/routes/*`), Prisma schema/migrations (`prisma/`).
- **frontend/**: Next.js App Router UI, React Query for server state, Tailwind for styling.

### How posts and nested comments are modeled

- **Posts**: `Post` table with `authorId`, `communityId`, soft-delete via `deletedAt`.
- **Comments**: `Comment` table with adjacency-list nesting using `parentId` (nullable), soft-delete via `deletedAt`.
- **Thread rendering**: backend returns comments as a nested tree assembled from the adjacency list.

### How APIs are designed / organized

- REST endpoints grouped by resource (`/posts`, `/comments`, `/community`, `/me`).
- Cursor pagination on `GET /posts` (returns `nextCursor`).
- Votes via `/posts/:id/vote` and `/comments/:id/vote`.

### How ownership rules are enforced

- No auth: the frontend generates a random username per browser session and stores it in `sessionStorage`.
- The backend trusts `x-session-username` as identity and enforces edit/delete by matching `authorId` to the resolved user.
- Votes are per-user per-target via unique constraints; endpoints only upsert/delete the current user’s vote.

### How state and data flow are handled

- **Frontend** uses React Query (TanStack Query) for fetching/mutations and cache invalidation.
- Session identity is stored in `sessionStorage` and attached to requests as `x-session-username`.

### Readability / maintainability

- Zod schemas live next to the route handlers to keep validation close to inputs.
- A single error handler in `server.ts` provides consistent error responses.
- DB constraints enforce important invariants (vote value and target uniqueness).

### Local run ergonomics

- `docker-compose.yml` runs Postgres + API and applies Prisma migrations on startup.
- Frontend runs with `npm run dev` and talks to the API at `http://localhost:3001` by default.

## Tradeoffs chosen

- **No SSR**: the “user identity” comes from `sessionStorage`, which isn’t available server-side. We intentionally use a purely client-rendered UI and document SSR as a possible improvement.
- **Comment nesting**: adjacency list + in-memory tree build (simple and correct for this scope; more complex strategies exist for large trees).
- **Score computation**: score is aggregated from `Vote` rows at read time (fine for take-home; denormalization is a future optimization).

## What I’d improve with more time

- Add a small automated test suite (ownership checks, voting behavior, comment tree build).
- Denormalized counters (`score`, `commentCount`) for scale + background recompute.
- Better error payloads (stable error codes) and request logging correlation ids.
- Frontend UX polish (optimistic voting, inline editor states, skeletons, empty states).


