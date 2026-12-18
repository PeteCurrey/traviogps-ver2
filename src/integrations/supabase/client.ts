import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';

/**
 * Whether the Supabase connection details reached this build at all.
 *
 * Read this before touching `supabase` anywhere a missing database should
 * degrade rather than fail — a sitemap, a cached catalogue, a health check.
 */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

/** Thrown on first use of `supabase` when the environment is missing its keys. */
export class SupabaseNotConfiguredError extends Error {
  constructor() {
    super(
      'Supabase is not configured: NEXT_PUBLIC_SUPABASE_URL and ' +
        'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must both be set. On Vercel, add ' +
        'them under Settings -> Environment Variables and redeploy.'
    );
    this.name = 'SupabaseNotConfiguredError';
  }
}

let cached: SupabaseClient<Database> | null = null;

function getClient(): SupabaseClient<Database> {
  if (cached) return cached;
  if (!isSupabaseConfigured) throw new SupabaseNotConfiguredError();

  cached = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    },
  });
  return cached;
}

/**
 * The app's single Supabase client, built on first use rather than on import.
 *
 * It used to be created at module scope with `createClient(URL || '', KEY || '')`,
 * and supabase-js throws "supabaseUrl is required." on an empty URL. Because
 * nineteen modules import this one, that throw happened while the module was
 * being instantiated — before any of our own code ran — so a deploy without the
 * environment variables failed the production build outright, with a stack
 * pointing at whichever route Next happened to collect first (`/sitemap.xml`)
 * rather than at the missing configuration. `fetchCatalog().catch()` in the
 * sitemap could not help: there is nothing to catch when the import itself is
 * what fails.
 *
 * Deferring construction moves the failure to the first actual query, where a
 * caller's try/catch can see it and the message names the two variables.
 */
export const supabase = new Proxy({} as SupabaseClient<Database>, {
  get(_target, prop) {
    const client = getClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === 'function' ? value.bind(client) : value;
  },
  has(_target, prop) {
    return prop in getClient();
  },
  getPrototypeOf() {
    return Object.getPrototypeOf(getClient());
  },
});
