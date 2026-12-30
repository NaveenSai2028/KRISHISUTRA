import { createClient } from "@supabase/supabase-js";

// Note: Supabase publishable keys (sb_publishable_...) are safe for frontend/client use.
// Env vars take priority when provided (e.g., Vercel/Netlify/.env.local).
const DEFAULT_SUPABASE_URL = "https://szfmktgjwrtqmyknvphg.supabase.co";
const DEFAULT_SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_WMfuuLFWPaP12efjkeDESw_WXeO9ovn";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL;
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || DEFAULT_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: false,
      },
    })
  : null;
