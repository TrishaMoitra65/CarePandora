import { Alert, Platform } from 'react-native';
// react-native-web does not implement Alert, so use the browser dialogs there.
export function notify(title, message) {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);
  } else {
    Alert.alert(title, message);
  }
}
export function confirmAction(opts) {
  if (Platform.OS === 'web') {
    if (window.confirm(opts.message ? `${opts.title}\n\n${opts.message}` : opts.title)) opts.onConfirm();
    return;
  }
  Alert.alert(opts.title, opts.message, [
    { text: 'Cancel', style: 'cancel' },
    { text: opts.confirmLabel, style: opts.destructive ? 'destructive' : 'default', onPress: opts.onConfirm },
  ]);
}
