# dopple-ws

The Dopple company website. Built with [Astro](https://astro.build), hosted on Cloudflare Workers (static assets), with demo requests and email sign-ups stored in Cloudflare D1.

## Run it locally

```sh
npm install
npm run dev       # http://localhost:4321 (pages only; the forms won't save)
npm run preview   # builds, then runs the full site with the forms on http://localhost:8787
```

## Where to edit

| What | File |
| --- | --- |
| Site name, description, the "Request a demo" button, analytics token | `src/config.ts` |
| Navigation links | `NAV` in `src/config.ts` |
| Home page | `src/pages/index.astro` |
| Home page headline animation (the self-editing sentence) | `src/components/HeroEdit.astro` |
| Dictation page | `src/pages/dictation.astro` |
| Boardroom page | `src/pages/boardroom.astro` |
| About page | `src/pages/about.astro` |
| Demo request form | `src/pages/demo/index.astro` |
| Product examples (Slack before/after, meeting excerpt) | `src/components/DictationExample.astro`, `src/components/BoardroomExample.astro` |
| Colours, fonts, spacing | `src/styles/global.css` (colours come from the app's Edge Calm palette) |
| Favicon and link-preview image | `public/favicon.svg`, `public/og.png` |
| Form handling | `worker/index.ts` |

## How the copy is put together

Every page follows the same pattern:

- **StoryBrand.** The visitor is the hero and Dopple is the guide. The home page runs: headline, the problem, why Dopple can be trusted with it (zero edit rate), a three-step plan, the products, who it's for, and a closing call to action.
- **The Power of Pull.** Pages open with what the visitor is already trying to get done (stop losing time to the keyboard, stop checking meeting notes), not with features.
- **Nudge.** There's one default action, "Request a demo", with the same label everywhere. The form asks for three things and makes the rest optional. A smaller ask (email updates) sits in the footer for people who aren't ready.
- **Seth Godin.** Plain words, short sentences, and a clear statement of who Dopple is for and who it isn't for.

## Forms and where submissions go

The site is static except for two form handlers in `worker/index.ts`:

- `POST /api/demo` saves demo requests to the `demo_requests` table.
- `POST /api/updates` saves footer sign-ups to the `subscribers` table.

Both tables live in a D1 database called `dopple-leads`. Wrangler creates it on the first deploy, and the Worker creates the tables on the first submission. To read submissions, go to the Cloudflare dashboard → **Storage & databases → D1 → dopple-leads → Console** and run:

```sql
SELECT * FROM demo_requests ORDER BY created_at DESC;
SELECT * FROM subscribers ORDER BY created_at DESC;
```

## Deploy on Cloudflare

One-time setup, about two minutes:

1. In the Cloudflare dashboard go to **Workers & Pages → Create application → Import a repository**, and connect GitHub if asked.
2. Pick `toby-gardner-ai/dopple-ws`.
3. Keep the project name as **dopple-ws** (it must match `name` in `wrangler.jsonc`).
4. Build command: `npm run build`. Deploy command: `npx wrangler deploy`.
5. Select **Deploy**.

After that, every push to `main` deploys automatically, and pushes to other branches get their own preview URL. The site lives at https://dopple-ws.yukipukibear.workers.dev.

If the first build fails on the database step, create a D1 database named `dopple-leads` in the dashboard, add its ID to `wrangler.jsonc` as `"database_id"`, and push again.

### Making changes

Changes go through pull requests, not straight to `main`:

1. Each change is made on its own branch, and a pull request is opened against `main`.
2. Cloudflare builds the branch and comments a preview link on the pull request. (This needs **Builds for non-production branches** turned on under the Worker's **Settings → Builds**.)
3. Check the preview. When it looks right, merge the pull request.
4. Merging to `main` deploys to the live site.

If Cloudflare doesn't react to a push, check that its GitHub app can access this repository: GitHub → **Settings → Applications → Cloudflare Workers and Pages → Configure**.

### Later

- **Domain.** Buy one in **Domain Registration**, then open the Worker → **Settings → Domains & Routes → Add → Custom domain**. Update `site` in `astro.config.mjs`.
- **Email forwarding** (e.g. hello@yourdomain): once the domain is on Cloudflare, turn on **Email Routing** for it.
- **Analytics.** Go to **Analytics & Logs → Web Analytics → Add a site**, copy the token into `analyticsToken` in `src/config.ts`, and push.
