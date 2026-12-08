import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Which Postgres schema holds this app's tables:
//   'public'          -> the client's own Supabase project (supabase/schema.sql)
//   'restaurant_pos'  -> the shared Omicra demo database
export const SCHEMA = import.meta.env.VITE_SUPABASE_SCHEMA || 'public';

// Time zone used for a paid bill's hour / day / date (Dashboard + Order History).
export const TIME_ZONE =
    import.meta.env.VITE_RESTAURANT_TIME_ZONE ||
    (typeof Intl !== 'undefined' && Intl.DateTimeFormat().resolvedOptions().timeZone) ||
    'Asia/Kolkata';

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Copy .env.example to .env and fill them in.');
}

export const supabase = createClient(supabaseUrl || 'http://localhost', supabaseAnonKey || 'missing-key', {
    db: { schema: SCHEMA },
    auth: { persistSession: true, autoRefreshToken: true },
});
