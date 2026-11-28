import React, { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, SafeAreaView, Text, TextInput, View } from 'react-native';
import { colors, radius, space, type } from '../theme';
/** A labelled field that opens a searchable list. Used for gender, state, city. */
export function SelectField({
  label,
  value,
  options,
  onChange,
  placeholder = 'Select',
  loading,
  error,
  disabled,
  searchable = true,
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const selected = options.find((o) => o.value === value);
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = needle
      ? options.filter((o) => (o.label + ' ' + (o.sub ?? '')).toLowerCase().includes(needle))
      : options;
    return list.slice(0, 300); // city lists can be huge; search narrows them
  }, [options, q]);
  return (
    <View style={{ marginBottom: space.md }}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 6 }}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        disabled={disabled}
        onPress={() => {
          setQ('');
          setOpen(true);
        }}
        style={{
          minHeight: 48,
          borderWidth: 1,
          borderColor: error ? colors.danger : colors.border,
          borderRadius: radius.md,
          backgroundColor: disabled ? '#EEF2F4' : '#fff',
          paddingHorizontal: space.md,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Text style={{ fontSize: 16, color: selected ? colors.text : '#98A6AF', flex: 1 }} numberOfLines={1}>
          {selected?.label ?? (value || placeholder)}
        </Text>
        {loading ? <ActivityIndicator color={colors.primary} /> : <Text style={{ color: colors.muted }}>▾</Text>}
      </Pressable>
      {error ? <Text style={{ color: colors.danger, fontSize: 13, marginTop: 4 }}>{error}</Text> : null}

      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }}>
          <View
            style={{ padding: space.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
          >
            <Text style={type.heading}>{label}</Text>
            <Pressable accessibilityRole="button" onPress={() => setOpen(false)} hitSlop={12}>
              <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '600' }}>Close</Text>
            </Pressable>
          </View>
          {searchable && options.length > 8 ? (
            <TextInput
              autoFocus
              value={q}
              onChangeText={setQ}
              placeholder={`Search ${label.toLowerCase()}`}
              accessibilityLabel={`Search ${label}`}
              style={{
                marginHorizontal: space.lg,
                marginBottom: space.sm,
                minHeight: 46,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: radius.md,
                backgroundColor: '#fff',
                paddingHorizontal: space.md,
                fontSize: 16,
              }}
            />
          ) : null}
          <FlatList
            data={shown}
            keyExtractor={(o, i) => o.value + i}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={[type.small, { padding: space.xl, textAlign: 'center' }]}>
                No match. Try another spelling.
              </Text>
            }
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  onChange(item.value, item);
                  setOpen(false);
                }}
                style={{
                  paddingVertical: 14,
                  paddingHorizontal: space.lg,
                  backgroundColor: item.value === value ? colors.primarySoft : '#fff',
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                }}
              >
                <Text style={type.body}>{item.label}</Text>
                {item.sub ? <Text style={type.small}>{item.sub}</Text> : null}
              </Pressable>
            )}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}
