import { createClient } from '@supabase/supabase-js';

// Public values only: the project URL and the publishable key (never the secret key).
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// null when .env is missing, so screens can show a readable configuration error.
export const supabase = url && key ? createClient(url, key) : null;
