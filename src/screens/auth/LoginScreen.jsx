import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import LinearGradient from 'react-native-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api } from '../../api/endpoints';
import { Reveal } from '../../components/motion';
import { Button, Screen, TextField } from '../../components/ui';
import { SHOW_DEMO_OTP } from '../../config';
import { errorMessage } from '../../hooks/useApi';
import { firstRecord, pick } from '../../lib/format';
import { notify } from '../../lib/dialog';
import { getDeviceId } from '../../lib/storage';
import { phone as phoneRule, required, validate } from '../../lib/validation';
import { colors, gradients, radius, space, type } from '../../theme';
export default function Login() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  async function submit() {
    const errs = validate({ phone, password }, { phone: phoneRule, password: required('your password') });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      const data = await api.login({ phone: phone.trim(), password, player_id: await getDeviceId() });
      const rec = firstRecord(data);
      const id = pick(rec, 'id', 'user_id');
      if (!id) {
        notify('Login reply was not understood', 'The server did not send a user id. Please try again.');
        return;
      }
      // The demo server has no SMS; it returns the OTP in this reply.
      const demoOtp = SHOW_DEMO_OTP ? pick(rec, 'otp') : '';
      navigation.navigate('Otp', { id, phone: phone.trim(), demoOtp });
    } catch (e) {
      notify('Could not sign in', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Screen padded={false}>
      <LinearGradient
        colors={gradients.primary}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          paddingTop: insets.top + 48,
          paddingBottom: 56,
          paddingHorizontal: space.xl,
          borderBottomLeftRadius: 36,
          borderBottomRightRadius: 36,
        }}
      >
        <Reveal>
          <View
            style={{
              width: 60,
              height: 60,
              borderRadius: 20,
              backgroundColor: 'rgba(255,255,255,0.2)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="heart" size={32} color="#fff" />
          </View>
        </Reveal>
        <Reveal delay={90}>
          <Text style={{ color: '#fff', fontSize: 32, fontWeight: '800', marginTop: space.lg, letterSpacing: -0.5 }}>
            Care Pandora
          </Text>
        </Reveal>
        <Reveal delay={170}>
          <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 15, marginTop: 6 }}>
            Health plans and care for your whole family.
          </Text>
        </Reveal>
      </LinearGradient>

      <View style={{ padding: space.lg, marginTop: -28 }}>
        <Reveal delay={240} y={24}>
          <View
            style={{
              backgroundColor: '#fff',
              borderRadius: radius.lg,
              padding: space.lg,
              shadowColor: '#0B2A33',
              shadowOpacity: 0.1,
              shadowRadius: 20,
              shadowOffset: { width: 0, height: 10 },
              elevation: 5,
            }}
          >
            <Text style={[type.heading, { marginBottom: space.md }]}>Sign in</Text>
            <TextField
              label="Mobile number"
              value={phone}
              onChangeText={setPhone}
              keyboardType="number-pad"
              maxLength={10}
              autoComplete="tel"
              error={errors.phone}
              onBlur={() => setErrors((e) => ({ ...e, phone: validate({ phone }, { phone: phoneRule }).phone }))}
            />
            <TextField
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              error={errors.password}
            />
            <Button title="Sign in" onPress={submit} loading={busy} />
          </View>
        </Reveal>

        <Reveal delay={340}>
          <View style={{ marginTop: space.xl, gap: space.md, alignItems: 'center' }}>
            <Text
              accessibilityRole="link"
              onPress={() => navigation.navigate('ForgotPassword')}
              style={{ color: colors.primary, fontWeight: '600', fontSize: 15 }}
            >
              Forgot password?
            </Text>
            <Text style={type.small}>
              New here?{' '}
              <Text
                accessibilityRole="link"
                onPress={() => navigation.navigate('Register')}
                style={{ color: colors.primary, fontWeight: '700' }}
              >
                Create an account
              </Text>
            </Text>
          </View>
        </Reveal>
      </View>
    </Screen>
  );
}
