// ============================================================================
// js/supabase.js
// Initializes a single shared Supabase client used across every page.
// Loaded via CDN in each HTML file BEFORE this script:
//   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
// ============================================================================

// ⚠️ REPLACE THESE TWO VALUES with your own project's values.
// Find them in your Supabase dashboard → Settings → API
// Only ever use the "anon public" key here — never the service_role secret key.

const SUPABASE_URL = 'https://mrlcwwfujyupmyupacib.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_kI744zfVFAHkSIhZ8igD-Q_wrxgz_9m';

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Small helper so every page can show the same "not configured yet" message
// instead of a confusing blank screen if someone forgets to fill in the keys above.
function isSupabaseConfigured() {
  return !SUPABASE_URL.includes('your-project-id') && !SUPABASE_ANON_KEY.includes('your-anon-public-key');
}

if (!isSupabaseConfigured()) {
  console.warn(
    '%cAurelia setup needed', 'font-weight:bold;color:#C9A24B;',
    '\nAdd your Supabase URL and anon key in js/supabase.js before this app will work.'
  );
}
