import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { api } from '../../api/endpoints';
import { Button, Screen, TextField } from '../../components/ui';
import { SelectField } from '../../components/SelectField';
import { StateCityFields } from '../../components/StateCityFields';
import { errorMessage } from '../../hooks/useApi';
import { useToast } from '../../context/ToastContext';
import { notify } from '../../lib/dialog';
import * as v from '../../lib/validation';
import { space } from '../../theme';
const GENDERS = ['Male', 'Female', 'Other'].map((g) => ({ label: g, value: g }));
const empty = {
  name: '',
  email: '',
  phone: '',
  gender: '',
  dob: '',
  address: '',
  state: '',
  city: '',
  pincode: '',
  password: '',
  conf_password: '',
  plan_through: '',
};
export default function Register() {
  const navigation = useNavigation();
  const [f, setF] = useState(empty);
  const [errors, setErrors] = useState({});
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const set = (patch) => setF((p) => ({ ...p, ...patch }));
  const field = (k, rule) => ({
    value: f[k],
    onChangeText: (t) => set({ [k]: t }),
    error: errors[k],
    onBlur: rule ? () => setErrors((e) => ({ ...e, [k]: rule(f[k]) })) : undefined,
  });
  async function submit() {
    const errs = v.validate(f, {
      name: v.required('your full name'),
      email: v.email,
      phone: v.phone,
      gender: v.required('your gender'),
      dob: v.dob,
      address: v.required('your address'),
      state: v.required('your state'),
      city: v.required('your city'),
      pincode: v.pincode,
      password: v.password,
      conf_password: v.confirmPassword(f.password),
    });
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    try {
      await api.register({ ...f, name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim() });
      toast.show('Account created. Sign in to continue.');
      navigation.navigate('Login');
    } catch (e) {
      notify('Could not create the account', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Screen>
      <TextField label="Full name" autoComplete="name" {...field('name', v.required('your full name'))} />
      <TextField
        label="Email"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        {...field('email', v.email)}
      />
      <TextField
        label="Mobile number"
        keyboardType="number-pad"
        maxLength={10}
        autoComplete="tel"
        {...field('phone', v.phone)}
      />
      <SelectField
        label="Gender"
        value={f.gender}
        options={GENDERS}
        searchable={false}
        error={errors.gender}
        onChange={(x) => set({ gender: x })}
      />
      <TextField
        label="Date of birth"
        placeholder="YYYY-MM-DD"
        hint="Example: 1995-08-21"
        keyboardType="numbers-and-punctuation"
        maxLength={10}
        {...field('dob', v.dob)}
      />
      <TextField label="Address" multiline {...field('address', v.required('your address'))} />
      <StateCityFields
        state={f.state}
        city={f.city}
        errors={errors}
        onChange={(n) => set({ ...n, ...(n.pincode ? { pincode: n.pincode } : {}) })}
      />
      <TextField label="Pincode" keyboardType="number-pad" maxLength={6} {...field('pincode', v.pincode)} />
      <TextField
        label="Password"
        secureTextEntry
        autoComplete="new-password"
        hint="At least 6 characters"
        {...field('password', v.password)}
      />
      <TextField
        label="Confirm password"
        secureTextEntry
        autoComplete="new-password"
        {...field('conf_password', v.confirmPassword(f.password))}
      />
      <TextField label="Referral or agent code (optional)" autoCapitalize="none" {...field('plan_through')} />
      <Button title="Create account" onPress={submit} loading={busy} style={{ marginTop: space.sm }} />
    </Screen>
  );
}
