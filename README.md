# Second Half

Mentorship app that matches NC State student-athletes with alumni mentors who were athletes too.
Built in Figma Make (React + Vite + Tailwind) with a Supabase backend.

## Running it

```bash
npm i        # or: pnpm install
npm run dev
```

## Where things live

| Path | What it is |
| --- | --- |
| `src/app/routes.tsx` | Every page and its URL |
| `src/app/components/` | Pages (Connect, Home, Career, Faculty, ...) |
| `src/app/components/connect/` | Connect page pieces: `ProfileCard` and shared types/filter options |
| `src/app/components/cards/` | Player cards: `PlayerCard` and the sample profiles |
| `src/app/components/onboarding/` | The 4-step sign-up flow and goals sidebar |
| `src/app/components/ui/` | Shared UI building blocks (buttons, cards, dialogs, ...) |
| `src/styles/theme.css` | Light and dark theme colors. Use these (`bg-card`, `text-muted`, `text-primary`, ...) instead of fixed colors like `bg-gray-900` |
| `utils/api.ts` | `apiRequest()` and `getSession()`: every call to the backend goes through here |
| `supabase/functions/server/` | Backend (Supabase edge function) |

## Who can sign up

- **Students** must use an `@ncsu.edu` email. A Student-Athlete profile also requires an `@ncsu.edu` account.
  Both rules are enforced by the backend (`STUDENT_EMAIL_DOMAIN` in `supabase/functions/server/index.tsx`),
  and the sign-up form checks it too.
- **Mentors** (alumni, employers) can use any email.

Emails aren't verified yet, so someone could type an `@ncsu.edu` address they don't own.
Verifying them needs a custom email sender (SMTP) set up in Supabase. See "Next security steps".

## Keys and security

- `utils/supabase/info.tsx` holds the Supabase **anon (public) key**. It is meant to be public and ships to every
  browser, so it's fine for it to be in the repo. It only works within the limits set in Supabase.
- The **service role key** (full database access) is never in the code. The backend reads it from
  `SUPABASE_SERVICE_ROLE_KEY` in Supabase's environment. Never paste it into the frontend or commit it.
- `.env*` files are git-ignored.
- The backend never sends one user's email to another user. A user only gets their own full profile.

### Next security steps (in the Supabase dashboard)

1. **Turn on Row Level Security for `kv_store_6f9abc70`** (Table Editor → the table → enable RLS, with no policies).
   The backend uses the service role key, so it keeps working. Without RLS, anyone with the public key can read
   and change every profile directly.
2. Check **Advisors → Security Advisor** for other warnings.
3. To verify `@ncsu.edu` emails: set up custom SMTP (Authentication → Emails), then switch sign-up from
   `admin.createUser({ email_confirm: true })` to a flow that sends a confirmation email.

## Player cards

`/cards` shows sports-style trading cards for alumni mentors and student-athletes. It doesn't need a login,
so it can be opened at events. Click a card to flip it to its "scouting report". **Print cards** prints fronts
and backs side by side (letter, landscape) to cut out and fold, plus blank "My Second Half" cards.

The people on the cards are made up and every card says "Sample profile".
Edit them in `src/app/components/cards/sampleCards.ts`.
# Second-Half
