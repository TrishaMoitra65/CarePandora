import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { api } from '../api/endpoints';
import { Reveal } from '../components/motion';
import { Card, EmptyState, ErrorState, Loading } from '../components/ui';
import { useUser } from '../context/AuthContext';
import { errorMessage } from '../hooks/useApi';
import { notify } from '../lib/dialog';
import { formatDate, pick } from '../lib/format';
import { colors, radius, space, type } from '../theme';
const PAGE = 15;
export default function Notifications() {
  const user = useUser();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [undo, setUndo] = useState(null);
  const undoTimer = useRef(undefined);
  const load = useCallback(
    async (p, replace) => {
      setLoading(true);
      setError('');
      try {
        const rows = await api.notifications({ user_id: user.id, page: p, limit: PAGE });
        setItems((prev) => (replace ? rows : [...prev, ...rows.filter((r) => !prev.some((x) => x.id === r.id))]));
        setMore(rows.length >= PAGE);
        setPage(p);
      } catch (e) {
        setError(errorMessage(e));
      } finally {
        setLoading(false);
      }
    },
    [user.id],
  );
  useEffect(() => {
    void load(1, true);
    // Opening the list marks everything as read (clears the badge on Home).
    api.readNotifications(user.id).catch(() => {});
    return () => clearTimeout(undoTimer.current);
  }, [load, user.id]);
  async function remove(n) {
    try {
      await api.deleteNotification(n.id);
      setItems((p) => p.filter((x) => x.id !== n.id));
      setUndo(n);
      clearTimeout(undoTimer.current);
      undoTimer.current = setTimeout(() => setUndo(null), 6000);
    } catch (e) {
      notify('Could not delete', errorMessage(e));
    }
  }
  async function restore() {
    if (!undo) return;
    const n = undo;
    setUndo(null);
    try {
      await api.restoreNotification(n.id);
      await load(1, true);
    } catch (e) {
      notify('Could not restore', errorMessage(e));
    }
  }
  if (loading && !items.length) return <Loading />;
  if (error && !items.length) return <ErrorState message={error} onRetry={() => load(1, true)} />;
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={items}
        keyExtractor={(n) => n.id}
        contentContainerStyle={{ padding: space.lg }}
        refreshing={loading && page === 1}
        onRefresh={() => load(1, true)}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (more && !loading) void load(page + 1, false);
        }}
        ListEmptyComponent={
          <EmptyState title="No notifications" message="Updates about your plan and members will appear here." />
        }
        renderItem={({ item: n, index }) => (
          <Reveal delay={Math.min(index, 8) * 50}>
            <Card>
              <Text style={type.heading}>{pick(n, 'title', 'notification_title', 'subject') || 'Notification'}</Text>
              <Text style={[type.body, { marginTop: 4 }]}>
                {pick(n, 'message', 'description', 'body', 'notification', 'text')}
              </Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: space.sm }}>
                <Text style={type.small}>{formatDate(pick(n, 'created', 'created_at', 'date'))}</Text>
                <Text
                  accessibilityRole="button"
                  onPress={() => remove(n)}
                  style={{ color: colors.danger, fontWeight: '600' }}
                >
                  Delete
                </Text>
              </View>
            </Card>
          </Reveal>
        )}
      />
      {undo ? (
        <View
          style={{
            position: 'absolute',
            left: space.lg,
            right: space.lg,
            bottom: space.lg,
            backgroundColor: colors.text,
            borderRadius: radius.md,
            padding: space.md,
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}
        >
          <Text style={{ color: '#fff' }}>Notification deleted</Text>
          <Pressable accessibilityRole="button" onPress={restore}>
            <Text style={{ color: '#7FE0E8', fontWeight: '700' }}>Undo</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
