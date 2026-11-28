import { API_BASE_URL, API_KEY, REQUEST_TIMEOUT_MS, UPLOAD_TIMEOUT_MS } from '../config';
export class ApiError extends Error {
  kind;
  constructor(message, kind) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
  }
}
function isFile(v) {
  return typeof v === 'object' && v !== null && 'uri' in v;
}
/**
 * The backend sometimes prints PHP notices before the JSON body.
 * Parse from the first `{` / `[` so one stray warning does not break the app.
 */
function parseJson(text) {
  const start = text.search(/[{[]/);
  if (start === -1) throw new Error('no json');
  return JSON.parse(text.slice(start));
}
async function buildBody(params) {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null);
  const hasFile = entries.some(([, v]) => isFile(v));
  if (!hasFile) {
    const body = new URLSearchParams();
    for (const [k, v] of entries) body.append(k, String(v));
    return {
      body: body.toString(),
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      multipart: false,
    };
  }
  // Do NOT set Content-Type for multipart: fetch adds the boundary itself.
  const form = new FormData();
  const isWeb = typeof document !== 'undefined';
  for (const [k, v] of entries) {
    if (isFile(v)) {
      if (isWeb) {
        const blob = await (await fetch(v.uri)).blob();
        form.append(k, blob, v.name);
      } else {
        // React Native's FormData accepts {uri,name,type} objects.
        form.append(k, v);
      }
    } else {
      form.append(k, String(v));
    }
  }
  return { body: form, headers: {}, multipart: true };
}
export async function request(fn, method, params = {}) {
  const url = `${API_BASE_URL}/${fn}`;
  const headers = { Keydata: API_KEY, Accept: 'application/json' };
  const init = { method, headers };
  let multipart = false;
  if (method === 'POST') {
    const built = await buildBody(params);
    init.body = built.body;
    Object.assign(headers, built.headers);
    multipart = built.multipart;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), multipart ? UPLOAD_TIMEOUT_MS : REQUEST_TIMEOUT_MS);
  let text;
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    text = await res.text();
    if (res.status === 401) {
      throw new ApiError('The app is not authorised for this server (check the API key).', 'invalid');
    }
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError('Could not reach the server. Check your internet connection and try again.', 'network');
  } finally {
    clearTimeout(timer);
  }
  let json;
  try {
    json = parseJson(text);
  } catch {
    throw new ApiError('The server sent an unexpected reply. Please try again in a moment.', 'invalid');
  }
  if (json && json.status === 'success') {
    return json.data ?? json.message;
  }
  const msg = json?.data ?? json?.message;
  throw new ApiError(typeof msg === 'string' && msg ? msg : 'Something went wrong. Please try again.', 'server');
}
/** True when a failed reply just means "nothing to show" (e.g. "No data found"). */
export function isEmptyError(e) {
  return e instanceof ApiError && e.kind === 'server' && /no\s+(data|record|result)/i.test(e.message);
}
/** Like request(), but "No data found" becomes an empty list instead of an error. */
export async function requestList(fn, method, params = {}) {
  try {
    const data = await request(fn, method, params);
    return Array.isArray(data) ? data : data && typeof data === 'object' ? [data] : [];
  } catch (e) {
    if (isEmptyError(e)) return [];
    throw e;
  }
}
