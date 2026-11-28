import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { api } from '../../api/endpoints';
import { ProviderCard } from '../../components/ProviderCard';
import { EmptyState, ErrorState, Loading, TextField } from '../../components/ui';
import { useApi } from '../../hooks/useApi';
import { colors, radius, space } from '../../theme';
const TABS = [
  { type: 'doctor', label: 'Doctors' },
  { type: 'medical_shop', label: 'Medical shops' },
  { type: 'nursing_home', label: 'Nursing homes' },
  { type: 'diagnostic_center', label: 'Diagnostic' },
];
export default function Providers() {
  const params = useRoute().params ?? {};
  const [active, setActive] = useState(TABS.some((t) => t.type === params.type) ? params.type : 'doctor');
  const [filter, setFilter] = useState('');
  // Home links here with ?type=…; follow it when it changes.
  React.useEffect(() => {
    if (params.type && TABS.some((t) => t.type === params.type)) setActive(params.type);
  }, [params.type]);
  const list = useApi(() => (active === 'doctor' ? api.doctors() : api.serviceProviders(active)), [active]);
  const shown = useMemo(() => {
    const n = filter.trim().toLowerCase();
    if (!n) return list.data ?? [];
    return (list.data ?? []).filter((p) =>
      [p.name, p.specialist, p.city, p.address].filter(Boolean).join(' ').toLowerCase().includes(n),
    );
  }, [list.data, filter]);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flexDirection: 'row', padding: space.md, gap: 8, flexWrap: 'wrap' }}>
        {TABS.map((t) => {
          const on = t.type === active;
          return (
            <Pressable
              key={t.type}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => setActive(t.type)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: radius.pill,
                backgroundColor: on ? colors.primary : '#fff',
                borderWidth: 1,
                borderColor: on ? colors.primary : colors.border,
              }}
            >
              <Text style={{ color: on ? '#fff' : colors.text, fontWeight: '600' }}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ paddingHorizontal: space.lg }}>
        <TextField
          label="Filter this list"
          value={filter}
          onChangeText={setFilter}
          placeholder="Name, speciality or city"
        />
      </View>
      {list.loading && !list.data ? (
        <Loading />
      ) : list.error ? (
        <ErrorState message={list.error} onRetry={list.reload} />
      ) : (
        <FlatList
          data={shown}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ padding: space.lg, paddingTop: 0 }}
          refreshing={list.loading}
          onRefresh={list.reload}
          ListEmptyComponent={
            <EmptyState
              title="Nothing found"
              message={filter ? 'Try a different word, or clear the filter.' : 'No listings here yet.'}
            />
          }
          renderItem={({ item, index }) => <ProviderCard p={item} index={index} />}
        />
      )}
    </View>
  );
}
