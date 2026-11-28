import { FILES_BASE_URL } from '../config';
/** "uploads/abc.jpg" -> full URL. Returns undefined when there is no image. */
export function imageUrl(path) {
  if (!path) return undefined;
  if (/^(https?:|file:|data:|blob:)/i.test(path)) return path;
  return `${FILES_BASE_URL}/${path.replace(/^\/+/, '')}`;
}
export function rupees(value) {
  const n = Number(value);
  if (value === undefined || value === null || value === '' || Number.isNaN(n)) return '—';
  return `₹${n.toLocaleString('en-IN')}`;
}
export function initials(name) {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}
/** "2023-02-13 11:36:38" or "2023-02-13" -> "13 Feb 2023" (falls back to the raw text). */
export function formatDate(raw) {
  if (!raw) return '';
  const d = new Date(raw.replace(' ', 'T'));
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
/** First non-empty value among several possible field names. */
export function pick(obj, ...keys) {
  for (const k of keys) {
    const v = obj?.[k];
    if (v !== undefined && v !== null && String(v).trim() !== '') return String(v);
  }
  return '';
}
/** The API sometimes returns an object and sometimes a one-item list. */
export function firstRecord(data) {
  if (Array.isArray(data)) return data[0];
  if (data && typeof data === 'object') return data;
  return undefined;
}
export function isActive(row) {
  return String(row.status ?? 'active').toLowerCase() === 'active';
}
export const USER_TYPE_LABEL = {
  doctor: 'Doctor',
  medical_shop: 'Medical shop',
  nursing_home: 'Nursing home',
  diagnostic_center: 'Diagnostic centre',
};
