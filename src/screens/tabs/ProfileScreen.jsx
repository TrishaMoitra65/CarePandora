import React, { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../../api/endpoints';
import { pickImage } from '../../components/ImageField';
import { PressableScale, Reveal } from '../../components/motion';
import { Avatar, Button, Card, Screen } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { errorMessage, useApi } from '../../hooks/useApi';
import { useToast } from '../../context/ToastContext';
import { confirmAction, notify } from '../../lib/dialog';
import { pick } from '../../lib/format';
import { callNumber } from '../../lib/phone';
import { colors, gradients, space, type } from '../../theme';
function MenuRow({ icon, label, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
        paddingVertical: 14,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Ionicons name={icon} size={22} color={colors.primary} />
      <Text style={[type.body, { flex: 1 }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}
export default function Profile() {
  const navigation = useNavigation();
  const { user, refreshUser, signOut } = useAuth();
  const insets = useSafeAreaInsets();
  const care = useApi(() => api.customerCare(), []);
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  useFocusEffect(
    useCallback(() => {
      void refreshUser();
    }, []),
  ); // eslint-disable-line react-hooks/exhaustive-deps
  async function changePhoto() {
    const file = await pickImage();
    if (!file || !user) return;
    setBusy(true);
    try {
      await api.updateUserImage({ user_id: user.id, image: file });
      await refreshUser();
      toast.show('Profile photo updated');
    } catch (e) {
      notify('Could not update the photo', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Screen padded={false} onRefresh={() => void refreshUser()} refreshing={false}>
      <LinearGradient
        colors={gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          alignItems: 'center',
          paddingTop: insets.top + 20,
          paddingBottom: 48,
          borderBottomLeftRadius: 32,
          borderBottomRightRadius: 32,
        }}
      >
        <Reveal>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
            onPress={changePhoto}
            disabled={busy}
          >
            <View style={{ padding: 4, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.35)' }}>
              <Avatar name={user?.name} path={user?.image} size={92} />
            </View>
            <View
              style={{
                position: 'absolute',
                right: 0,
                bottom: 2,
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: '#fff',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name={busy ? 'cloud-upload' : 'camera'} size={16} color={colors.primary} />
            </View>
          </PressableScale>
        </Reveal>
        <Reveal delay={100}>
          <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', marginTop: space.md, textAlign: 'center' }}>
            {user?.name}
          </Text>
          <Text style={{ color: 'rgba(255,255,255,0.85)', marginTop: 2, textAlign: 'center' }}>
            {[user?.phone, user?.email].filter(Boolean).join(' · ')}
          </Text>
        </Reveal>
      </LinearGradient>

      <View style={{ padding: space.lg, marginTop: -24 }}>
        <Reveal delay={160} y={20}>
          <Card style={{ paddingVertical: space.xs }}>
            <MenuRow icon="create-outline" label="Edit profile" onPress={() => navigation.navigate('EditProfile')} />
            <MenuRow icon="shield-checkmark-outline" label="My plan" onPress={() => navigation.navigate('MyPlan')} />
            <MenuRow icon="receipt-outline" label="Transaction history" onPress={() => navigation.navigate('Transactions')} />
            <MenuRow icon="notifications-outline" label="Notifications" onPress={() => navigation.navigate('Notifications')} />
            {care.data ? (
              <MenuRow
                icon="call-outline"
                label={`Customer care · ${pick(care.data, 'phone')}`}
                onPress={() => callNumber(pick(care.data, 'phone'))}
              />
            ) : null}
          </Card>
        </Reveal>
        <Reveal delay={240}>
          <Button
            title="Sign out"
            variant="danger"
            onPress={() =>
              confirmAction({
                title: 'Sign out?',
                confirmLabel: 'Sign out',
                destructive: true,
                onConfirm: () => void signOut(),
              })
            }
            style={{ marginTop: space.md }}
          />
        </Reveal>
      </View>
    </Screen>
  );
}
