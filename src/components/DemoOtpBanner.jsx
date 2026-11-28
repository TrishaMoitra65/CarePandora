import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { colors, radius, space } from '../theme';
import { Reveal } from './motion';
/** Shown only while SHOW_DEMO_OTP is on: this server shows the OTP instead of sending an SMS. */
export function DemoOtpBanner({ otp }) {
  if (!otp) return null;
  return (
    <Reveal>
      <View
        style={{
          backgroundColor: colors.warnSoft,
          borderRadius: radius.md,
          padding: space.md,
          flexDirection: 'row',
          gap: 10,
          marginBottom: space.lg,
        }}
      >
        <Ionicons name="information-circle" size={22} color={colors.warn} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.warn, fontWeight: '700' }}>Test server: no SMS is sent</Text>
          <Text style={{ color: colors.warn, marginTop: 2 }}>
            Your OTP is <Text style={{ fontWeight: '800', fontSize: 17 }}>{otp}</Text>. We filled it in for you.
          </Text>
        </View>
      </View>
    </Reveal>
  );
}
