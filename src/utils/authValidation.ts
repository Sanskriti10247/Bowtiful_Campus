// Form rules for the account screen. Pure functions: no network, no storage, no logging.
// Validation only decides whether a form is worth sending. It is NOT authentication.

export type AuthMode = 'signup' | 'signin';

export type AuthFormValues = {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type AuthFormErrors = Partial<Record<keyof AuthFormValues, string>>;

export const MIN_PASSWORD_LENGTH = 8;

// "something@something.something" with no spaces: reasonable, not a full RFC check.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Valid form conditions
//   signup: name (trimmed) not empty, email valid, password ≥ 8 chars, confirm === password
//   signin: email valid, password not empty (no length rule: existing accounts may predate it)
export function validateAuthForm(mode: AuthMode, values: AuthFormValues) {
  const fullName = values.fullName.trim();
  const email = values.email.trim().toLowerCase();
  // Passwords are used exactly as typed: never trimmed or changed.
  const { password, confirmPassword } = values;

  const errors: AuthFormErrors = {};

  if (mode === 'signup' && !fullName) {
    errors.fullName = 'Please enter your full name.';
  }

  if (!email) {
    errors.email = 'Please enter your email.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'That email doesn’t look right (example: name@college.edu).';
  }

  if (!password) {
    errors.password = 'Please enter your password.';
  } else if (mode === 'signup' && password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (mode === 'signup') {
    if (!confirmPassword) {
      errors.confirmPassword = 'Please type your password again.';
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Passwords don’t match.';
    }
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
    // cleaned values to send later (password untouched)
    cleaned: { fullName, email, password },
  };
}
