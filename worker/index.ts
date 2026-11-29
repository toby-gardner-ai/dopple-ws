// Handles the two forms on the site. Every other request is a static file
// served by Cloudflare before this code runs (see "run_worker_first" in wrangler.jsonc).
//
//   POST /api/demo     the "Request a demo" form  → demo_requests table
//   POST /api/updates  the footer email sign-up   → subscribers table
//
// To see submissions: Cloudflare dashboard → Storage & databases → D1 → dopple-leads → Console,
// then run:  SELECT * FROM demo_requests ORDER BY created_at DESC;

interface Env {
  ASSETS: Fetcher;
  DB?: D1Database;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS demo_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    company TEXT NOT NULL,
    team_size TEXT,
    interest TEXT,
    tricky_words TEXT,
    country TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS subscribers (
    email TEXT PRIMARY KEY,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    country TEXT
  )`,
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INTERESTS = new Set(['both', 'dictation', 'boardroom']);

let schemaReady: Promise<unknown> | null = null;

function ensureSchema(db: D1Database) {
  schemaReady ??= db.batch(SCHEMA.map((sql) => db.prepare(sql))).catch((err) => {
    schemaReady = null;
    throw err;
  });
  return schemaReady;
}

function field(form: FormData, name: string, max: number): string {
  const value = form.get(name);
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function redirect(request: Request, path: string): Response {
  return Response.redirect(new URL(path, request.url).toString(), 303);
}

async function readForm(request: Request): Promise<FormData | null> {
  const type = request.headers.get('content-type') ?? '';
  if (!type.includes('application/x-www-form-urlencoded') && !type.includes('multipart/form-data')) return null;
  try {
    return await request.formData();
  } catch {
    return null;
  }
}

async function handleDemo(request: Request, env: Env): Promise<Response> {
  const form = await readForm(request);
  if (!form) return redirect(request, '/demo/?error=missing');

  // Bots fill in the hidden "website" field; people never see it.
  if (field(form, 'website', 200)) return redirect(request, '/demo/thanks/');

  const name = field(form, 'name', 200);
  const email = field(form, 'email', 254).toLowerCase();
  const company = field(form, 'company', 200);
  if (!name || !email || !company) return redirect(request, '/demo/?error=missing');
  if (!EMAIL.test(email)) return redirect(request, '/demo/?error=email');

  const interest = field(form, 'interest', 20);
  const country = (request.cf?.country as string | undefined) ?? null;

  if (!env.DB) {
    console.error('D1 binding "DB" is missing; demo request not saved');
    return redirect(request, '/demo/?error=server');
  }

  try {
    await ensureSchema(env.DB);
    await env.DB.prepare(
      `INSERT INTO demo_requests (name, email, company, team_size, interest, tricky_words, country)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    )
      .bind(
        name,
        email,
        company,
        field(form, 'team_size', 40) || null,
        INTERESTS.has(interest) ? interest : 'both',
        field(form, 'tricky_words', 2000) || null,
        country,
      )
      .run();
  } catch (err) {
    console.error('Saving demo request failed', err);
    return redirect(request, '/demo/?error=server');
  }

  console.log(`New demo request from ${company}`);
  return redirect(request, '/demo/thanks/');
}

async function handleUpdates(request: Request, env: Env): Promise<Response> {
  const form = await readForm(request);
  if (!form) return redirect(request, '/subscribed/?error=1');
  if (field(form, 'website', 200)) return redirect(request, '/subscribed/');

  const email = field(form, 'email', 254).toLowerCase();
  if (!EMAIL.test(email) || !env.DB) return redirect(request, '/subscribed/?error=1');

  try {
    await ensureSchema(env.DB);
    await env.DB.prepare('INSERT OR IGNORE INTO subscribers (email, country) VALUES (?, ?)')
      .bind(email, (request.cf?.country as string | undefined) ?? null)
      .run();
  } catch (err) {
    console.error('Saving subscriber failed', err);
    return redirect(request, '/subscribed/?error=1');
  }
  return redirect(request, '/subscribed/');
}

export default {
  async fetch(request, env): Promise<Response> {
    const { pathname } = new URL(request.url);
    const route = pathname.replace(/\/+$/, '');

    if (route === '/api/demo' || route === '/api/updates') {
      if (request.method !== 'POST') {
        return new Response('Use POST.', { status: 405, headers: { Allow: 'POST' } });
      }
      return route === '/api/demo' ? handleDemo(request, env) : handleUpdates(request, env);
    }

    if (pathname.startsWith('/api/')) {
      return new Response('Not found.', { status: 404 });
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
