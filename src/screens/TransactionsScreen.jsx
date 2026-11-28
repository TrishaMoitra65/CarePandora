import React, { useMemo } from 'react';
import { FlatList, Text, View } from 'react-native';
import { api } from '../api/endpoints';
import { Reveal } from '../components/motion';
import { Avatar, Card, EmptyState, ErrorState, Loading } from '../components/ui';
import { useUser } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import { USER_TYPE_LABEL, formatDate, pick, rupees } from '../lib/format';
import { colors, space, type } from '../theme';
export default function Transactions() {
  const user = useUser();
  const tx = useApi(() => api.transactions(user.id), [user.id]);
  // The server ignores the user_id we send and returns every user's rows, so keep only ours.
  const mine = useMemo(() => (tx.data ?? []).filter((t) => String(t.user_id) === String(user.id)), [tx.data, user.id]);
  if (tx.loading && !tx.data) return <Loading />;
  if (tx.error) return <ErrorState message={tx.error} onRetry={tx.reload} />;
  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: space.lg }}
      data={mine}
      keyExtractor={(t, i) => String(t.id ?? i)}
      refreshing={tx.loading}
      onRefresh={tx.reload}
      ListEmptyComponent={
        <EmptyState
          title="No transactions yet"
          message="Discounts you use at partner clinics and shops will show up here."
        />
      }
      renderItem={({ item: t, index }) => (
        <Reveal delay={index * 60}>
          <Card>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <Avatar name={pick(t, 'service_provider_name')} path={t.service_provider_image} />
              <View style={{ flex: 1 }}>
                <Text style={type.heading}>{pick(t, 'service_provider_name') || 'Transaction'}</Text>
                <Text style={type.small}>
                  {[USER_TYPE_LABEL[pick(t, 'service_provider_type')], formatDate(pick(t, 'created_date', 'created'))]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={{ color: colors.primaryDark, fontWeight: '800', fontSize: 17 }}>
                  {rupees(t.payable_amt)}
                </Text>
                <Text style={type.small}>paid</Text>
              </View>
            </View>
            <Text style={[type.small, { marginTop: space.sm }]}>
              Bill {rupees(t.total_amt)} · You saved {t.discount_percent ?? 0}%
            </Text>
          </Card>
        </Reveal>
      )}
    />
  );
}
