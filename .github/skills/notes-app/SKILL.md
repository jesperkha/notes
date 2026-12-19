---
name: notes-app
description: Understand the Notes markdown webapp architecture, feature flows, and where to make changes. Use when exploring or modifying this repository.
---

# Notes app

This is a self-hosted, single-password markdown notes app. It is a server-rendered React Router app backed by PostgreSQL and Drizzle ORM. The route and data layers are small; the main authenticated UI and most of its interactions live in one client component.

## Architecture map

- `app/routes.ts` is the route registry: `/` maps to `app/routes/home.tsx`; `/shared/:noteId` maps to `app/routes/shared.tsx`.
- `app/routes/home.tsx` is the main UI. It owns the note list, search/filter/sort, selection, editing state, keyboard shortcuts, confirmations, toasts, and fetcher submissions. Its loader and action delegate to `home.server.ts`.
- `app/routes/home.server.ts` contains the home loader and POST action: login/logout, session checks, and note create/save/favorite/share/archive/delete database operations. Mutations use the `intent` form field.
- `app/routes/shared.tsx` loads and renders a public note without authentication. Its query only returns `public` notes with `type === 0`; `shared-note.ts` projects the response to title and content only.
- `app/components/markdown-content.tsx` is the shared markdown renderer (GitHub Flavored Markdown, links opened safely in a new tab). `markdown-editor.tsx` is the lazy-loaded CodeMirror editor and configures desktop Vim mode.
- `app/auth.server.ts` implements password verification and database-backed sessions; `app/db.server.ts` creates the PostgreSQL/Drizzle connection.
- `app/db/schema.ts` defines `notes` and `login_sessions`. SQL migrations live in `drizzle/`; `app/db/migrate.mjs` applies them.
- `app/app.css` contains global styles and all page/component styling, including the mobile layout at the 720px breakpoint. `app/root.tsx` provides the document shell and global stylesheet.

## Where to make changes

- **A main-screen interaction or shortcut:** update `app/routes/home.tsx`; add or adjust server behavior in `home.server.ts` when it needs persistence. Keep client submissions and server `intent` handling consistent.
- **A note mutation:** add the `intent` branch to `home.server.ts`, then connect the UI with a React Router `useFetcher` or `<Form>` in `home.tsx`. Keep authorization checks in the server action; all non-login/logout actions require a valid session.
- **A shared-note behavior:** change the loader or rendering in `shared.tsx`; preserve the public/type filters. Update `toPublicNote` and its test if the public response shape changes.
- **Markdown display or editing:** change `markdown-content.tsx` for rendered output, or `markdown-editor.tsx` for editor behavior. Both the private reader and public page use the renderer.
- **A persisted field or table:** update `app/db/schema.ts`, generate a Drizzle migration, and update the code that selects, serializes, types, and displays the field. Do not edit an already-applied migration to represent a new schema change.
- **Page layout or visual styling:** update the relevant JSX in `home.tsx` or `shared.tsx` and its selectors in `app/app.css`. Check both desktop and the `max-width: 720px` layout.
- **Routes or document-wide setup:** update `app/routes.ts` for route registration; update `app/root.tsx` for document metadata, links, or the shared shell.
- **Authentication/session behavior:** update `app/auth.server.ts`; session records are stored in `login_sessions`, and the `notes_session` cookie is HTTP-only.

## Data and UI details

- A `notes` row stores `id`, `title`, markdown `content`, timestamps, `favorite`, `archived`, `public`, and integer `type`. Normal private notes use `type: 0`.
- The home loader returns `notes: null` when signed out (which renders the login page), otherwise notes with timestamps serialized as ISO strings.
- The list filtering and fuzzy search are client-side. Archived notes are shown only in the Archived filter; favorites are excluded from that filter. In the All filter, favorites sort before other notes.
- Editing drafts are held in React state and submitted on save, selection changes, and leaving the note. Sharing is disabled while editing.
- Mobile note/list switching and floating action toolbars are controlled by the `.has-selected-note` class and CSS media query; preserve those class names and test narrow viewports after UI changes.

## Local development and checks

Use the scripts in `package.json`:

- `pnpm dev` — start the app.
- `pnpm db:migrate` — apply migrations; `pnpm db:generate` — generate a migration after schema changes.
- `pnpm db:seed` — add development sample notes (refuses to run in production).
- `pnpm test` — run the Node test suite (`app/routes/shared-note.test.ts`).
- `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, and `pnpm build` — static checks and production build.

Local setup expects `DATABASE_URL` and `PASSWORD` (see `cenv.schema.toml`); `README.md` documents the local Postgres and startup steps. The GitHub Actions workflow runs formatting, lint, typecheck, and build checks.
