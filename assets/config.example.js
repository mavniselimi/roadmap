// ==================================================================
// Roadmap DAG Viewer — collaborative board configuration (EXAMPLE)
// ==================================================================
//
// How to use:
//   1) Open assets/config.js (it ships with empty values).
//   2) Fill in the two values below from your Supabase project:
//        Supabase Dashboard → Project Settings → Data API
//          - "Project URL"                → supabaseUrl
//        Supabase Dashboard → Project Settings → API Keys
//          - "anon" / "public" key        → supabaseAnonKey
//   3) Commit assets/config.js so Cloudflare Pages serves it.
//
// SECURITY NOTES — read once:
//   * The anon/public key is DESIGNED to be shipped to browsers.
//     Committing it in config.js is expected and OK.
//   * NEVER put the "service_role" key (or any secret key) in this
//     file or anywhere else in frontend code. service_role bypasses
//     Row Level Security completely.
//   * This board has NO authentication — a deliberate product choice
//     for a small private two-person project. Anyone who has the
//     public board URL (and therefore this URL + anon key) could in
//     theory read or modify board progress. Accepted trade-off; do
//     not "fix" it by adding an auth system.
//
// If config.js is missing or left empty, the site still works as a
// plain static roadmap viewer ("Offline roadmap mode") — only the
// collaborative progress layer is disabled.

window.ROADMAP_CONFIG = {
  supabaseUrl: "https://YOUR-PROJECT-REF.supabase.co",
  supabaseAnonKey: "YOUR-SUPABASE-ANON-PUBLIC-KEY"
};
