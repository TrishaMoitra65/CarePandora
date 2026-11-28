export const colors = {
  primary: '#0E7C86',
  primaryDark: '#0A5C64',
  primarySoft: '#E3F3F4',
  accent: '#F2994A',
  bg: '#F3F7F9',
  card: '#FFFFFF',
  text: '#16262E',
  muted: '#5A6C77',
  border: '#DDE6EB',
  danger: '#B3261E',
  dangerSoft: '#FBEAE9',
  success: '#1B7F4F',
  successSoft: '#E4F4EB',
  warnSoft: '#FFF4DB',
  warn: '#8A5A00',
};
/** Two-stop gradients (start, end). */
export const gradients = {
  primary: ['#0A5C64', '#1AA39B'],
  warm: ['#F2994A', '#F2C94C'],
  soft: ['#E3F3F4', '#F3F7F9'],
};
/** Soft elevation instead of heavy borders (works on iOS, Android and web). */
export const shadow = {
  shadowColor: '#0B2A33',
  shadowOpacity: 0.07,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 5 },
  elevation: 3,
};
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, md: 12, lg: 18, pill: 999 };
export const type = {
  title: { fontSize: 24, fontWeight: '800', color: colors.text, letterSpacing: -0.3 },
  heading: { fontSize: 17, fontWeight: '700', color: colors.text },
  body: { fontSize: 15, color: colors.text },
  small: { fontSize: 13, color: colors.muted },
};
