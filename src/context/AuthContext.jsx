import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../api/endpoints';
import { firstRecord } from '../lib/format';
import { getItem, removeItem, setItem } from '../lib/storage';
const SESSION_KEY = 'cp.session';
/** The server echoes the password and OTP in user objects. Never keep them on the device. */
function sanitize(u) {
  const { password: _p, otp: _o, ...rest } = u;
  return rest;
}
const Ctx = createContext(null);
export function AuthProvider({ children }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  useEffect(() => {
    (async () => {
      const saved = await getItem(SESSION_KEY);
      if (saved) {
        try {
          setUser(sanitize(JSON.parse(saved)));
        } catch {
          await removeItem(SESSION_KEY);
        }
      }
      setReady(true);
    })();
  }, []);
  const signIn = useCallback(async (u) => {
    const clean = sanitize(u);
    setUser(clean);
    await setItem(SESSION_KEY, JSON.stringify(clean));
  }, []);
  const refreshUser = useCallback(async () => {
    if (!user) return null;
    try {
      const fresh = firstRecord(await api.profile(user.id));
      if (!fresh?.id) return user;
      const merged = sanitize({ ...user, ...fresh });
      setUser(merged);
      await setItem(SESSION_KEY, JSON.stringify(merged));
      return merged;
    } catch {
      return user; // keep working with the saved copy when offline
    }
  }, [user]);
  const signOut = useCallback(async () => {
    const id = user?.id;
    setUser(null);
    await removeItem(SESSION_KEY);
    if (id) {
      try {
        await api.logout(id);
      } catch {
        /* the local session is already cleared; server logout is best-effort */
      }
    }
  }, [user]);
  const value = useMemo(
    () => ({ ready, user, signIn, refreshUser, signOut }),
    [ready, user, signIn, refreshUser, signOut],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside <AuthProvider>');
  return v;
}
/** For screens that only render when signed in. */
export function useUser() {
  const { user } = useAuth();
  if (!user) throw new Error('No signed-in user');
  return user;
}
