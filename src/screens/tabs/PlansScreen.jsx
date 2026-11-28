import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { useNavigation } from '@react-navigation/native';
import { api } from '../../api/endpoints';
import { Reveal } from '../../components/motion';
import { Badge, Button, Card, EmptyState, ErrorState, Loading, Screen } from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { useSubscription } from '../../hooks/useSubscription';
import { formatDate, rupees } from '../../lib/format';
import { colors, space, type } from '../../theme';
const ACCENTS = ['#0E7C86', '#6B4FBB', '#C26A12'];
export default function Plans() {
  const navigation = useNavigation();
  const plans = useApi(() => api.plans(), []);
  const sub = useSubscription();
  if (plans.loading && !plans.data) return <Loading label="Loading plans…" />;
  if (plans.error) return <ErrorState message={plans.error} onRetry={plans.reload} />;
  if (!plans.data?.length)
    return <EmptyState title="No plans yet" message="Plans will appear here once they are published." />;
  return (
    <Screen
      refreshing={plans.loading}
      onRefresh={() => {
        void plans.reload();
        void sub.reload();
      }}
    >
      {sub.current ? (
        <Reveal>
          <Card
            onPress={() => navigation.navigate('MyPlan')}
            style={{ backgroundColor: colors.successSoft, borderColor: colors.successSoft }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Ionicons name="shield-checkmark" size={28} color={colors.success} />
              <View style={{ flex: 1 }}>
                <Text style={type.heading}>Your plan: {sub.planName}</Text>
                <Text style={type.small}>
                  {sub.expiresOn ? `Valid till ${formatDate(sub.expiresOn)}` : 'Active'} · tap to view
                </Text>
              </View>
            </View>
          </Card>
        </Reveal>
      ) : null}
      {plans.data.map((p, i) => {
        const accent = ACCENTS[i % ACCENTS.length];
        return (
          <Reveal key={p.id} delay={80 + i * 90}>
            <Card style={{ borderTopWidth: 4, borderTopColor: accent }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={type.heading}>{p.plan_name}</Text>
                {p.health_card === 'yes' ? <Badge text="Health card" tone="success" /> : null}
              </View>
              <Text style={[type.small, { marginTop: 2 }]}>{p.description}</Text>
              <View style={{ flexDirection: 'row', gap: space.xl, marginTop: space.lg }}>
                <View>
                  <Text style={type.small}>6 months</Text>
                  <Text style={{ fontSize: 22, fontWeight: '800', color: accent }}>{rupees(p.half_yearly_price)}</Text>
                </View>
                <View>
                  <Text style={type.small}>12 months</Text>
                  <Text style={{ fontSize: 22, fontWeight: '800', color: accent }}>{rupees(p.annual_price)}</Text>
                </View>
                <View>
                  <Text style={type.small}>People</Text>
                  <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text }}>{p.person_covered}</Text>
                </View>
              </View>
              <Text style={[type.small, { marginTop: space.sm }]}>
                Discount {p.discount} · {p.service_area}
              </Text>
              <Button
                title="View plan"
                onPress={() => navigation.navigate('PlanDetail', { id: p.id })}
                style={{ marginTop: space.md }}
              />
            </Card>
          </Reveal>
        );
      })}
    </Screen>
  );
}
