// Central place for every environment-specific value.
//
// Values come from a `.env` file in the project root (copy `.env.example`).
// `react-native-dotenv` (see babel.config.js) inlines each literal `process.env.X`
// below at bundle time, so write them out in full: an alias such as `env.X` is NOT replaced.
// After editing `.env`, restart Metro with a clean cache: `npm start -- --reset-cache`.
// In Node (the `smoke` / `e2e` scripts) `process.env` is read normally; the defaults apply otherwise.

/** Base URL of the CodeIgniter REST API (ends with /api, no trailing slash). */
export const API_BASE_URL = (
  process.env.API_BASE_URL ?? 'https://dev3.jbmtpl.com/demo/carebox/carebox/api'
).replace(/\/+$/, '');

/** Root URL that uploaded files (`uploads/xxx.jpg`) are served from. */
export const FILES_BASE_URL = (
  process.env.FILES_BASE_URL ?? 'https://dev3.jbmtpl.com/demo/carebox/carebox'
).replace(/\/+$/, '');

/** Sent on every request in the `Keydata` header (value comes from the API document). */
export const API_KEY = process.env.API_KEY ?? '43564304346796';

/**
 * Real Cashfree checkout is not built yet (decided: skip for now).
 * While true, "Subscribe" records the plan with a clearly-marked DEMO payment.
 */
export const ENABLE_DEMO_PAYMENT = (process.env.ENABLE_DEMO_PAYMENT ?? 'true') === 'true';

/**
 * The demo server does not send SMS; it returns the OTP inside the login / forgot-password reply.
 * While true, the app shows that OTP on the verify screen so testing is possible.
 * Turn OFF (SHOW_DEMO_OTP=false) for any real deployment.
 */
export const SHOW_DEMO_OTP = (process.env.SHOW_DEMO_OTP ?? 'true') === 'true';

export const REQUEST_TIMEOUT_MS = 30_000;
export const UPLOAD_TIMEOUT_MS = 90_000;
