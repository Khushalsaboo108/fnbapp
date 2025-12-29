import React, {
  createContext,
  useState,
  useContext,
  ReactNode,
  useLayoutEffect,
} from 'react';
import {
  getAuthSession,
  removeAuthSession,
  storeAuthSession,
} from '../utils/auth-storage';
import {AuthSession} from '../types/auth-session.type';
import {removeFilterSettings} from '../utils/filter-storage';

interface AuthContextType {
  isAuthenticated: boolean;
  session: AuthSession | null;
  authLoading: boolean;
  signIn: (session: AuthSession) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

export const AuthProvider = ({children}: {children: ReactNode}) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [session, setSession] = React.useState<AuthSession | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  useLayoutEffect(() => {
    (async () => {
      try {
        const storedSessionString = await getAuthSession();
        if (storedSessionString) {
          const storedSession: AuthSession = JSON.parse(storedSessionString);
          setSession(storedSession);
        }
        setIsAuthenticated(!!storedSessionString);
      } catch (error) {
        throw error;
      } finally {
        setAuthLoading(false);
      }
    })();
  }, []);

  const signIn = async (sessionData: AuthSession) => {
    await storeAuthSession(sessionData);
    setIsAuthenticated(true);
    setSession(sessionData);
  };

  const signOut = async () => {
    await removeAuthSession();
    await removeFilterSettings();
    setIsAuthenticated(false);
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{isAuthenticated, session, authLoading, signIn, signOut}}>
      {children}
    </AuthContext.Provider>
  );
};
