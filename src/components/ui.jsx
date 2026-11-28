import React from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { colors, gradients, radius, shadow, space, type } from '../theme';
import { PressableScale, SkeletonCards } from './motion';
import { imageUrl, initials } from '../lib/format';
/* ---------- Screen ---------- */
export function Screen({ children, refreshing, onRefresh, padded = true, style }) {
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[padded && { padding: space.lg }, { paddingBottom: space.xxl }, style]}
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} /> : undefined}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
export function Button({ title, onPress, loading, disabled, variant = 'primary', style }) {
  const off = disabled || loading;
  const bg = {
    primary: colors.primary,
    secondary: colors.primarySoft,
    danger: colors.dangerSoft,
    ghost: 'transparent',
  }[variant];
  const fg = { primary: '#fff', secondary: colors.primaryDark, danger: colors.danger, ghost: colors.primary }[variant];
  const inner = loading ? (
    <ActivityIndicator color={fg} />
  ) : (
    <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
  );
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      onPress={off ? undefined : onPress}
      style={[{ opacity: off ? 0.55 : 1 }, variant === 'primary' && shadow, style]}
    >
      {variant === 'primary' ? (
        <LinearGradient colors={gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.button}>
          {inner}
        </LinearGradient>
      ) : (
        <View style={[styles.button, { backgroundColor: bg }]}>{inner}</View>
      )}
    </PressableScale>
  );
}
/* ---------- TextField (label is always visible) ---------- */
export function TextField({ label, error, hint, style, ...props }) {
  return (
    <View style={[{ marginBottom: space.md }, style]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#98A6AF"
        {...props}
        style={[styles.input, !!error && { borderColor: colors.danger }]}
      />
      {error ? <Text style={styles.error}>{error}</Text> : hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}
/* ---------- Card / Badge / Avatar ---------- */
export function Card({ children, style, onPress }) {
  const body = [styles.card, style];
  if (!onPress) return <View style={body}>{children}</View>;
  return (
    <PressableScale accessibilityRole="button" onPress={onPress} scaleTo={0.985} style={body}>
      {children}
    </PressableScale>
  );
}
export function Badge({ text, tone = 'neutral' }) {
  const map = {
    success: [colors.successSoft, colors.success],
    danger: [colors.dangerSoft, colors.danger],
    warn: [colors.warnSoft, colors.warn],
    neutral: [colors.primarySoft, colors.primaryDark],
  }[tone];
  return (
    <View
      style={{
        backgroundColor: map[0],
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: radius.pill,
        alignSelf: 'flex-start',
      }}
    >
      <Text style={{ color: map[1], fontSize: 12, fontWeight: '600' }}>{text}</Text>
    </View>
  );
}
export function Avatar({ name, path, size = 48 }) {
  const uri = imageUrl(path);
  const box = { width: size, height: size, borderRadius: size / 2 };
  if (uri) return <Image source={{ uri }} style={[box, { backgroundColor: colors.border }]} />;
  return (
    <View style={[box, { backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ color: colors.primaryDark, fontWeight: '700', fontSize: size * 0.36 }}>{initials(name)}</Text>
    </View>
  );
}
/* ---------- States ---------- */
export function Loading({ label = 'Loading…' }) {
  return (
    <View accessibilityLabel={label} style={{ flex: 1 }}>
      <SkeletonCards count={4} />
    </View>
  );
}
export function EmptyState({ title, message, actionLabel, onAction }) {
  return (
    <View style={styles.center}>
      <Text style={[type.heading, { textAlign: 'center' }]}>{title}</Text>
      {message ? (
        <Text style={[type.small, { textAlign: 'center', marginTop: space.xs, maxWidth: 300 }]}>{message}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} style={{ marginTop: space.lg, minWidth: 180 }} />
      ) : null}
    </View>
  );
}
export function ErrorState({ message, onRetry }) {
  return (
    <EmptyState
      title="Could not load this"
      message={message}
      actionLabel={onRetry ? 'Try again' : undefined}
      onAction={onRetry}
    />
  );
}
export function SectionTitle({ children, right }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: space.lg,
        marginBottom: space.sm,
      }}
    >
      <Text style={type.heading}>{children}</Text>
      {right}
    </View>
  );
}
export function Row({ label, value }) {
  if (!value) return null;
  return (
    <View style={{ flexDirection: 'row', paddingVertical: 4 }}>
      <Text style={[type.small, { width: 110 }]}>{label}</Text>
      <Text style={[type.body, { flex: 1 }]}>{value}</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.lg,
  },
  buttonText: { fontSize: 16, fontWeight: '600' },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 6 },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: '#fff',
    paddingHorizontal: space.md,
    fontSize: 16,
    color: colors.text,
  },
  error: { color: colors.danger, fontSize: 13, marginTop: 4 },
  hint: { color: colors.muted, fontSize: 13, marginTop: 4 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#E8EEF2',
    padding: space.lg,
    marginBottom: space.md,
    ...shadow,
  },
  center: { padding: space.xxl, alignItems: 'center', justifyContent: 'center' },
});
