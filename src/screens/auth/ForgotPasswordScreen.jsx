import React, { useState } from 'react';
import { Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { api } from '../../api/endpoints';
import { DemoOtpBanner } from '../../components/DemoOtpBanner';
import { SHOW_DEMO_OTP } from '../../config';
import { Button, Screen, TextField } from '../../components/ui';
import { errorMessage } from '../../hooks/useApi';
import { useToast } from '../../context/ToastContext';
import { notify } from '../../lib/dialog';
import { firstRecord, pick } from '../../lib/format';
import * as v from '../../lib/validation';
import { space, type } from '../../theme';
export default function ForgotPassword() {
  const navigation = useNavigation();
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [userId, setUserId] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState({});
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  async function sendOtp() {
    const msg = v.phone(phone);
    setErrors({ phone: msg });
    if (msg) return;
    setBusy(true);
    try {
      const data = await api.forgotPasswordSendOtp(phone.trim());
      // The reply is expected to carry the user id needed by change_forgot_password.
      const rec = typeof data === 'object' ? firstRecord(data) : undefined;
      const id = pick(rec, 'id', 'user_id') || (typeof data === 'string' && /^\d+$/.test(data) ? data : '');
      if (!id) {
        notify('OTP request not understood', 'The server did not return an id for this number. Please try again.');
        return;
      }
      setUserId(id);
      if (SHOW_DEMO_OTP && rec) {
        const o = pick(rec, 'otp');
        setDemoOtp(o);
        setOtp(o);
      }
      setStep('reset');
    } catch (e) {
      notify('Could not send the OTP', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  async function reset() {
    const errs = v.validate(
      { otp, password, confirm },
      { otp: v.otp, password: v.password, confirm: v.confirmPassword(password) },
    );
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await api.changeForgotPassword({ id: userId, otp: otp.trim(), password, conf_password: confirm });
      toast.show('Password changed. Sign in with the new one.');
      navigation.navigate('Login');
    } catch (e) {
      notify('Could not change the password', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  if (step === 'phone') {
    return (
      <Screen>
        <Text style={type.body}>Enter your registered mobile number. We will send an OTP to reset your password.</Text>
        <TextField
          label="Mobile number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="number-pad"
          maxLength={10}
          error={errors.phone}
          style={{ marginTop: space.lg }}
        />
        <Button title="Send OTP" onPress={sendOtp} loading={busy} />
      </Screen>
    );
  }
  return (
    <Screen>
      <DemoOtpBanner otp={demoOtp} />
      <Text style={type.body}>Enter the OTP sent to +91 {phone} and choose a new password.</Text>
      <TextField
        label="OTP"
        value={otp}
        onChangeText={setOtp}
        keyboardType="number-pad"
        maxLength={6}
        error={errors.otp}
        style={{ marginTop: space.lg }}
      />
      <TextField
        label="New password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        hint="At least 6 characters"
        error={errors.password}
      />
      <TextField
        label="Confirm new password"
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
        error={errors.confirm}
      />
      <Button title="Change password" onPress={reset} loading={busy} />
      <Button title="Send a new OTP" variant="ghost" onPress={() => setStep('phone')} style={{ marginTop: space.sm }} />
    </Screen>
  );
}
