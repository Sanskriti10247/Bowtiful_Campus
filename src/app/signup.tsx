import { useRef, useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextInputInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FormField from '@/components/FormField';
import PopIn from '@/components/cute/PopIn';
import SquishyPressable from '@/components/cute/SquishyPressable';
import WiggleBow from '@/components/cute/WiggleBow';
import { Bow } from '@/constants/bowtiful';
import {
  MIN_PASSWORD_LENGTH,
  validateAuthForm,
  type AuthFormErrors,
  type AuthMode,
} from '@/utils/authValidation';
import { NETWORK_MESSAGE, friendlyAuthError } from '@/utils/authMessages';
import { supabase } from '../../utils/supabase';

const CONFIG_MESSAGE = 'The account service isn’t set up. Add the Supabase URL and key to .env.';

export default function SignupScreen() {
  const router = useRouter();

  const [mode, setMode] = useState<AuthMode>('signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<AuthFormErrors>({});
  const [notice, setNotice] = useState('');
  const [authError, setAuthError] = useState('');
  const [pending, setPending] = useState(false);
  // A ref changes immediately, so a second tap in the same moment is blocked
  // even before React has re-rendered with pending = true.
  const pendingRef = useRef(false);

  const emailRef = useRef<TextInputInstance>(null);
  const passwordRef = useRef<TextInputInstance>(null);
  const confirmRef = useRef<TextInputInstance>(null);

  const isSignup = mode === 'signup';

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  // Switching modes keeps name/email but wipes anything password-related and old messages.
  const switchMode = (next: AuthMode) => {
    if (next === mode || pending) return;
    setMode(next);
    setPassword('');
    setConfirmPassword('');
    setErrors({});
    setNotice('');
    setAuthError('');
  };

  // Typing in a field clears that field's error (and the old notice).
  const clearError = (field: keyof AuthFormErrors) => {
    setNotice('');
    setAuthError('');
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async () => {
    if (pendingRef.current) return; // a request is already on its way

    const result = validateAuthForm(mode, { fullName, email, password, confirmPassword });
    setErrors(result.errors);
    setNotice('');
    setAuthError('');
    if (!result.isValid) return;

    if (!supabase) {
      setAuthError(CONFIG_MESSAGE);
      return;
    }

    Keyboard.dismiss();
    pendingRef.current = true;
    setPending(true);

    try {
      const { email: cleanEmail, password: rawPassword, fullName: cleanName } = result.cleaned;
      const { data, error } = isSignup
        ? await supabase.auth.signUp({
            email: cleanEmail,
            password: rawPassword,
            // stored by Supabase Auth as user_metadata.full_name (display only)
            options: { data: { full_name: cleanName } },
          })
        : await supabase.auth.signInWithPassword({ email: cleanEmail, password: rawPassword });

      if (error) {
        setAuthError(friendlyAuthError(error));
        return;
      }

      // A user object is not the same as being signed in: only a real session counts.
      if (!data.session) {
        setPassword('');
        setConfirmPassword('');
        if (isSignup && data.user) {
          setNotice(
            'Account created! Please confirm it from the email we sent, then sign in here. You’re still browsing as a guest.',
          );
        } else {
          setAuthError('No sign-in session was created. Please try again.');
        }
        return;
      }

      setPassword('');
      setConfirmPassword('');
      router.replace('/profile');
    } catch {
      setAuthError(NETWORK_MESSAGE);
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen options={{ title: isSignup ? 'Create account' : 'Sign in' }} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        >
          <Pressable
            onPress={goBack}
            disabled={pending}
            accessibilityRole="button"
            accessibilityLabel="Back to the shop"
            hitSlop={8}
            style={({ pressed }) => [styles.backLink, pressed && styles.pressed]}
          >
            <Text style={styles.backText}>‹ Back to the shop</Text>
          </Pressable>

          <PopIn style={styles.hero}>
            <WiggleBow size={56} />
            <Text style={styles.heroTitle}>{isSignup ? 'Join Bowtiful Campus' : 'Welcome back!'}</Text>
            <Text style={styles.heroText}>
              {isSignup
                ? 'Make an account for your cute campus finds.'
                : 'Sign in with the email you used before.'}
            </Text>
          </PopIn>

          {/* mode switch */}
          <View style={styles.switch} accessibilityRole="tablist">
            {(['signup', 'signin'] as const).map((option) => {
              const selected = mode === option;
              return (
                <Pressable
                  key={option}
                  onPress={() => switchMode(option)}
                  disabled={pending}
                  accessibilityRole="tab"
                  accessibilityState={{ selected, disabled: pending }}
                  accessibilityLabel={option === 'signup' ? 'Create account' : 'Sign in'}
                  style={[styles.switchOption, selected && styles.switchOptionSelected]}
                >
                  <Text style={[styles.switchText, selected && styles.switchTextSelected]}>
                    {option === 'signup' ? 'Create account' : 'Sign in'}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.card}>
            {isSignup && (
              <FormField
                label="Full name"
                editable={!pending}
                value={fullName}
                onChangeText={(text) => {
                  setFullName(text);
                  clearError('fullName');
                }}
                error={errors.fullName}
                placeholder="Your name"
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                onSubmitEditing={() => emailRef.current?.focus()}
                submitBehavior="submit"
              />
            )}

            <FormField
              ref={emailRef}
              label="Email"
              editable={!pending}
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                clearError('email');
              }}
              error={errors.email}
              placeholder="name@college.edu"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              submitBehavior="submit"
            />

            <FormField
              ref={passwordRef}
              label="Password"
              editable={!pending}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                clearError('password');
              }}
              error={errors.password}
              placeholder={isSignup ? `At least ${MIN_PASSWORD_LENGTH} characters` : 'Your password'}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              textContentType={isSignup ? 'newPassword' : 'password'}
              returnKeyType={isSignup ? 'next' : 'done'}
              onSubmitEditing={() => (isSignup ? confirmRef.current?.focus() : handleSubmit())}
              submitBehavior={isSignup ? 'submit' : 'blurAndSubmit'}
            />

            {isSignup && (
              <FormField
                ref={confirmRef}
                label="Confirm password"
                editable={!pending}
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  clearError('confirmPassword');
                }}
                error={errors.confirmPassword}
                placeholder="Type it again"
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />
            )}

            {!!authError && (
              <View style={styles.authError} accessibilityLiveRegion="polite" accessibilityRole="alert">
                <Text style={styles.authErrorText}>{authError}</Text>
              </View>
            )}

            {!!notice && (
              <View style={styles.notice} accessibilityLiveRegion="polite" accessibilityRole="alert">
                <Text style={styles.noticeText}>{notice}</Text>
              </View>
            )}

            <SquishyPressable
              style={[styles.submit, pending && styles.submitPending]}
              onPress={handleSubmit}
              disabled={pending}
              accessibilityRole="button"
              accessibilityLabel={isSignup ? 'Create account' : 'Sign in'}
              accessibilityState={{ disabled: pending, busy: pending }}
            >
              {pending ? (
                <View style={styles.pendingRow}>
                  <ActivityIndicator color="#FFFFFF" />
                  <Text style={styles.submitText}>
                    {isSignup ? 'Creating your account…' : 'Signing you in…'}
                  </Text>
                </View>
              ) : (
                <Text style={styles.submitText}>{isSignup ? 'Create account 🎀' : 'Sign in 🎀'}</Text>
              )}
            </SquishyPressable>
          </View>

          <Pressable
            onPress={() => switchMode(isSignup ? 'signin' : 'signup')}
            disabled={pending}
            accessibilityRole="button"
            hitSlop={8}
            style={({ pressed }) => [styles.switchLink, pressed && styles.pressed]}
          >
            <Text style={styles.switchLinkText}>
              {isSignup ? 'Already have an account? ' : 'New here? '}
              <Text style={styles.switchLinkStrong}>{isSignup ? 'Sign in' : 'Create one'}</Text>
            </Text>
          </Pressable>

          <Text style={styles.guestNote}>You can keep browsing and filling your bag without an account.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Bow.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  pressed: {
    opacity: 0.6,
  },
  backLink: {
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  backText: {
    fontSize: 15,
    fontWeight: '700',
    color: Bow.red,
  },

  // HERO
  hero: {
    alignItems: 'center',
    marginBottom: 18,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: Bow.ink,
    marginTop: 6,
  },
  heroText: {
    fontSize: 14,
    color: Bow.inkSoft,
    marginTop: 4,
    textAlign: 'center',
  },

  // MODE SWITCH
  switch: {
    flexDirection: 'row',
    backgroundColor: Bow.blush,
    borderRadius: 999,
    padding: 4,
    marginBottom: 16,
  },
  switchOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 999,
    alignItems: 'center',
  },
  switchOptionSelected: {
    backgroundColor: Bow.red,
  },
  switchText: {
    fontSize: 14,
    fontWeight: '800',
    color: Bow.inkSoft,
  },
  switchTextSelected: {
    color: '#FFFFFF',
  },

  // FORM CARD
  card: {
    backgroundColor: Bow.card,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: Bow.border,
    padding: 18,
  },
  notice: {
    backgroundColor: Bow.mint,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  noticeText: {
    fontSize: 14,
    color: Bow.ink,
    lineHeight: 20,
  },
  submit: {
    backgroundColor: Bow.red,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  submitPending: {
    opacity: 0.85,
  },
  pendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  authError: {
    backgroundColor: Bow.blush,
    borderWidth: 2,
    borderColor: Bow.red,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  authErrorText: {
    fontSize: 14,
    fontWeight: '600',
    color: Bow.red,
    lineHeight: 20,
  },
  submitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },

  switchLink: {
    alignSelf: 'center',
    marginTop: 18,
  },
  switchLinkText: {
    fontSize: 14,
    color: Bow.inkSoft,
  },
  switchLinkStrong: {
    color: Bow.red,
    fontWeight: '800',
  },
  guestNote: {
    fontSize: 12,
    color: Bow.inkSoft,
    textAlign: 'center',
    marginTop: 10,
  },
});
