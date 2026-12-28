// Turns Supabase Auth errors into short, friendly text.
// Only the error's code/name/status/message are read; tokens and passwords never pass through here.

type AuthErrorLike = {
  name?: string;
  code?: string;
  status?: number;
  message?: string;
};

export const NETWORK_MESSAGE = 'Couldn’t reach the account service. Check your connection and try again.';
export const GENERIC_MESSAGE = 'Something went wrong with your account request. Please try again.';

const BY_CODE: Record<string, string> = {
  invalid_credentials: 'That email and password don’t match an account.',
  user_already_exists: 'An account with this email already exists. Try signing in instead.',
  email_exists: 'An account with this email already exists. Try signing in instead.',
  email_address_invalid: 'That email address can’t be used. Please try another one.',
  weak_password: 'That password is too weak. Try a longer one with a mix of characters.',
  email_not_confirmed: 'Please confirm your email first, then sign in.',
  over_request_rate_limit: 'Too many tries. Please wait a minute and try again.',
  over_email_send_rate_limit: 'Too many tries. Please wait a minute and try again.',
  signup_disabled: 'New accounts are switched off right now.',
};

// supabase-js reports "no connection" as AuthRetryableFetchError (status 0) instead of throwing.
export function isNetworkAuthError(error: AuthErrorLike): boolean {
  return error.name === 'AuthRetryableFetchError' || error.status === 0;
}

export function friendlyAuthError(error: AuthErrorLike): string {
  if (isNetworkAuthError(error)) return NETWORK_MESSAGE;

  if (error.code && BY_CODE[error.code]) return BY_CODE[error.code];

  const message = error.message ?? '';
  // Never show raw HTML from a gateway, or very long server text.
  if (!message || /<[^>]+>/.test(message) || message.length > 160) return GENERIC_MESSAGE;
  return message;
}
