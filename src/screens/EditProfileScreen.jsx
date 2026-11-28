import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { api } from '../api/endpoints';
import { SelectField } from '../components/SelectField';
import { StateCityFields } from '../components/StateCityFields';
import { Button, Screen, TextField } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../hooks/useApi';
import { useToast } from '../context/ToastContext';
import { notify } from '../lib/dialog';
import * as v from '../lib/validation';
import { space } from '../theme';
const GENDERS = ['Male', 'Female', 'Other'].map((g) => ({ label: g, value: g }));
const KEYS = ['name', 'email', 'phone', 'gender', 'dob', 'address', 'state', 'city', 'pincode'];
export default function EditProfile() {
  const navigation = useNavigation();
  const { user, refreshUser } = useAuth();
  const [f, setF] = useState(() => {
    const out = {};
    for (const k of KEYS) out[k] = String(user?.[k] ?? '');
    return out;
  });
  const [errors, setErrors] = useState({});
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const set = (patch) => setF((p) => ({ ...p, ...patch }));
  const field = (k, rule) => ({
    value: f[k],
    onChangeText: (t) => set({ [k]: t }),
    error: errors[k],
    onBlur: () => setErrors((e) => ({ ...e, [k]: rule(f[k]) })),
  });
  async function save() {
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
    });
    setErrors(errs);
    if (Object.keys(errs).length || !user) return;
    setBusy(true);
    try {
      await api.updateUser({ ...f, user_id: user.id });
      await refreshUser();
      toast.show('Profile updated');
      navigation.goBack();
    } catch (e) {
      notify('Could not save your profile', errorMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Screen>
      <TextField label="Full name" {...field('name', v.required('your full name'))} />
      <TextField label="Email" keyboardType="email-address" autoCapitalize="none" {...field('email', v.email)} />
      <TextField label="Mobile number" keyboardType="number-pad" maxLength={10} {...field('phone', v.phone)} />
      <SelectField
        label="Gender"
        value={f.gender}
        options={GENDERS}
        searchable={false}
        error={errors.gender}
        onChange={(x) => set({ gender: x })}
      />
      <TextField label="Date of birth" placeholder="YYYY-MM-DD" maxLength={10} {...field('dob', v.dob)} />
      <TextField label="Address" multiline {...field('address', v.required('your address'))} />
      <StateCityFields
        state={f.state}
        city={f.city}
        errors={errors}
        onChange={(n) => set({ ...n, ...(n.pincode ? { pincode: n.pincode } : {}) })}
      />
      <TextField label="Pincode" keyboardType="number-pad" maxLength={6} {...field('pincode', v.pincode)} />
      <Button title="Save changes" onPress={save} loading={busy} style={{ marginTop: space.sm }} />
    </Screen>
  );
}
