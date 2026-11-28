import { Linking } from 'react-native';
import { notify } from './dialog';
export async function callNumber(number) {
  const clean = (number ?? '').replace(/[^\d+]/g, '');
  if (!clean) return notify('No phone number', 'This listing has no phone number.');
  try {
    await Linking.openURL(`tel:${clean}`);
  } catch {
    notify('Could not open the dialer', `Call ${clean} manually.`);
  }
}
