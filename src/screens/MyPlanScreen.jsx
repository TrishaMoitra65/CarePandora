import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { useNavigation } from '@react-navigation/native';
import { api } from '../api/endpoints';
import { ProgressBar, Reveal } from '../components/motion';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Loading,
  Row,
  Screen,
  SectionTitle,
} from '../components/ui';
import { useUser } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import { useSubscription } from '../hooks/useSubscription';
import { formatDate, isActive, pick, rupees } from '../lib/format';
import { colors, space, type } from '../theme';
export default function MyPlan() {
  const navigation = useNavigation();
  const user = useUser();
  const sub = useSubscription();
  const members = useApi(
    () => api.viewSubscribedMembers({ subcription_id: sub.currentId, user_id: user.id }),
    [sub.currentId],
    !!sub.currentId,
  );
  if (sub.loading && !sub.data) return <Loading />;
  if (sub.error) return <ErrorState message={sub.error} onRetry={sub.reload} />;
  if (!sub.list.length) {
    return (
      <EmptyState
        title="No plan yet"
        message="You have not bought a plan."
        actionLabel="See plans"
        onAction={() => navigation.navigate('MainTabs', { screen: 'Plans' })}
      />
    );
  }
  const active = (members.data ?? []).filter(isActive);
  return (
    <Screen
      refreshing={sub.loading}
      onRefresh={() => {
        void sub.reload();
        void members.reload();
      }}
    >
      {sub.list.map((s, i) => {
        const days = Number(pick(s, 'plan_duration')) || 0;
        const used = Number(pick(s, 'progress_day')) || 0;
        const on = isActive(s);
        return (
          <Reveal key={s.id} delay={i * 80}>
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={type.heading}>{pick(s, 'plan_name', 'plan_type_name') || 'Health plan'}</Text>
                <Badge text={on ? 'Active' : 'Ended'} tone={on ? 'success' : 'neutral'} />
              </View>
              {on && days ? (
                <View style={{ marginTop: space.md }}>
                  <ProgressBar value={used / days} />
                  <Text style={[type.small, { marginTop: 6 }]}>
                    {Math.max(0, days - used)} of {days} days left
                  </Text>
                </View>
              ) : null}
              <View style={{ height: space.sm }} />
              <Row label="Bought on" value={formatDate(pick(s, 'plan_purchase_date'))} />
              <Row label="Expires on" value={formatDate(pick(s, 'plan_expire_date'))} />
              <Row label="People covered" value={pick(s, 'person_covered')} />
              <Row
                label="Paid"
                value={pick(s, 'actual_paid', 'plan_price') ? rupees(pick(s, 'actual_paid', 'plan_price')) : ''}
              />
              <Row label="Payment" value={pick(s, 'payment_mode')} />
              <Row label="Reference" value={pick(s, 'transaction_id')} />
            </Card>
          </Reveal>
        );
      })}

      <SectionTitle>{`Members on this plan${sub.capacity ? ` (${active.length}/${sub.capacity})` : ''}`}</SectionTitle>
      {members.loading ? <Loading /> : null}
      {active.map((m, i) => (
        <Reveal key={m.id} delay={i * 60}>
          <Card
            onPress={() => navigation.navigate('MemberDetail', { id: m.id, data: JSON.stringify(m) })}
          >
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <Avatar name={pick(m, 'user_name', 'name')} path={m.image} />
              <View style={{ flex: 1 }}>
                <Text style={type.heading}>{pick(m, 'user_name', 'name')}</Text>
                <Text style={type.small}>{[pick(m, 'auto_gen_id'), m.phone].filter(Boolean).join(' · ')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </View>
          </Card>
        </Reveal>
      ))}
      {!members.loading && !active.length ? <Text style={type.small}>No members added yet.</Text> : null}
      <Button
        title="Manage members"
        variant="secondary"
        onPress={() => navigation.navigate('MainTabs', { screen: 'Members' })}
        style={{ marginTop: space.md }}
      />
    </Screen>
  );
}
