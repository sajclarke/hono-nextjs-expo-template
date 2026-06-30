import { useCallback, useEffect, useState } from "react";
import {
  api,
  type AuthSession,
  clearSession,
  loadSession,
  saveSession,
} from "@/src/utils/api";

export function useAuth() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const init = useCallback(async () => {
    try {
      const stored = await loadSession();
      if (stored) {
        setSession(stored);
      } else {
        await createAnonymous();
      }
    } catch {
      // If anything fails, fall back to anonymous
      await createAnonymous();
    } finally {
      setIsLoading(false);
    }
  }, []);

  async function createAnonymous() {
    try {
      const s = await api.auth.anonymous();
      await saveSession(s);
      setSession(s);
    } catch (e) {
      console.warn("Anonymous session failed:", e);
    }
  }

  /**
   * Links the current anonymous account to an email/password identity.
   * Preserves all existing reports associated with this anonymous user.
   */
  async function upgradeToAccount(email: string, password: string, name: string) {
    const s = await api.auth.linkAccount(email, password, name);
    await saveSession(s);
    setSession(s);
  }

  async function signIn(email: string, password: string) {
    const s = await api.auth.signIn(email, password);
    await saveSession(s);
    setSession(s);
  }

  async function signOut() {
    try {
      await api.auth.signOut();
    } catch {
      // Ignore network errors on sign-out
    }
    await clearSession();
    setSession(null);
    await createAnonymous();
  }

  useEffect(() => {
    void init();
  }, [init]);

  return { session, isLoading, upgradeToAccount, signIn, signOut };
}
