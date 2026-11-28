import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, space } from '../theme';
const Ctx = createContext({ show: () => {} });
/** Small banner that slides in from the top and leaves by itself after ~2.8 s. */
export function ToastProvider({ children }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState(null);
  const v = useRef(new Animated.Value(0)).current;
  const timer = useRef(undefined);
  const native = Platform.OS !== 'web';
  const show = useCallback((message, kind = 'success') => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), message, kind });
  }, []);
  useEffect(() => {
    if (!toast) return;
    v.setValue(0);
    Animated.timing(v, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: native,
    }).start();
    timer.current = setTimeout(() => {
      Animated.timing(v, { toValue: 0, duration: 220, useNativeDriver: native }).start(() => setToast(null));
    }, 2800);
    return () => clearTimeout(timer.current);
  }, [toast, v, native]);
  const api = useMemo(() => ({ show }), [show]);
  return (
    <Ctx.Provider value={api}>
      {children}
      {toast ? (
        <Animated.View
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          style={{
            position: 'absolute',
            left: space.lg,
            right: space.lg,
            top: insets.top + space.sm,
            opacity: v,
            transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-30, 0] }) }],
          }}
        >
          <View
            style={{
              backgroundColor: '#12303A',
              borderRadius: radius.lg,
              paddingVertical: 12,
              paddingHorizontal: 16,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              shadowColor: '#000',
              shadowOpacity: 0.25,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 6 },
              elevation: 8,
            }}
          >
            <Ionicons
              name={toast.kind === 'success' ? 'checkmark-circle' : 'information-circle'}
              size={22}
              color={toast.kind === 'success' ? '#5BE3A4' : '#7FD8E0'}
            />
            <Text style={{ color: '#fff', fontSize: 15, flex: 1 }}>{toast.message}</Text>
          </View>
        </Animated.View>
      ) : null}
    </Ctx.Provider>
  );
}
export const useToast = () => useContext(Ctx);
