# Client Work Log: UI and API Design

Draft v0.1 · December 17, 2026

This is the design for the MVP in the product spec: a desktop-first web app that also works on phones, built with Next.js, Neon Postgres, Auth.js and Vercel.

## UI principles

- Header actions depend on the page. Home and active client pages offer **Add work**. The client directory offers **Add client**. Settings and the report builder have no primary header action.
- Forms show only what the chosen category needs.
- Desktop uses a left sidebar (Home, Clients, Settings). Phones use a bottom bar.
- One accent colour, plenty of white space and readable tables.
- Every list has a helpful empty state, such as “No work logged this month. Add your first entry.”
- Saving shows a short confirmation. Errors appear next to the field and keep what was typed.

## Screens

### Log in

Email, password and a “Forgot password” link.

### Home

```
+----------+--------------------------------------------+
| Home     |  Home                        [ + Add work ]|
| Clients  |                                            |
| Settings |  Reports due      Client A   in 3 days     |
|          |                                            |
|          |  Recent work                               |
|          |  17 Dec  Client A  Blog      Party games   |
|          |  16 Dec  Client B  Website   Removed post  |
+----------+--------------------------------------------+
```

### Clients

A searchable table with name, website, entries this month and report day. It has an **Add client** button and a toggle to show archived clients.

### Client detail

```
 Events & Party Rentals          [ + Add work ] [ Report ]

  <  December 2026  >              Search [            ]
  Mon  Tue  Wed  Thu  Fri  Sat  Sun
        1    2•   3    4•   5    6
   7    8•   9   10   11•  12   13
  ...

  17 Dec
    Blog      Party games ideas        Done        [edit]
  16 Dec
    Website   Removed wrong product    Done        [edit]
```

Show the client name and a compact row of email, phone and website links above the work calendar. Keep full contact details and private notes in **Edit client**. Place archive and restore controls below work history.

A dot marks a day with work. Clicking a date shows only that day.

### Add or edit work

A wide, centered dialog on desktop and a full screen on phones.

| Field | Behaviour |
| --- | --- |
| Client | Preselected when opened from a client |
| Date | Today by default |
| Category | Blog, internal linking, website update or other |
| Description | Required |
| Title, private note | Optional |
| Status | Done by default |
| URL, keyword | Blog only |
| Optimisations | Blog only, checkboxes that remember the last choice |

The optimisations are meta title, meta description, H1/H2 headers, image alt text, content, schema markup, internal links and external links.

**Save and add another** keeps the client, date and category for quick batch entry.

### Report builder

Two columns on desktop: the inputs on the left and a preview on the right.

1. Pick the period (this month, last month or custom).
2. Untick any entries to leave out.
3. Write the executive summary and next steps.
4. Enter the internal linking figures.
5. Set the date submitted and download the PDF.

Text saves automatically, so a half-written report is not lost.

### Settings

Business name, logo, address, phone, email, website and opening hours, as shown on the report.

## Technology

| Need | Choice |
| --- | --- |
| Framework and language | Next.js (App Router) with TypeScript |
| Styling and components | Tailwind CSS with shadcn/ui |
| Data fetching in interactive screens | TanStack Query (React Query) |
| Forms and validation | React Hook Form with Zod |
| Database and ORM | Neon Postgres with Prisma |
| Log in | Auth.js |
| Calendar and dates | shadcn/ui Calendar and date-fns |
| PDF | @react-pdf/renderer |
| Email and file storage | Resend and Vercel Blob |
| Tests | Vitest |
| Hosting | Vercel |

TanStack Query handles the calendar, entry lists and report builder, where data changes without a page reload. It calls the API routes. No separate state library such as Redux is needed.

## Architecture

The app is a modular monolith: one Next.js deployment, split into feature modules with strict layers.

```
src/
  app/                  pages, layouts and API route handlers
  components/           UI primitives, layout and feature components
  hooks/                React and query hooks
  lib/                  browser utilities and API client
  providers/            React providers
  schemas/              shared Zod schemas
  types/                shared types
  constants/            application constants
  server/
    lib/                database client and Auth.js configuration
    modules/
      auth/
        auth.service.ts
        auth.repository.ts
        index.ts        public server exports
      profile/
      clients/
      entries/
      reports/          includes server-side PDF generation
tests/
  unit/                 mirrors src/, e.g. server/modules/auth/auth.service.test.ts
  integration/          tests across modules or external services
  e2e/                  browser workflows
prisma/schema.prisma    all models in one file
```

