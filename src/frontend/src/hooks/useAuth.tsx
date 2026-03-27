/**
 * useAuth - wraps Internet Identity so the rest of the app
 * can use a simple { user, login, logout, isLoading } API.
 *
 * Requires <InternetIdentityProvider> higher in the tree (already in main.tsx).
 */
import { useMemo } from "react";
import { useInternetIdentity } from "./useInternetIdentity";

interface AuthUser {
  /** Internet Identity principal string */
  id: string;
}

export function useAuth() {
  const { identity, login, clear, isInitializing } = useInternetIdentity();

  const user: AuthUser | null = useMemo(() => {
    if (!identity) return null;
    const principal = identity.getPrincipal();
    if (principal.isAnonymous()) return null;
    return { id: principal.toText() };
  }, [identity]);

  return {
    user,
    isLoading: isInitializing,
    /** Trigger Internet Identity popup */
    login,
    /** Log out */
    logout: clear,
    // Keep these as no-ops for backwards compatibility with any call sites
    loginWithEmail: async (_email: string, _password: string) => {
      login();
    },
    registerWithEmail: async (_email: string, _password: string) => {
      login();
    },
  };
}

/** No-op provider for backward compatibility — InternetIdentityProvider in main.tsx is the real one */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
