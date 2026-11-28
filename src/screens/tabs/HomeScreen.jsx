import React, { useCallback } from 'react';
import { FlatList, Image, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import LinearGradient from 'react-native-linear-gradient';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../../api/endpoints';
import { Pop, PressableScale, Reveal, Skeleton } from '../../components/motion';
import { Button, Card, Screen, SectionTitle } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import { useSubscription } from '../../hooks/useSubscription';
import { formatDate, imageUrl, pick, rupees } from '../../lib/format';
import { callNumber } from '../../lib/phone';
import { colors, gradients, radius, shadow, space, type } from '../../theme';
const CATEGORIES = [
  { label: 'Doctors', type: 'doctor', icon: 'medical', tint: '#0E7C86', bg: '#E3F3F4' },
  { label: 'Medical shops', type: 'medical_shop', icon: 'bag-add', tint: '#C26A12', bg: '#FDEBD6' },
  { label: 'Nursing homes', type: 'nursing_home', icon: 'bed', tint: '#6B4FBB', bg: '#ECE6FA' },
  { label: 'Diagnostic centres', type: 'diagnostic_center', icon: 'flask', tint: '#1D6FB8', bg: '#E1EEFA' },
];
export default function Home() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const slides = useApi(() => api.sliders(), []);
  const plans = useApi(() => api.plans(), []);
  const care = useApi(() => api.customerCare(), []);
  const unread = useApi(() => api.notificationCount(user.id), [user?.id]);
  const sub = useSubscription();
  const [slide, setSlide] = React.useState(0);
  useFocusEffect(
    useCallback(() => {
      void unread.reload();
      void sub.reload();
    }, []),
  ); // eslint-disable-line react-hooks/exhaustive-deps
  const slideW = Math.min(width, 720) - space.lg * 2;
  const count = Number(unread.data ?? 0) || 0;
  const firstName = (user?.name ?? 'there').split(' ')[0];
  return (
    <Screen
      padded={false}
      refreshing={false}
      onRefresh={() => {
        void slides.reload();
        void plans.reload();
        void care.reload();
        void unread.reload();
        void sub.reload();
      }}
    >
      <LinearGradient
        colors={gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          paddingTop: insets.top + 16,
          paddingBottom: 64,
          paddingHorizontal: space.lg,
          borderBottomLeftRadius: 32,
          borderBottomRightRadius: 32,
        }}
      >
        <Reveal>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14 }}>Welcome back</Text>
              <Text style={{ color: '#fff', fontSize: 26, fontWeight: '800', letterSpacing: -0.4 }} numberOfLines={1}>
                Hi, {firstName}
              </Text>
            </View>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`Notifications, ${count} unread`}
              onPress={() => navigation.navigate('Notifications')}
              hitSlop={10}
            >
              <View
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: 23,
                  backgroundColor: 'rgba(255,255,255,0.18)',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="notifications" size={22} color="#fff" />
              </View>
              {count > 0 ? (
                <Pop trigger={count} style={{ position: 'absolute', top: -2, right: -2 }}>
                  <View
                    style={{
                      backgroundColor: colors.accent,
                      minWidth: 20,
                      height: 20,
                      borderRadius: 10,
                      alignItems: 'center',
                      justifyContent: 'center',
                      paddingHorizontal: 5,
                      borderWidth: 2,
                      borderColor: '#0E7C86',
                    }}
                  >
                    <Text style={{ color: '#fff', fontSize: 11, fontWeight: '800' }}>{count > 99 ? '99+' : count}</Text>
                  </View>
                </Pop>
              ) : null}
            </PressableScale>
          </View>
        </Reveal>

        {sub.current ? (
          <Reveal delay={120}>
            <PressableScale
              onPress={() => navigation.navigate('MyPlan')}
              accessibilityRole="button"
              style={{
                marginTop: space.lg,
                backgroundColor: 'rgba(255,255,255,0.16)',
                borderRadius: radius.lg,
                padding: space.md,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <Ionicons name="shield-checkmark" size={28} color="#fff" />
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>{sub.planName}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13 }}>
                  {sub.expiresOn ? `Active till ${formatDate(sub.expiresOn)}` : 'Active'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#fff" />
            </PressableScale>
          </Reveal>
        ) : null}
      </LinearGradient>

      <View style={{ paddingHorizontal: space.lg, marginTop: -30 }}>
        <Reveal delay={160}>
          <PressableScale
            accessibilityRole="search"
            onPress={() => navigation.navigate('Search')}
            style={{
              minHeight: 54,
              borderRadius: radius.lg,
              backgroundColor: '#fff',
              paddingHorizontal: space.lg,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              ...shadow,
            }}
          >
            <Ionicons name="search" size={20} color={colors.primary} />
            <Text style={{ color: colors.muted, fontSize: 16 }}>Search doctors, shops, hospitals</Text>
          </PressableScale>
        </Reveal>

        {slides.loading && !slides.data ? (
          <Skeleton height={slideW * 0.5} r={radius.lg} style={{ marginTop: space.lg }} />
        ) : slides.data && slides.data.length > 0 ? (
          <Reveal delay={220}>
            <FlatList
              style={{ marginTop: space.lg }}
              data={slides.data}
              horizontal
              snapToInterval={slideW + space.md}
              decelerationRate="fast"
              showsHorizontalScrollIndicator={false}
              keyExtractor={(s) => s.id}
              onScroll={(e) => setSlide(Math.round(e.nativeEvent.contentOffset.x / (slideW + space.md)))}
              scrollEventThrottle={64}
              renderItem={({ item }) => (
                <Image
                  source={{ uri: imageUrl(item.image) }}
                  accessibilityLabel="Promotion"
                  style={{
                    width: slideW,
                    height: slideW * 0.5,
                    borderRadius: radius.lg,
                    marginRight: space.md,
                    backgroundColor: colors.border,
                  }}
                  resizeMode="cover"
                />
              )}
            />
            {slides.data.length > 1 ? (
              <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: space.sm }}>
                {slides.data.map((s, i) => (
                  <View
                    key={s.id}
                    style={{
                      width: i === slide ? 18 : 6,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: i === slide ? colors.primary : colors.border,
                    }}
                  />
                ))}
              </View>
            ) : null}
          </Reveal>
        ) : null}

        <SectionTitle>Find care</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.type} delay={260 + i * 70} style={{ flexBasis: '47%', flexGrow: 1 }}>
              <PressableScale
                accessibilityRole="button"
                onPress={() => navigation.navigate('Providers', { type: c.type })}
                style={{ backgroundColor: '#fff', borderRadius: radius.lg, padding: space.lg, gap: 10, ...shadow }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 14,
                    backgroundColor: c.bg,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons name={c.icon} size={22} color={c.tint} />
                </View>
                <Text style={[type.body, { fontWeight: '600' }]}>{c.label}</Text>
              </PressableScale>
            </Reveal>
          ))}
        </View>

        <SectionTitle
          right={
            <Text onPress={() => navigation.navigate('Plans')} style={{ color: colors.primary, fontWeight: '700' }}>
              See all
            </Text>
          }
        >
          Health plans
        </SectionTitle>
        {(plans.data ?? []).map((p, i) => (
          <Reveal key={p.id} delay={120 + i * 80}>
            <Card onPress={() => navigation.navigate('PlanDetail', { id: p.id })}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: 14,
                    backgroundColor: colors.primarySoft,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Ionicons
                    name={Number(p.person_covered) > 1 ? 'people' : 'person'}
                    size={22}
                    color={colors.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={type.heading}>{p.plan_name}</Text>
                  <Text style={type.small}>{p.description}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={type.small}>from</Text>
                  <Text style={{ color: colors.primaryDark, fontWeight: '800', fontSize: 16 }}>
                    {rupees(
                      Math.min(...[p.half_yearly_price, p.annual_price].map(Number).filter((n) => !Number.isNaN(n))),
                    )}
                  </Text>
                </View>
              </View>
            </Card>
          </Reveal>
        ))}

        {care.data ? (
          <Reveal delay={200}>
            <Card style={{ backgroundColor: colors.primarySoft, borderColor: colors.primarySoft }}>
              <Text style={type.heading}>Need help?</Text>
              <Text style={type.small}>Our customer care team is happy to help.</Text>
              <Button
                title={`Call ${pick(care.data, 'phone')}`}
                onPress={() => callNumber(pick(care.data, 'phone'))}
                style={{ marginTop: space.md }}
              />
            </Card>
          </Reveal>
        ) : null}
      </View>
    </Screen>
  );
}