Create folders as needed. Keep tests, fixtures and mocks outside src/. Run npm test for test type checking and Vitest unit and integration suites. Reserve e2e for a separate browser runner.

### Layers

A request moves one way: route handler, then service, then repository, then database.

| Layer | Does | Must not |
| --- | --- | --- |
| UI | Displays data and collects input, calls the API | Import server code or query the database |
| Route handler or page | Checks the session, validates input, calls a service | Hold business rules or queries |
| Service | Applies rules and ownership checks | Know about HTTP or React |
| Repository | Reads and writes its module’s tables | Make business decisions |

### Rules

- A module uses another only through its `index.ts`. For example, `reports` asks the `entries` service for data and never queries its table.
- Shared schemas, constants and types must remain safe for both browser and server code. Frontend components and hooks must never import from `src/server`.
- Server pages read through services. Browser changes go through API routes. The MVP does not use Server Actions, so there is one way to write data.
- Server files import `server-only`, so the build fails if browser code pulls them in.
- ESLint import rules enforce the module boundaries, and the check runs before every deployment.
- Services have unit tests that run without Next.js.

## Database

| Table | Columns |
| --- | --- |
| users | id, email, password\_hash, name, business\_name, logo\_url, address, phone, website, hours |
| clients | id, user\_id, name, website, contact\_name, email, phone, address, notes, report\_day, archived\_at |
| entries | id, client\_id, work\_date, category, title, description, status, url, keyword, optimisations, private\_note |
| reports | id, client\_id, period\_start, period\_end, summary, next\_steps, links\_added, pages\_linked, anchor\_strategy, orphans\_found, orphans\_fixed, excluded\_entry\_ids, submitted\_on |

Every table also has `created_at` and `updated_at`. A client has one report per period.

## API

The API uses Next.js route handlers under `/api`, with JSON requests and responses. Auth.js handles log in and sessions under `/api/auth`. Every other route needs a session and returns only the user’s own records.

| Method and path | Purpose |
| --- | --- |
| `POST /api/password/forgot` | Send a reset link |
| `POST /api/password/reset` | Set a new password |
| `GET, PATCH /api/profile` | Read or update business details |
| `POST /api/profile/logo` | Upload the logo |
| `GET, POST /api/clients` | List (`search`, `archived`) or create clients |
| `GET, PATCH /api/clients/:id` | Read, update, archive or restore |
| `GET, POST /api/entries` | List (`clientId`, `from`, `to`, `q`) or create |
| `PATCH, DELETE /api/entries/:id` | Update or delete |
| `GET /api/dashboard` | Reports due and recent work |
| `PUT /api/reports` | Create or save a report by client and period |
| `GET /api/reports/:id` | Report with its entries and totals |
| `GET /api/reports/:id/pdf` | Download the PDF |

### Example: add work

`POST /api/entries`

```json
{
  "clientId": "c_123",
  "workDate": "2026-12-17",
  "category": "blog",
  "description": "Wrote and published party games article",
  "status": "done",
  "url": "https://example.com/party-games",
  "keyword": "party games",
  "optimisations": ["meta_title", "internal_links"]
}
```

It returns `201` with the saved entry, including its `id`.

### Errors

```json
{ "error": { "code": "validation_failed", "message": "Description is required", "field": "description" } }
```

| Status | Meaning |
| --- | --- |
| 400 | Invalid input |
| 401 | Not logged in |
| 404 | Not found, or belongs to another user |
| 500 | Unexpected error |

## Build notes

- Use Zod to validate input and Prisma for database access, with its Neon adapter. Only repository files call Prisma, and each one queries only its own module’s models, even where relations would allow more.
- Generate PDFs on the server with `@react-pdf/renderer`.
- Auth.js does not provide password storage or reset for email and password log in. Build both, hash passwords, and use an email service such as Resend for reset links.
- Create the single account with a setup script, since there is no sign-up.
- Store the logo in Vercel Blob.

## Build order

1. Database, log in and settings.
2. Clients and work entries.
3. Calendar and history.
4. Report builder and PDF.
5. Password reset and polish.
