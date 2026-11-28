import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Pressable, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { colors, radius } from '../theme';
// Native driver is not available on web.
const native = Platform.OS !== 'web';
/** Respect the phone's "reduce motion" setting: animations collapse to instant. */
let reduceMotion = false;
AccessibilityInfo.isReduceMotionEnabled?.()
  .then((v) => (reduceMotion = !!v))
  .catch(() => {});
AccessibilityInfo.addEventListener?.('reduceMotionChanged', (v) => (reduceMotion = !!v));
/** Fades + slides content up on mount. Use `delay` (ms) to stagger list items. */
export function Reveal({ children, delay = 0, y = 14, style }) {
  const v = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  useEffect(() => {
    if (reduceMotion) return;
    Animated.timing(v, {
      toValue: 1,
      duration: 420,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: native,
    }).start();
  }, [v, delay]);
  return (
    <Animated.View
      style={[
        { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [y, 0] }) }] },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}
/** Press feedback: springs down slightly while held. */
export function PressableScale({ children, style, scaleTo = 0.97, ...rest }) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (value) => {
    if (reduceMotion) return;
    Animated.spring(s, { toValue: value, speed: 40, bounciness: 6, useNativeDriver: native }).start();
  };
  return (
    <Pressable
      {...rest}
      onPressIn={(e) => {
        to(scaleTo);
        rest.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        to(1);
        rest.onPressOut?.(e);
      }}
    >
      <Animated.View style={[{ transform: [{ scale: s }] }, style]}>{children}</Animated.View>
    </Pressable>
  );
}
/** Grey placeholder block that gently pulses while data loads. */
export function Skeleton({ width = '100%', height = 16, r = 8, style }) {
  const v = useRef(new Animated.Value(0.55)).current;
  useEffect(() => {
    if (reduceMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: native }),
        Animated.timing(v, {
          toValue: 0.55,
          duration: 800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: native,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  return <Animated.View style={[{ width, height, borderRadius: r, backgroundColor: '#DDE6EB', opacity: v }, style]} />;
}
/** A card-shaped skeleton row, used by lists while loading. */
export function SkeletonCards({ count = 3 }) {
  return (
    <View style={{ padding: 16 }} accessibilityLabel="Loading" accessible>
      {Array.from({ length: count }).map((_, i) => (
        <View
          key={i}
          style={{
            backgroundColor: '#fff',
            borderRadius: radius.lg,
            padding: 16,
            marginBottom: 12,
            flexDirection: 'row',
            gap: 12,
          }}
        >
          <Skeleton width={52} height={52} r={26} />
          <View style={{ flex: 1, gap: 8 }}>
            <Skeleton width="60%" height={16} />
            <Skeleton width="85%" height={12} />
            <Skeleton width="40%" height={12} />
          </View>
        </View>
      ))}
    </View>
  );
}
/** Bounces whenever `trigger` changes (e.g. the unread-count badge). */
export function Pop({ children, trigger, style }) {
  const s = useRef(new Animated.Value(1)).current;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduceMotion) return;
    Animated.sequence([
      Animated.timing(s, { toValue: 1.35, duration: 120, useNativeDriver: native }),
      Animated.spring(s, { toValue: 1, bounciness: 14, useNativeDriver: native }),
    ]).start();
  }, [trigger, s]);
  return <Animated.View style={[{ transform: [{ scale: s }] }, style]}>{children}</Animated.View>;
}
/** Horizontal bar whose fill animates to `value` (0-1). */
export function ProgressBar({ value, color = colors.primary, height = 8 }) {
  const v = useRef(new Animated.Value(0)).current;
  const [w, setW] = useState(0);
  useEffect(() => {
    Animated.timing(v, {
      toValue: Math.max(0, Math.min(1, value)),
      duration: reduceMotion ? 0 : 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [value, v]);
  return (
    <View
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{ height, borderRadius: height, backgroundColor: 'rgba(0,0,0,0.08)', overflow: 'hidden' }}
    >
      <Animated.View
        style={{
          height,
          borderRadius: height,
          backgroundColor: color,
          width: v.interpolate({ inputRange: [0, 1], outputRange: [0, w] }),
        }}
      />
    </View>
  );
}
/** Circle that pops in with a tick: shown for success moments. */
export function SuccessCheck({ size = 72 }) {
  const s = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  useEffect(() => {
    if (reduceMotion) return;
    Animated.spring(s, { toValue: 1, bounciness: 14, speed: 12, useNativeDriver: native }).start();
  }, [s]);
  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.success,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ scale: s }],
      }}
    >
      <Ionicons name="checkmark" size={size * 0.6} color="#fff" />
    </Animated.View>
  );
}
