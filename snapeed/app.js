const SUPABASE_URL = 'https://nlhwuwfoldiftltwygzz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_gSro1h1_4kUHMZ7DpHnjjw_4JMKT8D6';

if (typeof supabase !== 'undefined') {
  window.supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} else {
  console.error('Supabase library not loaded.');
}