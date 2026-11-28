// Each validator returns an error message, or '' when the value is fine.
// Messages say how to fix the problem, never blame the user.
export const required = (label) => (v) => (v.trim() ? '' : `Enter ${label}.`);
export const phone = (v) =>
  /^[6-9]\d{9}$/.test(v.trim()) ? '' : 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.';
export const optionalPhone = (v) => (v.trim() === '' ? '' : phone(v));
export const email = (v) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email like name@example.com.';
export const optionalEmail = (v) => (v.trim() === '' ? '' : email(v));
export const pincode = (v) => (/^\d{6}$/.test(v.trim()) ? '' : 'Enter a 6-digit pincode.');
export const password = (v) => (v.length >= 6 ? '' : 'Use at least 6 characters.');
export const otp = (v) => (/^\d{4,6}$/.test(v.trim()) ? '' : 'Enter the 4 to 6 digit OTP.');
export const dob = (v) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.trim())) return 'Enter date as YYYY-MM-DD, e.g. 1995-08-21.';
  const d = new Date(v);
  if (Number.isNaN(d.getTime()) || d > new Date()) return 'Enter a valid date of birth in the past.';
  return '';
};
export const confirmPassword = (other) => (v) => (v === other ? '' : 'Passwords do not match.');
/** Runs all rules, returns only the fields that have an error. */
export function validate(values, rules) {
  const errors = {};
  for (const key of Object.keys(rules)) {
    const msg = rules[key]?.(String(values[key] ?? '')) ?? '';
    if (msg) errors[key] = msg;
  }
  return errors;
}
