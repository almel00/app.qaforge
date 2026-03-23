# QAForge (React + Vite)

QAForge now has:
- A light-mode landing page (entry experience)
- The responsive QA workspace (dashboard/suites/activity/analytics)
- Supabase persistence for workspace data
- AI test case generation through OpenRouter via Supabase Edge Functions

## Run locally

```bash
npm install
npm run dev
```

## Supabase setup

1. Create a Supabase project.
2. In Supabase SQL editor, run [supabase-schema.sql](/C:/Users/WINDOWS%2010/qa-app/supabase-schema.sql).
3. Copy `.env.example` to `.env` and fill values:

```bash
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

4. Restart the dev server.

If env vars are missing, QAForge runs in local mode and uses in-memory data.

## AI generation setup

QAForge can generate test cases and steps with OpenRouter using the model:

`qwen/qwen3-next-80b-a3b-instruct:free`

Set these Supabase Edge Function secrets before using AI generation:

```bash
OPENROUTER_API_KEY=your-openrouter-api-key
OPENROUTER_MODEL=qwen/qwen3-next-80b-a3b-instruct:free
OPENROUTER_SITE_URL=http://localhost:5173
OPENROUTER_APP_NAME=QAForge
```

Deploy the edge function:

```bash
supabase functions deploy generate-test-cases
```

## Database model used

Table: `qa_workspaces`
- `name` (unique, text): workspace key (`default` is used by the app)
- `payload` (jsonb): full suites/cases/steps JSON snapshot
- `updated_at`, `created_at`

## Build

```bash
npm run build
```

## Deploy to Netlify

QAForge is a Vite SPA, so Netlify should use:

- Build command: `npm run build`
- Publish directory: `dist`

This repo now includes [netlify.toml](/C:/Users/WINDOWS%2010/qa-app/netlify.toml), which also adds the SPA redirect needed for routes like `/login` and `/accept-invite`.

Set these Netlify environment variables before deploying:

```bash
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
VITE_INVITE_BASE_URL=https://YOUR_NETLIFY_SITE.netlify.app
```

Important:

- `OPENROUTER_API_KEY` does not belong in Netlify for this app
- the OpenRouter key stays in Supabase Edge Function secrets
- Netlify only needs the public `VITE_*` browser env vars
