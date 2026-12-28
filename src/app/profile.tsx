import { useCallback, useRef, useState } from 'react';
import { Stack, useFocusEffect, useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PopIn from '@/components/cute/PopIn';
import SquishyPressable from '@/components/cute/SquishyPressable';
import { Bow } from '@/constants/bowtiful';
import { useCart } from '@/context/CartContext';
import { isNetworkAuthError } from '@/utils/authMessages';
import { toProfileDisplay, type ProfileDisplay } from '@/utils/profileDisplay';
import { supabase } from '../../utils/supabase';

type ProfileState =
  | { status: 'loading' } // checking; shows no private details
  | { status: 'config' } // .env missing
  | { status: 'expired' } // session rejected by the server
  | { status: 'offline' } // couldn't reach Supabase
  | { status: 'ready'; profile: ProfileDisplay };

export default function ProfileScreen() {
  const router = useRouter();
  const [state, setState] = useState<ProfileState>(
    supabase ? { status: 'loading' } : { status: 'config' },
  );
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState('');
  const { clearCart } = useCart();

  // Each check gets a number; only the newest check on a focused screen may update the state,
  // so a late reply can't change a screen that was left or re-checked meanwhile.
  const latestCheck = useRef(0);
  const focused = useRef(false);

  const runCheck = useCallback(async () => {
    const client = supabase;
    if (!client) return;
    const id = ++latestCheck.current;
    const stillWanted = () => focused.current && latestCheck.current === id;

    try {
      // 1. Is there a session on this device at all?
      const { data: sessionData, error: sessionError } = await client.auth.getSession();
      if (!stillWanted()) return;
      if (sessionError) {
        setState({ status: isNetworkAuthError(sessionError) ? 'offline' : 'expired' });
        return;
      }
      if (!sessionData.session) {
        // Guest: go to the form instead of showing an empty profile.
        router.replace('/signup');
        return;
      }

      // 2. Ask the server who this session really belongs to.
      const { data: userData, error: userError } = await client.auth.getUser();
      if (!stillWanted()) return;
      if (userError || !userData.user) {
        setState({ status: userError && isNetworkAuthError(userError) ? 'offline' : 'expired' });
        return;
      }

      setState({ status: 'ready', profile: toProfileDisplay(userData.user) });
    } catch {
      if (stillWanted()) setState({ status: 'offline' });
    }
  }, [router]);

  // Runs every time this screen comes into focus: first open, Back, or a deep link.
  // A session that ended elsewhere is noticed before anything private is shown again.
  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      runCheck();
      return () => {
        focused.current = false;
        latestCheck.current += 1; // cancel any check still running
        // Forget the details, so returning starts from "Checking…" again.
        setState(supabase ? { status: 'loading' } : { status: 'config' });
      };
    }, [runCheck]),
  );

  const signOut = async () => {
    const client = supabase;
    if (!client || signingOut) return;
    setSigningOut(true);
    setSignOutError('');
    try {
      // 'local' signs out this device only. The SDK deletes the saved session first,
      // then asks the server to revoke it (that request may fail offline; this device is still signed out).
      await client.auth.signOut({ scope: 'local' }).catch(() => undefined);
      // Only claim success if the session is really gone from this device.
      const { data } = await client.auth.getSession();
      if (data.session) {
        setSignOutError('Couldn’t sign you out. Please try again.');
        return;
      }
      clearCart(); // the next person on this phone shouldn't see the previous bag
      setState({ status: 'loading' });
      router.replace('/signup');
    } catch {
      setSignOutError('Couldn’t sign you out. Please try again.');
    } finally {
      setSigningOut(false);
    }
  };

  const retry = () => {
    setState({ status: 'loading' }); // old details are never kept on screen
    runCheck();
  };

  const goHome = () => router.dismissTo('/');

  if (state.status !== 'ready') {
    return (
      <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
        <Stack.Screen options={{ title: 'Profile' }} />
        <View style={styles.center}>
          {state.status === 'loading' && (
            <>
              <ActivityIndicator size="large" color={Bow.red} />
              <Text style={styles.stateText}>Checking your account…</Text>
            </>
          )}

          {state.status === 'config' && (
            <>
              <Text style={styles.stateEmoji}>🔧</Text>
              <Text style={styles.stateTitle}>Accounts aren’t set up</Text>
              <Text style={styles.stateText}>
                Add the Supabase URL and publishable key to .env, then restart the app.
              </Text>
              <ActionButton label="Back to the shop" onPress={goHome} />
            </>
          )}

          {state.status === 'expired' && (
            <>
              <Text style={styles.stateEmoji}>⏰</Text>
              <Text style={styles.stateTitle}>Please sign in again</Text>
              <Text style={styles.stateText}>Your session has ended or is no longer valid.</Text>
              <ActionButton label="Sign in" onPress={() => router.replace('/signup')} />
              <ActionButton label="Back to the shop" onPress={goHome} secondary />
            </>
          )}

          {state.status === 'offline' && (
            <>
              <Text style={styles.stateEmoji}>☁️</Text>
              <Text style={styles.stateTitle}>Couldn’t load your profile</Text>
              <Text style={styles.stateText}>Check your connection and try again.</Text>
              <ActionButton label="Retry" onPress={retry} />
              <ActionButton label="Back to the shop" onPress={goHome} secondary />
            </>
          )}
        </View>
      </SafeAreaView>
    );
  }

  const { profile } = state;

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: 'Profile' }} />
      <View style={styles.content}>
        <PopIn style={styles.card}>
          <View style={styles.avatar} accessibilityLabel={`Initials ${profile.initials}`}>
            <Text style={styles.avatarText}>{profile.initials}</Text>
          </View>
          <Text style={styles.name} accessibilityLabel={`Name: ${profile.name}`}>
            {profile.name}
          </Text>
          <Text style={styles.email} accessibilityLabel={`Email: ${profile.email}`}>
            {profile.email}
          </Text>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Member since</Text>
            <Text style={styles.detailValue} accessibilityLabel={`Member since ${profile.joined}`}>
              {profile.joined}
            </Text>
          </View>
          {!profile.hasName && (
            <Text style={styles.hint}>No name was saved with this account.</Text>
          )}
        </PopIn>

        <ActionButton label="Back to the shop" onPress={goHome} />

        {!!signOutError && (
          <Text
            style={styles.signOutError}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
          >
            {signOutError}
          </Text>
        )}
        <SquishyPressable
          style={[styles.button, styles.buttonSecondary, signingOut && styles.buttonBusy]}
          onPress={signOut}
          disabled={signingOut}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          accessibilityState={{ disabled: signingOut, busy: signingOut }}
        >
          {signingOut ? (
            <ActivityIndicator color={Bow.red} />
          ) : (
            <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Sign out</Text>
          )}
        </SquishyPressable>
        <Text style={styles.hint}>Signing out also empties your bag on this device.</Text>
      </View>
    </SafeAreaView>
  );
}

