/**
 * End-to-end check of the signed-in flows through the app's own client code, using a TEST account.
 * Run: TEST_PHONE=6000000001 TEST_PASSWORD='Test@1234' npm run e2e
 * (Needs NODE_USE_ENV_PROXY=1 behind a proxy.) Skips file uploads (they need a phone's file system).
 * It changes data only for that test user: deactivates then restores one member.
 */
import { api } from '../src/api/endpoints';
import { firstRecord, isActive, pick } from '../src/lib/format';
let failed = 0;
const ok = (name, cond, extra = '') => {
  if (!cond) failed++;
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ` — ${extra}` : ''}`);
};
async function main() {
  const phone = process.env.TEST_PHONE ?? '6000000001';
  const password = process.env.TEST_PASSWORD ?? 'Test@1234';
  const login = firstRecord(await api.login({ phone, password, player_id: 'e2e' }));
  const id = pick(login, 'id');
  ok('login returns id + demo otp', id && pick(login, 'otp'), `id=${id}`);
  const verified = firstRecord(await api.loginOtpCheck({ id, otp: pick(login, 'otp') }));
  ok('otp check returns the user', pick(verified, 'id') === id);
  const profile = firstRecord(await api.profile(id));
  ok('profile loads', pick(profile, 'phone') === phone);
  const subs = await api.viewPlanSubscriptionDetails(id);
  const cur = subs.filter(isActive).pop();
  ok('has an active subscription', !!cur, pick(cur, 'plan_name'));
  const subId = pick(cur, 'id');
  ok('expiry date present', !!pick(cur, 'plan_expire_date'), pick(cur, 'plan_expire_date'));
  const members = await api.viewAllMembers(id);
  ok('member list loads', members.length > 0, `${members.length} member(s)`);
  const m = members[0];
  if (m) {
    await api.deactivateMember(m.id);
    ok('deactivate member', !isActive((await api.viewAllMembers(id)).find((x) => x.id === m.id) ?? {}));
    await api.restoreMember({ member_id: m.id, user_id: id, subcription_id: subId });
    ok('restore member', isActive((await api.viewAllMembers(id)).find((x) => x.id === m.id) ?? {}));
    ok('view_subscribed_member', (await api.viewSubscribedMembers({ subcription_id: subId, user_id: id })).length > 0);
  }
  const sw = await api.checkUpgradePlan({ user_id: id, choosed_plan_id: '2' });
  ok('check_upgrade_plan returns prices', !!sw?.annual_price);
  ok('notification count is a number', !Number.isNaN(Number(await api.notificationCount(id))));
  const tx = (await api.transactions(id)).filter((t) => String(t.user_id) === id);
  ok('transactions (filtered to this user)', Array.isArray(tx), `${tx.length} row(s)`);
  const fp = firstRecord(await api.forgotPasswordSendOtp(phone));
  ok('forgot-password reply has id + otp', pick(fp, 'id') === id && !!pick(fp, 'otp'));
}
main()
  .catch((e) => {
    failed++;
    console.log('FAIL  unexpected:', e.message);
  })
  .finally(() => process.exit(failed ? 1 : 0));
