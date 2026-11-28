import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { imageUrl } from '../lib/format';
import { notify } from '../lib/dialog';
import { colors, radius, space } from '../theme';

/** Opens the photo library and returns an UploadFile (or undefined if cancelled). */
export async function pickImage() {
  const res = await launchImageLibrary({
    mediaType: 'photo',
    quality: 0.7,
    selectionLimit: 1,
    includeBase64: false,
  });
  if (res.didCancel) return undefined;
  if (res.errorCode) {
    if (res.errorCode === 'permission') {
      notify('Photo access is off', 'Turn on photo access for Care Pandora in your phone settings, then try again.');
    } else {
      notify('Could not open your photos', res.errorMessage ?? 'Please try again.');
    }
    return undefined;
  }
  const a = res.assets?.[0];
  if (!a?.uri) return undefined;
  const ext = (a.type?.split('/')[1] ?? a.uri.split('.').pop() ?? 'jpg').replace('jpeg', 'jpg');
  return { uri: a.uri, name: a.fileName ?? `upload-${Date.now()}.${ext}`, type: a.type ?? 'image/jpeg' };
}

export function ImageField({ label, file, existingPath, onChange }) {
  const uri = file?.uri ?? imageUrl(existingPath);
  return (
    <View style={{ marginBottom: space.md }}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 6 }}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={uri ? `Change ${label}` : `Choose ${label}`}
        onPress={async () => {
          const f = await pickImage();
          if (f) onChange(f);
        }}
        style={{
          height: 120,
          borderRadius: radius.md,
          borderWidth: 1,
          borderStyle: 'dashed',
          borderColor: colors.border,
          backgroundColor: '#fff',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {uri ? (
          <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        ) : (
          <Text style={{ color: colors.primary, fontWeight: '600' }}>Choose a photo</Text>
        )}
      </Pressable>
      {uri ? (
        <Text style={{ color: colors.primary, fontSize: 13, marginTop: 4 }}>Tap the picture to change it</Text>
      ) : null}
    </View>
  );
}