function ActionButton({
  label,
  onPress,
  secondary = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
}) {
  return (
    <SquishyPressable
      style={[styles.button, secondary && styles.buttonSecondary]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={[styles.buttonText, secondary && styles.buttonTextSecondary]}>{label}</Text>
    </SquishyPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Bow.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 28,
  },
  stateEmoji: {
    fontSize: 56,
    marginBottom: 8,
  },
  stateTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: Bow.ink,
    textAlign: 'center',
  },
  stateText: {
    fontSize: 15,
    color: Bow.inkSoft,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  card: {
    backgroundColor: Bow.card,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: Bow.border,
    padding: 24,
    alignItems: 'center',
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Bow.pink,
    borderWidth: 3,
    borderColor: Bow.pinkDeep,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '900',
    color: Bow.red,
  },
  name: {
    fontSize: 22,
    fontWeight: '900',
    color: Bow.ink,
    textAlign: 'center',
  },
  email: {
    fontSize: 15,
    color: Bow.inkSoft,
    marginTop: 4,
    textAlign: 'center',
  },
  divider: {
    alignSelf: 'stretch',
    height: 2,
    backgroundColor: Bow.blush,
    marginVertical: 18,
  },
  detailRow: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: Bow.inkSoft,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '800',
    color: Bow.ink,
  },
  hint: {
    alignSelf: 'stretch',
    fontSize: 12,
    color: Bow.inkSoft,
    marginTop: 10,
  },
  button: {
    backgroundColor: Bow.red,
    borderRadius: 999,
    paddingHorizontal: 24,
    paddingVertical: 13,
    marginTop: 16,
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  buttonSecondary: {
    backgroundColor: Bow.blush,
    borderWidth: 2,
    borderColor: Bow.pink,
    marginTop: 10,
  },
  buttonBusy: {
    opacity: 0.7,
  },
  signOutError: {
    marginTop: 14,
    fontSize: 14,
    fontWeight: '700',
    color: Bow.red,
    textAlign: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },
  buttonTextSecondary: {
    color: Bow.red,
  },
});
