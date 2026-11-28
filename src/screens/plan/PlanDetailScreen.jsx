import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { useNavigation, useRoute } from '@react-navigation/native';
import { api } from '../../api/endpoints';
import { Reveal } from '../../components/motion';
import { Button, Card, ErrorState, Loading, Row, Screen, SectionTitle } from '../../components/ui';
import { PressableScale } from '../../components/motion';
import { ENABLE_DEMO_PAYMENT } from '../../config';
import { useUser } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { errorMessage, useApi } from '../../hooks/useApi';
import { useSubscription } from '../../hooks/useSubscription';
import { confirmAction, notify } from '../../lib/dialog';
import { rupees } from '../../lib/format';
import { colors, radius, shadow, space, type } from '../../theme';
// The server counts plan_duration in DAYS (a plan bought with "12" expired after 12 days).
const TERMS = [
  { key: 'half_yearly', label: '6 months', days: '180' },
  { key: 'annual', label: '12 months', days: '365' },
];
/** Turns the check_upgrade_plan reply into a short sentence the user can act on. */
function describeSwitch(res, planName) {
  if (typeof res === 'string') return res;
  const r = res ?? {};
  const credit = Number(r.discount_amt) || 0;
  const half = Number(r.discounted_half_yearly_price) || Number(r.half_yearly_price) || 0;
  const year = Number(r.discounted_annual_plan_price) || Number(r.annual_price) || 0;
  const lines = [`You can switch to ${planName}.`];
  if (half || year) lines.push(`Price for you: ${rupees(half)} for 6 months, ${rupees(year)} for 12 months.`);
  if (credit > 0) lines.push(`Credit from your current plan: ${rupees(credit)}.`);
  return lines.join('\n');
}
export default function PlanDetail() {
  const navigation = useNavigation();
  const { id } = useRoute().params ?? {};
  const user = useUser();
  const toast = useToast();
  const plans = useApi(() => api.plans(), []);
  const sub = useSubscription();
  const [term, setTerm] = useState('annual');
  const [busy, setBusy] = useState(null);
  if (plans.loading && !plans.data) return <Loading />;
  if (plans.error) return <ErrorState message={plans.error} onRetry={plans.reload} />;
  const plan = plans.data?.find((p) => p.id === id);
  if (!plan) return <ErrorState message="This plan is no longer available." />;
  const chosen = TERMS.find((t) => t.key === term);
  const price = term === 'annual' ? plan.annual_price : plan.half_yearly_price;
  const isCurrent = !!sub.current && String(sub.current.plan_id) === String(plan.id);
  async function check() {
    setBusy('check');
    try {
      notify(
        'Plan change',
        describeSwitch(await api.checkUpgradePlan({ user_id: user.id, choosed_plan_id: plan.id }), plan.plan_name),
      );
    } catch (e) {
      notify('Plan change', errorMessage(e));
    } finally {
      setBusy(null);
    }
  }
  function buy() {
    confirmAction({
      title: ENABLE_DEMO_PAYMENT ? 'Subscribe (demo payment)' : 'Subscribe',
      message: ENABLE_DEMO_PAYMENT
        ? `${plan.plan_name} for ${chosen.label} at ${rupees(price)}.\n\nPayment is not connected yet: no money is taken, but the plan is saved on the server as a DEMO purchase.`
        : `${plan.plan_name} for ${chosen.label} at ${rupees(price)}.`,
      confirmLabel: 'Subscribe',
      onConfirm: async () => {
        setBusy('buy');
        try {
          const ref = `DEMO-${Date.now()}`;
          await api.subscribePlan({
            plan_id: plan.id,
            plan_term: term,
            plan_duration: chosen.days,
            plan_type_name: plan.plan_type_name ?? plan.plan_name,
            payment_mode: 'demo',
            transaction_id: ref,
            bank_transaction_id: ref,
            user_id: user.id,
            plan_price: String(price ?? ''),
            actual_paid: String(price ?? ''),
          });
          toast.show('Plan activated. Now add your family members.');
          navigation.replace('MyPlan');
        } catch (e) {
          notify('Could not subscribe', errorMessage(e));
        } finally {
          setBusy(null);
        }
      },
    });
  }
  return (
    <Screen>
      <Reveal>
        <Text style={type.title}>{plan.plan_name}</Text>
        <Text style={[type.small, { marginTop: 4 }]}>{plan.description}</Text>
      </Reveal>

      <SectionTitle>Choose duration</SectionTitle>
      <Reveal delay={80}>
        <View style={{ flexDirection: 'row', gap: space.md }}>
          {TERMS.map((t) => {
            const on = t.key === term;
            const p = t.key === 'annual' ? plan.annual_price : plan.half_yearly_price;
            return (
              <PressableScale
                key={t.key}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                onPress={() => setTerm(t.key)}
                style={{
                  flex: 1,
                  padding: space.lg,
                  borderRadius: radius.lg,
                  borderColor: on ? colors.primary : colors.border,
                  borderWidth: on ? 2 : 1,
                  backgroundColor: on ? colors.primarySoft : '#fff',
                  ...(on ? shadow : {}),
                }}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={type.small}>{t.label}</Text>
                  {on ? <Ionicons name="checkmark-circle" size={18} color={colors.primary} /> : null}
                </View>
                <Text style={{ fontSize: 22, fontWeight: '800', color: colors.primaryDark }}>{rupees(p)}</Text>
              </PressableScale>
            );
          })}
        </View>
      </Reveal>

      <SectionTitle>What you get</SectionTitle>
      <Reveal delay={160}>
        <Card>
          <Row label="People covered" value={plan.person_covered} />
          <Row label="Discount" value={plan.discount} />
          <Row label="Service area" value={plan.service_area} />
          <Row label="Health card" value={plan.health_card === 'yes' ? 'Included' : 'Not included'} />
        </Card>
      </Reveal>

      <Reveal delay={220}>
        <Button
          title={isCurrent ? 'This is your current plan' : `Subscribe · ${rupees(price)}`}
          onPress={buy}
          loading={busy === 'buy'}
          disabled={isCurrent}
        />
        {sub.current && !isCurrent ? (
          <Button
            title="Can I switch to this plan?"
            variant="secondary"
            onPress={check}
            loading={busy === 'check'}
            style={{ marginTop: space.md }}
          />
        ) : null}
      </Reveal>
    </Screen>
  );
}
