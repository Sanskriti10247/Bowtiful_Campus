// Development checks for the account form rules (src/utils/authValidation.ts)
// and the friendly Auth error text (src/utils/authMessages.ts).
// Run with: npm run test:auth-form   (uses made-up values only; nothing is sent anywhere)
import assert from 'node:assert/strict';

import { GENERIC_MESSAGE, NETWORK_MESSAGE, friendlyAuthError } from '../src/utils/authMessages.ts';
import { validateAuthForm } from '../src/utils/authValidation.ts';

const good = { fullName: 'Test Student', email: 'test.student@example.com', password: 'bowtiful8', confirmPassword: 'bowtiful8' };
let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS  ${name}`);
}
const errorsFor = (mode, changes) => validateAuthForm(mode, { ...good, ...changes }).errors;

check('valid signup form passes', () => assert.equal(validateAuthForm('signup', good).isValid, true));
check('blank signup form: every field has an error', () => {
  const e = errorsFor('signup', { fullName: '', email: '', password: '', confirmPassword: '' });
  assert.deepEqual(Object.keys(e).sort(), ['confirmPassword', 'email', 'fullName', 'password']);
});
check('name of only spaces counts as blank', () => assert.ok(errorsFor('signup', { fullName: '   ' }).fullName));
for (const bad of ['student', 'student@', '@example.com', 'student@example', 'stu dent@example.com', 'student@@example.com']) {
  check(`malformed email "${bad}" blocked`, () => assert.ok(errorsFor('signin', { email: bad }).email));
}
check('email is trimmed and lower-cased', () =>
  assert.equal(validateAuthForm('signin', { ...good, email: '  Test.Student@Example.COM ' }).cleaned.email, 'test.student@example.com'));
check('7-character signup password blocked', () => assert.ok(errorsFor('signup', { password: 'bowtif7', confirmPassword: 'bowtif7' }).password));
check('exactly 8 characters allowed', () => assert.equal(validateAuthForm('signup', { ...good, password: '12345678', confirmPassword: '12345678' }).isValid, true));
check('mismatched confirmation blocked', () => assert.ok(errorsFor('signup', { confirmPassword: 'bowtiful9' }).confirmPassword));
check('sign-in needs no name and no confirmation', () =>
  assert.equal(validateAuthForm('signin', { fullName: '', email: good.email, password: 'short', confirmPassword: '' }).isValid, true));
check('password is never trimmed or changed', () => {
  const r = validateAuthForm('signup', { ...good, password: ' spaced pw ', confirmPassword: ' spaced pw ' });
  assert.equal(r.cleaned.password, ' spaced pw ');
});
check('confirmation must match exactly (trailing space counts)', () =>
  assert.ok(errorsFor('signup', { password: 'bowtiful8', confirmPassword: 'bowtiful8 ' }).confirmPassword));

check('offline error (AuthRetryableFetchError) → network message', () =>
  assert.equal(friendlyAuthError({ name: 'AuthRetryableFetchError', status: 0, message: 'Failed to fetch' }), NETWORK_MESSAGE));
check('invalid_credentials → friendly wrong-password text', () =>
  assert.match(friendlyAuthError({ code: 'invalid_credentials', status: 400, message: 'Invalid login credentials' }), /don’t match/));
check('user_already_exists → suggest signing in', () =>
  assert.match(friendlyAuthError({ code: 'user_already_exists', status: 422 }), /already exists/));
check('HTML gateway page is never shown', () =>
  assert.equal(friendlyAuthError({ status: 502, message: '<html><body>Bad gateway</body></html>' }), GENERIC_MESSAGE));

console.log(`\n${passed} checks passed`);
