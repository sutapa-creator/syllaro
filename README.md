# Syllaro

**Build interactive e-learning courses from blocks, preview them, and export them to any LMS. Free and open while in early access.**

The name comes from *syllabus*: a course laid out piece by piece. In Syllaro, those pieces are blocks you arrange into lessons.

> Syllaro is an independent project. It is not affiliated with or endorsed by Articulate or any other authoring-tool vendor.

## What works today

- **Course dashboard**: create, open, preview and delete courses, or start from a sample course.
- **Block editor**: lessons made of blocks:
  - **Text**: rich text with headings and lists
  - **Image**: link or upload, with alt text and a caption. Uploads are stored as files, not inside the course
  - **Accordion**: expandable sections
  - **Flashcards**: cards learners flip
  - **Knowledge check**: multiple choice; counts toward the score. Optional attempt limit; the right answer is only shown once it can't be used to game the score
- **Editing basics**: undo/redo (⌘Z / ⇧⌘Z), autosave, reorder and duplicate blocks, and a course theme (accent colour, font, passing score). If the same course is saved from another tab, the editor stops and asks you to reload instead of overwriting.
- **Learner preview**: progress tracking, scoring, pass/fail and a summary screen. Works on phones too.
- **Export**:
  - **SCORM 1.2** zip: tracks completion, score, pass/fail, time and resume position
  - **Website** zip: plain HTML with no tracking

## Getting started

Requires Node 22+ and pnpm 10+.

```bash
pnpm install
pnpm dev          # builds the player, then starts the app at http://localhost:5180
```

Courses are saved as JSON files in `apps/web/data/courses/` (git-ignored), and uploaded images in its `assets/` subfolder. Set `SYLLARO_DATA_DIR` to store them elsewhere.

| Command              | What it does                                   |
| -------------------- | ---------------------------------------------- |
| `pnpm dev`           | Run the app with hot reload                    |
| `pnpm test`          | Run every unit test                            |
| `pnpm test:coverage` | Tests with a coverage report                   |
| `pnpm test:e2e`      | Browser tests against the production build (run `pnpm build` first; first time: `pnpm --filter @syllaro/web exec playwright install chromium`) |
| `pnpm check`         | Type-check every package                       |
| `pnpm build`         | Production build (`apps/web/build`, Node server). Stop `pnpm dev` first. |
| `pnpm start`         | Run the production build on port 3000          |

`pnpm start` only accepts connections from this computer (`HOST=127.0.0.1`), because there are no accounts yet and anyone who could reach the server could edit or delete courses. For the same reason the app refuses any request whose `Host` header isn't this computer (this blocks DNS-rebinding attacks); list extra names in `ALLOWED_HOSTS` (comma-separated) if you deliberately serve it under another name. `pnpm start` also sets `ORIGIN` to the local address, so form posts aren't rejected as cross-site, and raises the request size limit to 25 MB (`BODY_SIZE_LIMIT`) for older courses that embed images. Override any of these with an environment variable.

### Accounts with Supabase (optional)

Without any settings, Syllaro runs for one person on this computer. To give each person their own sign-in and courses:

