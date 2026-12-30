// KB configuration.
// Fill these in from the Supabase project (Settings → API).
// ONLY the publishable/anon key belongs here — never the service-role key.
// Row Level Security in Supabase is what protects the articles.
// While these are placeholders, the site runs in demo mode with bundled
// sample articles so the draft can be previewed.
window.KB_CONFIG = {
  supabaseUrl: "https://YOUR-PROJECT-REF.supabase.co",
  supabaseAnonKey: "YOUR-PUBLISHABLE-ANON-KEY"
};
