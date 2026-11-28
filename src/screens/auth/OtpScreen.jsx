import React, { useState } from 'react';
import { Text } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { api } from '../../api/endpoints';
import { DemoOtpBanner } from '../../components/DemoOtpBanner';
import { Button, Screen, TextField } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { errorMessage } from '../../hooks/useApi';
import { notify } from '../../lib/dialog';
import { firstRecord } from '../../lib/format';
import { otp as otpRule } from '../../lib/validation';
import { space, type } from '../../theme';
export default function OtpScreen() {
  const { id, phone, demoOtp } = useRoute().params ?? {};
  const { signIn } = useAuth();
  const [otp, setOtp] = useState(demoOtp ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit() {
    const msg = otpRule(otp);
    setError(msg);
    if (msg) return;
    setBusy(true);
    try {
      const checked = firstRecord(await api.loginOtpCheck({ id, otp: otp.trim() }));
      // The OTP reply may or may not carry the whole profile, so always load it.
      let user = { ...(checked ?? {}), id };
      try {
        const full = firstRecord(await api.profile(id));
        if (full) user = { ...user, ...full, id };
      } catch {
        /* keep what the OTP reply gave us */
      }
      await signIn(user); // the root layout then swaps to the signed-in screens
    } catch (e) {
      notify('OTP not accepted', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Screen>
      <DemoOtpBanner otp={demoOtp ?? ''} />
      <Text style={type.body}>Enter the OTP sent to {phone ? `+91 ${phone}` : 'your mobile number'}.</Text>
      <TextField
        label="OTP"
        value={otp}
        onChangeText={setOtp}
        keyboardType="number-pad"
        maxLength={6}
        autoFocus
        error={error}
        style={{ marginTop: space.lg }}
      />
      <Button title="Verify and sign in" onPress={submit} loading={busy} />
    </Screen>
  );
}