1. Create a project at [supabase.com](https://supabase.com).
2. Apply `supabase/migrations/` (`supabase link` then `supabase db push`, or paste the SQL into the SQL editor). It creates the `courses` and `profiles` tables with row-level security, and a private `course-assets` bucket for images.
3. In **Authentication > URL Configuration**, add `<your site>/auth/confirm` as a redirect URL.
4. Copy `apps/web/.env.example` to `apps/web/.env` (or set the variables another way) with `SUPABASE_URL` and `SUPABASE_ANON_KEY` from **Project Settings > API**. Use the anon/publishable key, not the service-role key.

With Supabase on, every page asks people to sign in, and each user only ever sees their own courses and images; the database enforces this, not just the app. All Supabase calls happen on the server, and session cookies are HTTP-only. To serve it to others, also set `HOST=0.0.0.0`, `ORIGIN=https://your.domain` and `ALLOWED_HOSTS=your.domain`, and put it behind HTTPS.

Courses made in local mode stay in `apps/web/data/`; they are not copied to Supabase automatically.

### Hosting on Vercel

A hosted copy needs Supabase, because Vercel has no lasting disk and the app must not be open to anyone without sign-in. Without `SUPABASE_URL` and `SUPABASE_ANON_KEY` a Vercel deploy answers every request with a setup message.

1. Set up Supabase as above. In **Authentication > URL Configuration**, set the Site URL to your Vercel address and add `https://<your-app>.vercel.app/auth/confirm` (and any custom domain) as a redirect URL.
2. In Vercel, import the repository and set **Root Directory** to `apps/web`. `apps/web/vercel.json` already sets the install and build commands, which build the player package first.
3. Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` under **Settings > Environment Variables**, then deploy.

The build switches to `@sveltejs/adapter-vercel` on its own when `VERCEL` is set; local builds still produce the Node server. On Vercel the `Host` check is skipped (Vercel only routes the project's own domains to it) and `HOST`, `ORIGIN`, `ALLOWED_HOSTS` and `BODY_SIZE_LIMIT` aren't needed. Vercel limits a request to 4.5 MB, so image uploads are capped at 4 MB, and a very old course with many embedded images may be too large to save until its images are re-uploaded.

### Hosting on Cloudflare Workers

Like Vercel, a Cloudflare copy needs Supabase (Workers have no lasting disk). Without `SUPABASE_URL` and `SUPABASE_ANON_KEY` the public site still works, but `/create` shows a setup message.

1. Set up Supabase as above, with `https://syllaro.<your-subdomain>.workers.dev/auth/confirm` (and any custom domain) as a redirect URL.
2. In Cloudflare, go to **Workers & Pages > Create > Import a repository** and pick this repository. Name the Worker `syllaro` (it must match `name` in `apps/web/wrangler.jsonc`). Leave the root directory empty, and set:
   - Build command: `pnpm turbo run build --filter=@syllaro/web`
   - Deploy command: `cd apps/web && npx wrangler deploy`
   - Build variable: `NODE_VERSION` = `22`
3. In the Worker's **Settings > Variables and Secrets**, add `SUPABASE_URL` and `SUPABASE_ANON_KEY`, then redeploy.

Workers Builds sets `WORKERS_CI`, which switches the build to `@sveltejs/adapter-cloudflare`; to build for Cloudflare elsewhere, set `SYLLARO_ADAPTER=cloudflare`. On Cloudflare the `Host` check is skipped, and `HOST`, `ORIGIN`, `ALLOWED_HOSTS` and `BODY_SIZE_LIMIT` aren't needed.

To test a SCORM export against a real LMS, upload the zip to [SCORM Cloud](https://cloud.scorm.com/) (free tier).

## How it's organised

```
apps/web/                 SvelteKit app: dashboard, editor, preview, API
packages/
  course-schema/          The course file format (zod), migrations, factories
  editor-core/            Edit commands + undo/redo; every change goes through here
  blocks/                 One folder per block type: definition, Editor, Player
  player/                 What learners see; also built into a standalone player.js for exports
  exporters/              SCORM 1.2 and website packages
  entitlements/           Feature gating: everything is free today
```

The rules that keep it modular:

1. **One file format.** Everything reads and writes the course schema in `course-schema`. Changing its shape means bumping `CURRENT_SCHEMA_VERSION` and adding a migration.
2. **Blocks are plugins.** The course schema doesn't know about specific blocks. Each block validates its own data.
3. **The player never imports editor code.** It is bundled into every export, so it stays small and self-contained.
4. **Tracking and exports are adapters.** The player reports progress through a `Tracker` interface, and each export format is an `Exporter`.
5. **Edits are commands.** The editor only calls `store.dispatch(command)`. This is where undo/redo, autosave and future real-time collaboration plug in.
6. **Storage sits behind a repository.** Routes use `locals.courses` (a `CourseRepository`) and `locals.assets` (an `AssetStore`), chosen per request in `src/lib/server/backend.ts`: JSON files locally, or Supabase Postgres and Storage when configured.

### Adding a block type

1. Create `packages/blocks/src/<name>/` with `definition.ts` (schema, defaults, label), `<Name>Editor.svelte` and `<Name>Player.svelte`.
2. Add the definition to `BLOCK_DEFINITIONS` in `definitions.ts`, and register the components in `editor-registry.ts` and `player-registry.ts`.
3. Run `pnpm test`. The shared tests check that your default data passes your schema.

### Adding an export format

Add an `Exporter` in `packages/exporters/src/`, register it in `index.ts`, and add its feature key (`export.<format>`) to `packages/entitlements`. If it needs a new kind of tracking (SCORM 2004, xAPI, cmi5), add a `Tracker` in `packages/player/src/tracking/`.

### Turning on paid plans later

Every feature that could become paid already calls `can(account, feature)` from `@syllaro/entitlements`. Today the free plan includes everything. To add a paywall, store each account's plan (e.g. from a Stripe webhook) and change `PLAN_FEATURES`. You don't need to change any feature code.

## Roadmap

- **Next:** drag-and-drop reordering, more blocks (video, tabs, process steps, labeled graphic), question banks.
- **Then:** review links with comments, SCORM 2004 / xAPI / cmi5 exports, templates, an accessibility checker.
- **Later:** a Storyline-style slide editor (triggers, layers, states), real-time co-editing, AI course drafting, localisation.

## Licence

MIT. See [LICENSE](LICENSE).
