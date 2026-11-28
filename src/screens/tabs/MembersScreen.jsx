import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { api } from '../../api/endpoints';
import { ProgressBar, Reveal } from '../../components/motion';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Loading,
  Screen,
  SectionTitle,
} from '../../components/ui';
import { useUser } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { errorMessage, useApi } from '../../hooks/useApi';
import { useSubscription } from '../../hooks/useSubscription';
import { confirmAction, notify } from '../../lib/dialog';
import { isActive, pick } from '../../lib/format';
import { colors, space, type } from '../../theme';
export default function Members() {
  const navigation = useNavigation();
  const user = useUser();
  const toast = useToast();
  const sub = useSubscription();
  const members = useApi(() => api.viewAllMembers(user.id), [user.id]);
  const [busyId, setBusyId] = useState(null);
  useFocusEffect(
    useCallback(() => {
      void members.reload();
      void sub.reload();
    }, []),
  ); // eslint-disable-line react-hooks/exhaustive-deps
  if ((members.loading && !members.data) || (sub.loading && !sub.data)) return <Loading label="Loading members…" />;
  if (members.error) return <ErrorState message={members.error} onRetry={members.reload} />;
  const all = members.data ?? [];
  const active = all.filter(isActive);
  const inactive = all.filter((m) => !isActive(m));
  const full = sub.capacity > 0 && active.length >= sub.capacity;
  async function run(id, fn, okMsg) {
    setBusyId(id);
    try {
      await fn();
      if (okMsg) toast.show(okMsg);
      await members.reload();
    } catch (e) {
      notify('That did not work', errorMessage(e));
    } finally {
      setBusyId(null);
    }
  }
  const deactivate = (m) =>
    confirmAction({
      title: `Deactivate ${pick(m, 'user_name', 'name')}?`,
      message: 'They will stop being covered by your plan. You can add them back later.',
      confirmLabel: 'Deactivate',
      destructive: true,
      onConfirm: () => run(m.id, () => api.deactivateMember(m.id), 'Member deactivated'),
    });
  const restore = (m) =>
    run(
      m.id,
      () =>
        api.restoreMember({
          member_id: m.id,
          user_id: user.id,
          subcription_id: pick(m, 'subcription_id') || sub.currentId,
        }),
      'Member added back to your plan',
    );
  const deactivateAll = () =>
    confirmAction({
      title: 'Deactivate all members?',
      message: `This removes all ${active.length} active members from your plan. You can add each one back later.`,
      confirmLabel: 'Deactivate all',
      destructive: true,
      onConfirm: () => run('all', () => api.deactivateAllMembers(user.id), 'All members deactivated'),
    });
  const open = (m) => navigation.navigate('MemberDetail', { id: m.id, data: JSON.stringify(m) });
  const renderMember = (m, i) => (
    <Reveal key={m.id} delay={i * 60}>
      <Card onPress={() => open(m)}>
        <View style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
          <Avatar name={pick(m, 'user_name', 'name')} path={m.image} />
          <View style={{ flex: 1 }}>
            <Text style={type.heading}>{pick(m, 'user_name', 'name')}</Text>
            <Text style={type.small}>{[pick(m, 'auto_gen_id'), m.phone].filter(Boolean).join(' · ')}</Text>
          </View>
          <Badge text={isActive(m) ? 'Active' : 'Inactive'} tone={isActive(m) ? 'success' : 'neutral'} />
        </View>
        <View style={{ marginTop: space.md }}>
          {isActive(m) ? (
            <Button title="Deactivate" variant="danger" loading={busyId === m.id} onPress={() => deactivate(m)} />
          ) : (
            <Button
              title="Add back to plan"
              variant="secondary"
              loading={busyId === m.id}
              onPress={() => restore(m)}
              disabled={full}
            />
          )}
        </View>
      </Card>
    </Reveal>
  );
  if (!sub.current && all.length === 0) {
    return (
      <EmptyState
        title="No plan yet"
        message="Buy a health plan first, then add the family members you want covered."
        actionLabel="See plans"
        onAction={() => navigation.navigate('Plans')}
      />
    );
  }
  return (
    <Screen
      refreshing={members.loading}
      onRefresh={() => {
        void members.reload();
        void sub.reload();
      }}
    >
      <Reveal>
        <Card
          onPress={() => navigation.navigate('MyPlan')}
          style={{ backgroundColor: colors.primarySoft, borderColor: colors.primarySoft }}
        >
          <Text style={type.small}>Current plan</Text>
          <Text style={type.heading}>{sub.planName || 'No active plan'}</Text>
          {sub.capacity ? (
            <View style={{ marginTop: space.md }}>
              <ProgressBar value={active.length / sub.capacity} />
              <Text style={[type.small, { marginTop: 6 }]}>
                {active.length} of {sub.capacity} people added
              </Text>
            </View>
          ) : (
            <Text style={type.small}>{active.length} active member(s)</Text>
          )}
        </Card>
      </Reveal>

      <Button title="Add a member" onPress={() => navigation.navigate('AddMember')} disabled={!sub.currentId || full} />
      {!sub.currentId ? (
        <Text style={[type.small, { marginTop: 6 }]}>Your plan has ended. Subscribe again to add members.</Text>
      ) : null}
      {full ? (
        <Text style={[type.small, { marginTop: 6 }]}>Your plan is full. Deactivate someone to add a new member.</Text>
      ) : null}

      {all.length === 0 ? (
        <EmptyState title="No members yet" message="Add the people you want covered by your plan." />
      ) : null}

      {active.length > 0 ? (
        <>
          <SectionTitle
            right={
              <Text onPress={deactivateAll} style={{ color: colors.danger, fontWeight: '700' }}>
                Deactivate all
              </Text>
            }
          >
            {`Active (${active.length})`}
          </SectionTitle>
          {active.map(renderMember)}
        </>
      ) : null}
      {inactive.length > 0 ? (
        <>
          <SectionTitle>{`Inactive (${inactive.length})`}</SectionTitle>
          {inactive.map(renderMember)}
        </>
      ) : null}
    </Screen>
  );
}
