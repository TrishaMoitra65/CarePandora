import React, { useState } from 'react';
import { Text } from 'react-native';
import * as v from '../lib/validation';
import { colors, space } from '../theme';
import { ImageField } from './ImageField';
import { SelectField } from './SelectField';
import { StateCityFields } from './StateCityFields';
import { Button, TextField } from './ui';
const GENDERS = ['Male', 'Female', 'Other'].map((g) => ({ label: g, value: g }));
const blank = {
  user_name: '',
  father_name: '',
  phone: '',
  alt_phone: '',
  email: '',
  gender: '',
  dob: '',
  address: '',
  state: '',
  city: '',
  pincode: '',
};
export function MemberForm({ initial, submitLabel, busy, requireDocuments, onSubmit }) {
  const [f, setF] = useState(() => {
    const out = { ...blank };
    if (initial) for (const k of Object.keys(blank)) out[k] = String(initial[k] ?? '');
    return out;
  });
  const [files, setFiles] = useState({});
  const [errors, setErrors] = useState({});
  const set = (patch) => setF((p) => ({ ...p, ...patch }));
  const field = (k, rule) => ({
    value: f[k],
    onChangeText: (t) => set({ [k]: t }),
    error: errors[k],
    onBlur: rule ? () => setErrors((e) => ({ ...e, [k]: rule(f[k]) })) : undefined,
  });
  function submit() {
    const errs = v.validate(f, {
      user_name: v.required('the member’s name'),
      father_name: v.required('the father’s name'),
      phone: v.phone,
      alt_phone: v.optionalPhone,
      email: v.optionalEmail,
      gender: v.required('the gender'),
      dob: v.dob,
      address: v.required('the address'),
      state: v.required('the state'),
      city: v.required('the city'),
      pincode: v.pincode,
    });
    if (requireDocuments && (!files.aadhar_front || !files.aadhar_back || !files.image)) {
      errs.docs = 'Add the Aadhaar front, Aadhaar back and a photo of the member.';
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSubmit(f, files);
  }
  return (
    <>
      <ImageField
        label="Member photo"
        file={files.image}
        existingPath={initial?.image}
        onChange={(x) => setFiles((p) => ({ ...p, image: x }))}
      />
      <TextField label="Full name" {...field('user_name', v.required('the member’s name'))} />
      <TextField label="Father’s name" {...field('father_name', v.required('the father’s name'))} />
      <TextField label="Mobile number" keyboardType="number-pad" maxLength={10} {...field('phone', v.phone)} />
      <TextField
        label="Alternate mobile (optional)"
        keyboardType="number-pad"
        maxLength={10}
        {...field('alt_phone', v.optionalPhone)}
      />
      <TextField
        label="Email (optional)"
        keyboardType="email-address"
        autoCapitalize="none"
        {...field('email', v.optionalEmail)}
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
        maxLength={10}
        {...field('dob', v.dob)}
      />
      <TextField label="Address" multiline {...field('address', v.required('the address'))} />
      <StateCityFields
        state={f.state}
        city={f.city}
        errors={errors}
        onChange={(n) => set({ ...n, ...(n.pincode ? { pincode: n.pincode } : {}) })}
      />
      <TextField label="Pincode" keyboardType="number-pad" maxLength={6} {...field('pincode', v.pincode)} />
      <ImageField
        label="Aadhaar card — front"
        file={files.aadhar_front}
        existingPath={initial?.aadhar_front}
        onChange={(x) => setFiles((p) => ({ ...p, aadhar_front: x }))}
      />
      <ImageField
        label="Aadhaar card — back"
        file={files.aadhar_back}
        existingPath={initial?.aadhar_back}
        onChange={(x) => setFiles((p) => ({ ...p, aadhar_back: x }))}
      />
      {errors.docs ? (
        <Text style={{ color: colors.danger, fontSize: 13, marginBottom: space.sm }}>{errors.docs}</Text>
      ) : null}
      <Button title={submitLabel} onPress={submit} loading={busy} style={{ marginTop: space.sm }} />
    </>
  );
}
