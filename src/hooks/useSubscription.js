import { useMemo } from 'react';
import { api } from '../api/endpoints';
import { useUser } from '../context/AuthContext';
import { isActive, pick } from '../lib/format';
import { useApi } from './useApi';
/** The signed-in user's plan purchases. The newest active one is "current". */
export function useSubscription() {
  const user = useUser();
  const res = useApi(() => api.viewPlanSubscriptionDetails(user.id), [user.id]);
  const list = res.data ?? [];
  const current = useMemo(() => {
    const active = list.filter(isActive);
    return active[active.length - 1] ?? undefined;
  }, [list]);
  const durationDays = Number(pick(current, 'plan_duration')) || 0;
  const usedDays = Number(pick(current, 'progress_day')) || 0;
  return {
    ...res,
    list,
    current,
    /** The subscription row's own id is what members attach to (server spells it "subcription_id"). */
    currentId: current ? pick(current, 'id', 'subcription_id', 'subscription_id') : '',
    planName: current ? pick(current, 'plan_name', 'plan_type_name') : '',
    /** How many people the plan covers. 0 = unknown. */
    capacity: Number(pick(current, 'person_covered')) || 0,
    durationDays,
    usedDays,
    daysLeft: durationDays ? Math.max(0, durationDays - usedDays) : 0,
    expiresOn: current ? pick(current, 'plan_expire_date') : '',
    boughtOn: current ? pick(current, 'plan_purchase_date') : '',
  };
}
