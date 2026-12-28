// Display helpers for the profile screen. Display only: never use these values for permissions.
// user_metadata (like full_name) can be edited by the user themselves, so it is not trusted.

type UserLike = {
  email?: string | null;
  created_at?: string | null;
  user_metadata?: Record<string, unknown> | null;
};

export type ProfileDisplay = {
  name: string;
  email: string;
  initials: string;
  joined: string;
  hasName: boolean;
};

export const NAME_FALLBACK = 'Campus shopper';
export const DATE_FALLBACK = 'Not available';

function cleanName(value: unknown): string {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
}

function initialsFrom(name: string, email: string): string {
  if (name) {
    const letters = name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => Array.from(word)[0] ?? '')
      .join('');
    if (letters) return letters.toUpperCase();
  }
  const first = Array.from(email)[0];
  return first ? first.toUpperCase() : '🎀';
}

function formatJoined(createdAt: string | null | undefined): string {
  if (!createdAt) return DATE_FALLBACK;
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return DATE_FALLBACK;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function toProfileDisplay(user: UserLike): ProfileDisplay {
  const name = cleanName(user.user_metadata?.full_name);
  const email = user.email ?? '';
  return {
    name: name || NAME_FALLBACK,
    email: email || 'No email on this account',
    initials: initialsFrom(name, email),
    joined: formatJoined(user.created_at),
    hasName: name.length > 0,
  };
}
