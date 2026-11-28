/**
 * Read-only check of the live API through the app's own client code.
 * Run: npm run smoke        (creates no data: no register / subscribe / upload calls)
 */
import { api } from '../src/api/endpoints';
import { ApiError } from '../src/api/client';
const len = (r) => (Array.isArray(r) && r.length ? null : 'expected a non-empty list');
const checks = [
  ['state', () => api.states(), len],
  ['getcity (BIHAR)', () => api.cities('BIHAR'), len],
  ['get_plan', () => api.plans(), len],
  ['get_slider', () => api.sliders(), len],
  ['view_doctor', () => api.doctors(), len],
  ['view_service_provider (medical_shop)', () => api.serviceProviders('medical_shop'), len],
  ['common_search', () => api.search('a'), len],
  ['get_customer_care_no', () => api.customerCare(), (r) => (r?.phone ? null : 'no phone')],
  ['count_notification (id 0)', () => api.notificationCount('0'), (r) => (r === '0' || r === 0 ? null : `got ${r}`)],
  [
    'view_all_member (id 0) -> empty list',
    () => api.viewAllMembers('0'),
    (r) => (Array.isArray(r) && r.length === 0 ? null : 'expected empty list'),
  ],
];
async function main() {
  let failed = 0;
  for (const [name, run, assert] of checks) {
    try {
      const r = await run();
      const problem = assert(r);
      if (problem) throw new Error(problem);
      console.log(`PASS  ${name}`);
    } catch (e) {
      failed++;
      console.log(`FAIL  ${name}: ${e instanceof ApiError ? `[${e.kind}] ` : ''}${e.message}`);
    }
  }
  // Bad login must be a clean "server" error, not a crash.
  try {
    await api.login({ phone: '0000000000', password: 'x', player_id: 'smoke' });
    failed++;
    console.log('FAIL  bad login should be rejected');
  } catch (e) {
    const ok = e instanceof ApiError && e.kind === 'server';
    if (!ok) failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  bad login rejected -> "${e.message}"`);
  }
  process.exit(failed ? 1 : 0);
}
void main();
