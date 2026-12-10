import { createContext, useContext, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSession());

  const signIn = async (credentials) => {
    const sessionUser = await authService.signIn(credentials);
    setUser(sessionUser);
    return sessionUser;
  };

  const signUp = async (payload) => {
    const sessionUser = await authService.signUp(payload);
    setUser(sessionUser);
    return sessionUser;
  };

  const signInWithProvider = async (provider) => {
    const sessionUser = await authService.signInWithProvider(provider);
    setUser(sessionUser);
    return sessionUser;
  };

  const signOut = async () => {
    await authService.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        signIn,
        signUp,
        signInWithProvider,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
