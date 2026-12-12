# SecretCircle

A mobile-first, invite-only **Secret Santa** web app built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Supabase (PostgreSQL)**.

## Key Features

- **Zero-Peek Confidentiality:**
  - Server-only Supabase access (`SUPABASE_SERVICE_ROLE_KEY`) inside Next.js Route Handlers; never exposed to the browser.
  - Assignments store opaque participant UUIDs (`giver_id`, `receiver_id`), not names.
  - `GET /api/party/[code]/my-match` reads a signed `HttpOnly` session cookie and returns **only** the logged-in user's assigned recipient and wishlist.
- **Zero-Friction PIN Auth:** 6-character Party Code + 4–6 digit personal PIN hashed with per-user random salt via `crypto.scryptSync` and a 500ms delay on failed PIN attempts.
- **Single-Cycle Derangement Draw:** Fisher-Yates shuffle backed by `crypto.randomInt` chained into a single closed Hamiltonian cycle (`p0 -> p1 -> ... -> pn-1 -> p0`), guaranteeing no self-draws and no 2-person mutual loops. Defaults to 4 friends and scales effortlessly to 3–200 participants.
- **20 Gift Preferences Wishlist:** Quick-add bar, writer's block idea chips, categories, optional product links/notes, reordering, and live sync even after the draw.
- **Tactile Unwrap & Santa View:** Animated "Tap to Unwrap" reveal card, a quick "Hide Screen" privacy veil, category filters, and a private Santa shortlist hidden from the recipient.

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── parties/route.ts                     # Create party & host slot
│   │   └── party/[code]/
│   │       ├── route.ts                         # Public lobby state (no assignments/hashes)
│   │       ├── join/route.ts                    # Claim a spot + hash PIN + set cookie
│   │       ├── login/route.ts                   # PIN login + 500ms failed-attempt delay
│   │       ├── logout/route.ts                  # Clear session cookie
│   │       ├── draw/route.ts                    # Host-only single-cycle derangement draw
│   │       ├── my-match/
│   │       │   ├── route.ts                     # Scoped reveal endpoint (giver_id only)
│   │       │   ├── reveal/route.ts              # Mark unwrap animation completed
│   │       │   └── shortlist/route.ts           # Private Santa shortlist toggle
│   │       └── wishlist/
│   │           ├── route.ts                     # List / add wishes (max 20)
│   │           ├── reorder/route.ts             # Persist wishlist ordering
│   │           └── [itemId]/route.ts            # Edit / delete own wish
│   ├── party/[code]/
│   │   ├── page.tsx                             # Invite Party Lobby
│   │   └── dashboard/page.tsx                   # My 20 Wishes & My Secret Match
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                                 # Home (Host or Join with Code)
├── components/
│   ├── HomeClient.tsx
│   ├── LobbyClient.tsx
│   ├── DashboardClient.tsx
│   ├── WishlistBuilder.tsx
│   └── MatchRevealView.tsx
└── lib/
    ├── __tests__/matching.test.ts               # Unit tests for single-cycle derangement
    ├── crypto.ts                                # scryptSync PIN hashing & HMAC session tokens
    ├── http.ts                                  # no-store JSON response helpers
    ├── matching.ts                              # Fisher-Yates single-cycle derangement
    ├── session.ts                               # HttpOnly cookie verification
    ├── supabase.ts                              # Server-only Supabase admin client
    ├── types.ts
    ├── ui-helpers.ts
    └── validation.ts
supabase/
└── schema.sql                                   # Postgres tables, triggers, indexes & RLS
```

## Setup & Local Development

### 1. Configure Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard, paste the contents of [`supabase/schema.sql`](./supabase/schema.sql), and run it.
3. From **Project Settings → API**, copy your **Project URL** and **`service_role` secret key**.

### 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
SESSION_SECRET=replace-with-a-long-random-secret-string-at-least-32-chars
```

### 3. Install & Run

```bash
npm install
npm test
npm run dev
```

Open `http://localhost:3000`.

## Verification

Run the single-cycle derangement unit tests (`n = 4`, `n = 10`, `n = 50`):

```bash
npm test
```

Run ESLint and production build:

```bash
npm run lint
npm run build
```

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in [Vercel](https://vercel.com/new).
3. Add `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SESSION_SECRET` in **Project Settings → Environment Variables**.
4. Deploy—Next.js Route Handlers run server-side and keep your `service_role` key and `SESSION_SECRET` strictly private.
