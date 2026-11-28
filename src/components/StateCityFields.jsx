import React, { useMemo } from 'react';
import { api } from '../api/endpoints';
import { useApi } from '../hooks/useApi';
import { SelectField } from './SelectField';
/**
 * State + city + (optional) pincode auto-fill, shared by registration, profile and member forms.
 * The server's getcity wants the state NAME, and its city list carries pincodes.
 */
export function StateCityFields({ state, city, onChange, errors }) {
  const states = useApi(() => api.states(), []);
  const cities = useApi(() => (state ? api.cities(state) : Promise.resolve([])), [state], !!state);
  const stateOptions = useMemo(
    () => (states.data ?? []).map((s) => ({ label: s.state, value: s.state })),
    [states.data],
  );
  const cityOptions = useMemo(
    () =>
      (cities.data ?? []).map((c) => ({
        label: c.City,
        value: c.City,
        sub: [c.District, c.Pincode].filter(Boolean).join(' · '),
        pincode: c.Pincode,
      })),
    [cities.data],
  );
  return (
    <>
      <SelectField
        label="State"
        value={state}
        options={stateOptions}
        loading={states.loading}
        error={errors?.state ?? states.error ?? undefined}
        onChange={(v) => onChange({ state: v, city: '' })}
      />
      <SelectField
        label="City"
        value={city}
        options={cityOptions}
        loading={cities.loading}
        disabled={!state}
        placeholder={state ? 'Select city' : 'Select a state first'}
        error={errors?.city ?? (state ? (cities.error ?? undefined) : undefined)}
        onChange={(v, o) => onChange({ city: v, pincode: o.pincode })}
      />
    </>
  );
}
