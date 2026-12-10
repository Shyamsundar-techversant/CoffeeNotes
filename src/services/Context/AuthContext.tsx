import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { clearToken, getToken } from '../../handler/Token';

type AuthContextValue = {
  token: string | null;
  isLoading: boolean;
  signIn: (token: string) => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    getToken()
      .then(savedToken => {
        if (!isMounted) return;
        setToken(savedToken);
        setIsLoading(false);
      })
      .catch(() => {
        if (!isMounted) return;
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      token,
      isLoading,
      signIn: (nextToken: string) => setToken(nextToken),
      signOut: async () => {
        await clearToken();
        setToken(null);
      },
    }),
    [isLoading, token],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
