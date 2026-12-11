# EventHive — Event Management & Registration Platform

A full-stack web app where **organizations** sign up, create events, design a **no-code landing page**, build a **custom registration form**, set **free ticket categories with capacity**, publish a public link and manage every **participant** from a dashboard. A separate **platform admin** can moderate organizations and events.

Built as the take-home assignment for Addon Shareware Private Limited.

**🌐 Live demo:** https://eventhive-brown.vercel.app (logins under [Test credentials](#test-credentials))  
**▶ Demo video (3 min):** https://youtu.be/MN7JJvWfgG8

---

## Contents

1. [Tech stack and why](#tech-stack-and-why)
2. [Run it locally](#run-it-locally)
3. [Deployment](#deployment)
4. [Test credentials](#test-credentials)
5. [Features](#features)
6. [Database schema](#database-schema)
7. [Project structure](#project-structure)
8. [API overview](#api-overview)
9. [Security](#security)
10. [Assumptions](#assumptions)
11. [Known issues and limitations](#known-issues-and-limitations)

---

## Tech stack and why

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | **Next.js 16 (App Router) + React 19 + TypeScript** | One codebase for UI and API (route handlers), server components read the database directly, TypeScript catches mistakes across the stack. |
| Database | **PostgreSQL** | The data is relational (organization → events → ticket categories → registrations). Postgres gives foreign keys, transactions and row locks (used to prevent overbooking) and `jsonb` for the flexible parts (section content, form answers). |
| ORM | **Prisma 6** | Type-safe queries, readable schema file, migrations. |
| Validation | **Zod 4** | The same schemas run in the browser (instant feedback) and on the server (the real check). |
| Auth | **bcrypt + signed JWT in an httpOnly cookie** (`jose`) | Small and easy to explain; no third-party service needed. |
| UI | **Tailwind CSS 4** in the **shadcn/ui** style (class-variance-authority, tailwind-merge, Radix), **Lucide** icons, **Sonner** toasts, **Geist** + Instrument Serif fonts | The component approach most modern SaaS apps use: accessible, consistent and fully in our own code. Container queries make the landing page preview responsive inside the builder. |
| Drag & drop | **dnd-kit** | Accessible drag-and-drop for sections and form fields (keyboard supported). |
| Email | **Nodemailer** (any SMTP) | Works with Gmail, Mailtrap, Resend, SendGrid. Falls back to logging the email to the console when no SMTP is configured. |
| Files | **Local disk** (`/uploads`, served by `/api/files/:name`) | Zero setup. All storage code is in `src/lib/storage.ts`, so switching to S3/Cloudinary touches one file. |
| Charts / QR | **Recharts**, **qrcode** | Registrations-over-time chart; QR code on tickets. |
| Tests | **node:test** via `tsx` | Unit tests for validation, seat availability and date handling. |

---

## Run it locally

**Requirements:** Node.js 20+ and PostgreSQL 14+.

```bash
git clone <this repo>
cd eventhive
npm install                      # also runs `prisma generate`
cp .env.example .env             # then edit DATABASE_URL and AUTH_SECRET
createdb eventhive               # or create the database any other way
npx prisma migrate deploy        # create tables
npm run db:seed                  # demo organization, event, registrations and admin
npm run dev                      # http://localhost:3000
```

Other scripts:

| Script | What it does |
| --- | --- |
| `npm run build && npm start` | Production build and server |
| `npm test` | Unit tests |
| `npm run typecheck` / `npm run lint` | TypeScript and ESLint |
| `npm run db:migrate` | Create a new migration after editing `prisma/schema.prisma` |

**Emails:** without SMTP settings the confirmation email is printed in the terminal running `npm run dev`. To send real emails, fill the `SMTP_*` variables (a free [Mailtrap](https://mailtrap.io) sandbox works well).

---

## Deployment

The live demo runs on **Vercel** with **Prisma Postgres** (Vercel Marketplace) and a private **Vercel Blob** store:

- `npm run vercel-build` runs `prisma generate`, `prisma migrate deploy` and `next build`, so every deploy applies new migrations.
- At runtime the Prisma client uses the pooled connection (`DATABASE_URL_POOLED`) when it is set; migrations use the direct `DATABASE_URL`.
- Uploads go to the private Blob store when `BLOB_READ_WRITE_TOKEN` / `BLOB_STORE_ID` is set, otherwise to local disk. Both are served through `/api/files/[name]`, so stored links are the same either way.
- Environment variables on Vercel: `DATABASE_URL`, `DATABASE_URL_POOLED` (set by the database integration), `BLOB_READ_WRITE_TOKEN` (set by the Blob store), `AUTH_SECRET` and `APP_URL`. No SMTP is configured on the demo, so confirmation emails are written to the function logs instead of being sent.
- Demo data is loaded with `npm run db:seed` against the production database. Anyone can use the demo logins, so the data may be changed by other visitors; re-running the seed resets it.

---

## Test credentials

Created by `npm run db:seed`:

| Role | Email | Password | Login page |
| --- | --- | --- | --- |
| Organization (has a published event with registrations) | `demo@techclub.dev` | `Demo@1234` | `/login` |
| Second organization (to test isolation) | `other@college.dev` | `Other@1234` | `/login` |
| Platform admin | `admin@eventhive.dev` | `Admin@1234` | `/admin/login` |

Public demo event: **`/event/techfest-2027`**

---

## Features

### Completed — core (modules 1–9)

**1. Organization registration & authentication**
- Sign-up with organization name, email, phone, password, logo upload and description; login and logout.
- Passwords hashed with bcrypt (cost 12); session is a signed JWT in an `httpOnly`, `SameSite=Lax` cookie.
- Every organizer query and API call is scoped to the logged-in organization **on the server** (`getOwnedEvent` in `src/lib/events.ts`). Requests for another organization's event return 404.

**2. Organization dashboard** — totals (events, active events, registrations), upcoming and past events, recent registrations, quick "create event" action, empty state for new accounts.

**3. Event creation** — a 4-step wizard (Basics → Date & location → Organizer → Media) with per-step validation. Fields: name, description, category, start/end date and time, online/offline, venue or meeting link, organizer name, contact email/phone, banner, logo, **multiple gallery images** and a **promotional video link** (bonus). New events get a default landing page, form (name, email, phone) and a "General" ticket so they are usable immediately.

**4. Landing page builder** (most important module)
- **3 templates** (bonus): Classic (full-width banner hero), Modern (split hero), Minimal (typography first).
- Edit heading, sub-heading, highlights and header image.
- Sections: About, Schedule, Speakers / Guests, Sponsors, Venue, FAQs, Contact, plus Gallery.
- Add, remove, hide/show and reorder sections with **up/down buttons or drag-and-drop** (bonus).
- Edit each section's content (agenda items, speakers with photos, sponsor logos and links, FAQ items, …).
- Colours (4 presets + custom pickers for primary, accent, background, text), 4 fonts, 3 button styles.
- **Live preview** next to the editor with desktop/mobile toggle, plus a **full-page preview** of the saved page (works for unpublished drafts).
- The same `<LandingPage>` component renders the builder preview, the full preview and the public page, so the preview is exactly what visitors see.

**5. Dynamic registration form builder**
- Field types: short text, long text, email, phone, number, dropdown, radio, checkbox, date and **file upload** (bonus).
- Add/remove/reorder (drag-and-drop or arrows) fields, mark required/optional, custom options for choice fields, placeholder and help text.
- **Custom rules** (bonus): min/max length for text, min/max value for numbers.
- One-click presets for common fields (college, course, year of study, company, designation, age, gender, address).
- Live preview using the real public form component.
- Validation (required, email, phone, options, ranges) runs in the browser **and** again on the server with the same code (`src/lib/registration.ts`).

**6. Ticket categories & capacity** — multiple free categories with seat quantities, an optional overall event limit, registration open/close date-time. Remaining seats are shown per category on the public page. Registration stops automatically when seats run out or the window closes. Quantities can't be lowered below seats already taken, and categories with registrations can't be deleted.

**7. Publishing & public link** — readable unique URL `/event/<slug>` (e.g. `/event/techfest-2027`, suffix added if taken). Publish / unpublish / close or re-open registrations / cancel. Drafts are not publicly visible.

**8. Participant registration** — every field is saved (as a snapshot with labels), unique registration ID like `EVH-7K2M9QXP`, chosen ticket stored, confirmation page, confirmation email, and a **downloadable ticket with QR code** (bonus, SVG download + print/save as PDF). Concurrent registrations can't overbook (see [Security](#security)). One registration per email per event.

**9. Event management dashboard** — total registrations, per-category bars, seats remaining, **registrations-over-time chart** (bonus), setup checklist; participants table with expandable full details, search by name / email / phone / registration ID, filter by ticket category and date range, pagination, **CSV export** that respects the current filters. Actions: edit details, edit landing page, edit tickets, close registrations, publish/unpublish, cancel, delete.

### Completed — bonus

- **Admin panel** (`/admin`, separate login): all organizations and events, platform-wide registration count, activate/deactivate organizations (deactivated orgs can't log in and their pages are hidden), take down / restore events with a reason shown to the organizer.
- Drag-and-drop builder, extra templates, charts, file-upload fields, QR tickets, multiple images and video link, custom validation rules, unit tests.

### Skipped / not done

- Password reset and email verification.
- Check-in scanner for QR codes (the QR encodes the registration ID, ready for one).
- Rich text editing in sections (plain text with paragraphs).
- Cloud file storage — local disk only (see known issues).

---

## Database schema

```mermaid
erDiagram
    Organization ||--o{ Event : owns
    Event ||--o| LandingPage : has
    LandingPage ||--o{ PageSection : contains
    Event ||--o{ FormField : "registration form"
    Event ||--o{ TicketCategory : offers
    Event ||--o{ Registration : receives
    TicketCategory ||--o{ Registration : "chosen in"

    Organization {
        string id PK
        string name
        string email UK
        string phone
        string passwordHash
        string logoUrl
        string description
        bool isActive
    }
    Admin {
        string id PK
        string email UK
        string passwordHash
    }
    Event {
        string id PK
        string organizationId FK
        string slug UK
        string name
        string category
        datetime startAt
        datetime endAt
        enum mode "OFFLINE | ONLINE"
        enum status "DRAFT | PUBLISHED | CANCELLED"
        bool registrationOpen
        int maxRegistrations
        datetime registrationStartAt
        datetime registrationEndAt
        bool takenDown
    }
    LandingPage {
        string id PK
        string eventId FK,UK
        string template
        string heroHeading
        string[] highlights
        string primaryColor
        string fontFamily
    }
    PageSection {
        string id PK
        string landingPageId FK
        enum type "ABOUT | SCHEDULE | SPEAKERS | ..."
        string title
        int position
        bool visible
        json content
    }
    FormField {
        string id PK
        string eventId FK
        string systemKey "name | email | phone | null"
        string label
        enum type "SHORT_TEXT | EMAIL | DROPDOWN | ..."
        bool required
        string[] options
        int position
    }
    TicketCategory {
        string id PK
        string eventId FK
        string name
        int quantity
        int position
    }
    Registration {
        string id PK
        string code UK
        string eventId FK
        string ticketCategoryId FK
        string name
        string email
        string phone
        json answers
        datetime createdAt
    }
```

Full schema: [`prisma/schema.prisma`](prisma/schema.prisma).

**Design decisions**
- **Normal tables for things we query**, JSON only where the shape varies: section content differs per section type (validated per type with Zod in `src/lib/sections.ts`), and registration answers depend on each event's form.
- **Answers are a snapshot** `[{ fieldId, label, type, value }]`. If the organizer later renames or deletes a field, old registrations still show what the participant actually answered. CSV export includes columns for current fields plus any older ones.
- `name`, `email`, `phone` are **copied into columns** on `Registration` so search, duplicate checks and emails don't need to parse JSON. The form always contains built-in `name` and `email` fields (`systemKey`) that can be relabelled but not removed.
- Indexes on `Event(organizationId)`, `Event(status, startAt)`, `Registration(eventId, createdAt)` and `Registration(eventId, email)` match the dashboard queries.
- `position` columns store order for sections, fields and tickets.
- Deleting an event cascades to its page, fields, tickets and registrations.

---

## Project structure

```
prisma/
  schema.prisma          database schema
  migrations/            SQL migrations
  seed.ts                demo data
src/
  proxy.ts               redirects signed-out users away from /dashboard and /admin (UX only)
  lib/
    auth.ts session.ts   password hashing, session cookie, current org/admin
    api.ts               route-handler wrapper: JSON errors, auth guards, body parsing
    events.ts            ownership check, defaults for new events, availability
    registration.ts      shared answer validation + seat availability (client and server)
    validation.ts        Zod schemas shared by forms and API
    sections.ts          landing page section types, templates, fonts, schemas
    participants.ts      search/filter query builder (table + CSV)
    dates.ts             IST date helpers
    email.ts storage.ts ticket.ts
  app/
    page.tsx             marketing home + public upcoming events
    (auth)/login, signup
    dashboard/           organization area (overview, events, event tabs)
    event/[slug]/        public landing page and ticket page
    admin/               admin login and panel
    api/                 REST route handlers
  components/
    ui.tsx               buttons, inputs, cards, badges, empty states …
    landing/             LandingPage renderer, public RegistrationForm
    builder/             page builder, form builder, sortable list
    events/              event wizard, tickets editor, actions, chart, participant row
```

---

## API overview

All endpoints return JSON `{ ...data }` or `{ error, fieldErrors? }` with a proper status code (401, 404, 409, 422).

| Method | Path | Who | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` · `/login` · `/logout` | public | Organization account and session |
| POST | `/api/admin/login` | public | Admin session |
| POST | `/api/upload` | public* | Upload image / document, returns URL |
| GET / POST | `/api/events` | org | List / create events |
| PATCH / DELETE | `/api/events/:id` | owner | Edit / delete event |
| PUT | `/api/events/:id/page` | owner | Save landing page (settings + ordered sections) |
| PUT | `/api/events/:id/form` | owner | Save registration form fields |
| PUT | `/api/events/:id/tickets` | owner | Ticket categories, limit, registration window |
| POST | `/api/events/:id/status` | owner | `publish`, `unpublish`, `close-registrations`, `open-registrations`, `cancel` |
| GET | `/api/events/:id/export` | owner | Participants CSV (`?q=&category=&from=&to=`) |
| POST | `/api/public/events/:slug/register` | public | Register for an event |
| GET | `/api/tickets/:code` | code holder | Download ticket (SVG with QR) |
| PATCH | `/api/admin/organizations/:id` · `/api/admin/events/:id` | admin | Activate/deactivate org, take down event |

\* Needed because the sign-up logo and participant file fields are uploaded before anyone is logged in; type and size are restricted.

---

## Security

- **Passwords**: bcrypt, never returned by the API. Login gives the same error for unknown email and wrong password.
- **Sessions**: HS256-signed JWT in an `httpOnly`, `SameSite=Lax`, `Secure` (in production) cookie. The organization is re-loaded from the database on every request, so deactivation takes effect immediately.
- **Access control between organizations**: enforced in the server for every page and API route (`getOwnedEvent`, `loadOwnedEvent`, `organizationId` filters). Hiding things in the UI is not relied on. `proxy.ts` is only a convenience redirect.
- **Input validation**: Zod schemas on every API body; dynamic form answers validated against the event's own field definitions; unknown answer keys are dropped.
- **No overbooking**: the registration runs in a transaction that locks the event row (`SELECT … FOR UPDATE`), re-counts seats and only then inserts. Tested with 5 simultaneous requests against 2 seats → exactly 2 succeed.
- **XSS**: React escapes all text; links and images entered in the builder must be `http(s)://` or uploaded files (blocks `javascript:` URLs); the email template escapes user input.
- **CSV injection**: cells starting with `= + - @` are prefixed so spreadsheets don't run them as formulas.
- **Uploads**: whitelisted MIME types, 5 MB limit, random UUID file names (no path traversal), `nosniff` header.
- **Secrets**: only in `.env` (git-ignored); `.env.example` documents them.
- **CSRF**: JSON APIs need `Content-Type: application/json` (not sendable by a plain cross-site form) and the cookie is `SameSite=Lax`.

---

## Assumptions

- **Timezone**: all event times are entered and displayed in **IST (Asia/Kolkata)**, the platform's home market. Dates are stored in UTC.
- **One registration per email per event**; one ticket per registration.
- **Overall limit**: the event's maximum registrations (optional) caps the sum of ticket quantities; the lower number applies.
- **Registration window**: if not set, registration is open from publishing until the event ends.
- **Public slug never changes** after creation, so shared links keep working when the event is renamed.
- **Cancelling** an event is permanent and keeps its data; **deleting** removes the event and all registrations (with a confirmation prompt).
- **Unpublishing** hides the page; existing registrations are kept.
- The **ticket/confirmation page** is reachable by anyone with the registration code (it is random and unguessable, like a booking reference) — that is what the email link uses.
- Organizer details default to the organization's own name, email and phone and can be changed per event.

---

## Known issues and limitations

- The live demo sends no real emails (no SMTP configured there); they appear in the server logs.
- No rate limiting on login, sign-up, upload and registration endpoints (would add with a middleware/Redis limiter in production).
- No email verification or password reset.
- Admin accounts are created by the seed script (no admin sign-up by design).
- The builder's live preview uses container queries, so it adapts to the preview width; the full-page preview is the exact public rendering.

---

## Credits

- Demo and marketing photos: [Unsplash](https://unsplash.com) (Unsplash License, free to use), hotlinked from Unsplash's CDN. The list is in `src/lib/stock-images.ts`.
- Speaker avatars in the demo data: [DiceBear](https://www.dicebear.com) "Notionists" style.
- UI: [shadcn/ui](https://ui.shadcn.com) conventions, [Radix](https://www.radix-ui.com), [Lucide](https://lucide.dev) icons, [Geist](https://vercel.com/font) and Instrument Serif fonts, [Sonner](https://sonner.emilkowal.ski) toasts.
