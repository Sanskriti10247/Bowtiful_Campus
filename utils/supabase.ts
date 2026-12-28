import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// Public values only: the project URL and the publishable key (never a secret/service_role key).
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;

// null when .env is missing, so screens can show a configuration message instead of crashing.
export const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          // Phones: Supabase saves its own session through AsyncStorage so sign-in survives a restart.
          // Web: the SDK's default browser storage is used.
          ...(Platform.OS !== 'web' ? { storage: AsyncStorage } : {}),
          persistSession: true,
          autoRefreshToken: true, // paused/resumed with the app state in src/app/_layout.tsx
          detectSessionInUrl: false, // no login links/redirects in this app
        },
      })
    : null;
