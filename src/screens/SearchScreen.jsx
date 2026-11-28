import React, { useEffect, useState } from 'react';
import { FlatList, View } from 'react-native';
import { api } from '../api/endpoints';
import { ProviderCard } from '../components/ProviderCard';
import { EmptyState, Loading, TextField } from '../components/ui';
import { errorMessage } from '../hooks/useApi';
import { colors, space } from '../theme';
export default function Search() {
  const [q, setQ] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) {
      setResults(null);
      setError('');
      return;
    }
    let cancelled = false;
    const t = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const r = await api.search(term);
        if (!cancelled) setResults(r);
      } catch (e) {
        if (!cancelled) setError(errorMessage(e));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 350); // wait for the user to stop typing
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q]);
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ padding: space.lg, paddingBottom: 0 }}>
        <TextField
          label="Search"
          value={q}
          onChangeText={setQ}
          autoFocus
          placeholder="Doctor, speciality, shop, city…"
          returnKeyType="search"
        />
      </View>
      {loading ? (
        <Loading label="Searching…" />
      ) : error ? (
        <EmptyState title="Search did not work" message={error} />
      ) : results === null ? (
        <EmptyState title="Search care providers" message="Type at least 2 letters." />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ padding: space.lg, paddingTop: 0 }}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <EmptyState title={`No results for “${q.trim()}”`} message="Check the spelling or try a shorter word." />
          }
          renderItem={({ item, index }) => <ProviderCard p={item} index={index} />}
        />
      )}
    </View>
  );
}
