import React from 'react';
import { Text, View } from 'react-native';
import { USER_TYPE_LABEL } from '../lib/format';
import { callNumber } from '../lib/phone';
import { colors, space, type } from '../theme';
import { Reveal } from './motion';
import { Avatar, Badge, Button, Card } from './ui';
/** Deliberately shows only public details. The API also returns OTP / Aadhaar / PAN — never display those. */
export function ProviderCard({ p, index = 0 }) {
  const place = [p.address, p.city, p.state, p.pincode].filter(Boolean).join(', ');
  const isDoctor = p.user_type === 'doctor' || !!p.specialist;
  return (
    <Reveal delay={Math.min(index, 8) * 60}>
      <Card>
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <Avatar name={p.name} path={p.image} size={56} />
          <View style={{ flex: 1 }}>
            <Text style={type.heading}>{p.name}</Text>
            {isDoctor ? (
              <>
                {p.specialist ? (
                  <Text style={{ color: colors.primaryDark, fontWeight: '600', marginTop: 2 }}>{p.specialist}</Text>
                ) : null}
                <Text style={type.small}>
                  {[p.doctor_degree, p.exp && (/exp/i.test(p.exp) ? p.exp : `${p.exp} experience`)]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              </>
            ) : (
              <View style={{ marginTop: 4 }}>
                <Badge text={USER_TYPE_LABEL[p.user_type ?? ''] ?? 'Service provider'} />
              </View>
            )}
          </View>
        </View>
        {place ? <Text style={[type.small, { marginTop: space.md }]}>{place}</Text> : null}
        {p.phone ? (
          <Button
            title={`Call ${p.phone}`}
            variant="secondary"
            onPress={() => callNumber(p.phone)}
            style={{ marginTop: space.md }}
          />
        ) : null}
      </Card>
    </Reveal>
  );
}
