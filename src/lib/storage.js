import AsyncStorage from '@react-native-async-storage/async-storage';
// Storage can throw (private mode, quota). Never let that crash the app.
export async function getItem(key) {
  try {
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}
export async function setItem(key, value) {
  try {
    await AsyncStorage.setItem(key, value);
  } catch {
    /* ignore */
  }
}
export async function removeItem(key) {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
const DEVICE_KEY = 'cp.deviceId';
/**
 * `user_login` wants a `player_id` (the push-notification id).
 * Real push is not wired up yet, so each install gets a stable random id instead.
 */
export async function getDeviceId() {
  const existing = await getItem(DEVICE_KEY);
  if (existing) return existing;
  const id = `app-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  await setItem(DEVICE_KEY, id);
  return id;
}
